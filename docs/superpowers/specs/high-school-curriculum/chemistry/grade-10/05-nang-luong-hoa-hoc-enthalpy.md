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

## 1. Bắt đầu nhẹ nhàng: Mọi phản ứng chỉ là bài toán "bỏ vốn và thu lời" năng lượng

Enthalpy nghe tên có vẻ hàn lâm, nhưng thật ra ý tưởng đằng sau chương này rất gần gũi với chuyện xây nhà mỗi ngày. Mọi phản ứng hóa học đều là một cuộc **"tháo dỡ nhà cũ để dựng nhà mới"**:
- Muốn bẻ gãy các liên kết hóa học cũ trong chất đầu, em luôn phải **bỏ vốn năng lượng vào** (thu nhiệt).
- Khi các nguyên tử ghép lại thành liên kết mới trong sản phẩm, năng lượng được **trả ra ngoài** (tỏa nhiệt).

**Biến thiên enthalpy ($\Delta_r H$)** chính là bản tổng kết lãi lỗ năng lượng của **hệ hóa chất** (chú ý là nhìn từ góc độ *túi năng lượng của hóa chất*, chứ không phải bàn tay em chạm vào cốc):
- **Phản ứng tỏa nhiệt ($\Delta_r H < 0$):** Hóa chất xả bớt nhiệt ra ngoài nên năng lượng dự trữ bên trong hệ **giảm xuống** (mang dấu âm), còn cái cốc và không khí xung quanh nhận nhiệt nên **nóng lên**. Đó là cách gói tự sôi chứa vôi sống ($\text{CaO}$) hoặc bột Mg-Fe đun sôi nước dùng lẩu đến gần $100^\circ\text{C}$.
- **Phản ứng thu nhiệt ($\Delta_r H > 0$):** Hóa chất hút nhiệt từ môi trường vào để dự trữ nên năng lượng bên trong hệ **tăng lên** (mang dấu dương), còn môi trường xung quanh bị rút nhiệt nên **lạnh đi**. Đó là cách túi chườm lạnh thể thao chứa muối $\text{NH}_4\text{NO}_3$ làm giảm nhiệt độ xuống gần $0^\circ\text{C}$ ngay khi bóp vỡ túi nước bên trong.

Nắm được bản chất đó, em sẽ dễ dàng tính toán xem đốt $1\text{ gam}$ hydrogen ($\approx 143\text{ kJ/g}$) tỏa nhiệt mạnh gấp gần $2{,}6$ lần khí thiên nhiên methane ($\approx 55{,}5\text{ kJ/g}$) ra sao, hay bình gas nhà mình đun được bao nhiêu ngày.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều) và danh pháp GDPT 2018"}
Chương này là điểm mới hoàn toàn của GDPT 2018. Cả ba bộ sách thống nhất dùng ký hiệu $\Delta_r H^\circ_{298}$ (biến thiên enthalpy chuẩn ở $298\text{ K} = 25^\circ\text{C}$, áp suất $1\text{ bar}$), $\Delta_f H^\circ_{298}$ (enthalpy tạo thành chuẩn, $\text{kJ/mol}$), $E_b$ (năng lượng liên kết, $\text{kJ/mol}$) và bắt buộc ghi rõ trạng thái vật lý tiếng Anh $(s)$ rắn, $(l)$ lỏng, $(g)$ khí, $(aq)$ dung dịch nước:

- **Kết nối tri thức (KNTT):** Gồm Bài 17 và Bài 18, nhấn mạnh điều kiện áp dụng công thức $E_b$ (các chất đều ở thể khí) và có nhiều bài toán bình gas propane/butane, xăng sinh học E5.
- **Chân trời sáng tạo (CTST):** Gồm Bài 13 và Bài 14, có bảng phụ lục giá trị $\Delta_f H^\circ_{298}$ rất đầy đủ cuối sách, minh họa kỹ cách đếm từng liên kết trong phân tử hữu cơ và bài toán đun nước $Q = m \cdot c \cdot \Delta t$.
- **Cánh diều (CD):** Gồm Bài 13 và Bài 14, chú trọng đọc giản đồ biến thiên năng lượng, đặt hai công thức tính $\Delta_r H^\circ_{298}$ theo $\Delta_f H^\circ_{298}$ và theo $E_b$ cạnh nhau để thấy sự đảo chiều dấu trừ, đồng thời liên hệ lượng phát thải $\text{CO}_2$ trên mỗi $1000\text{ kJ}$ nhiệt thu được.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Bốn thẻ bên dưới giúp em đi gọn từ đọc giản đồ năng lượng, dùng hai công thức chuẩn ($\Delta_f H^\circ_{298}$ và $E_b$) cho đến giải bài toán nhiên liệu thực tế.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Tỏa nhiệt, thu nhiệt và giản đồ enthalpy" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng nhầm lẫn giữa **nhiệt độ môi trường** với **biến thiên enthalpy của phản ứng**:
- Nếu phản ứng tỏa nhiệt ($\Delta_r H^\circ_{298} < 0$), bậc năng lượng của sản phẩm nằm **thấp hơn** chất đầu (mũi tên hướng xuống), năng lượng dư thoát ra làm bình phản ứng nóng lên.
- Nếu phản ứng thu nhiệt ($\Delta_r H^\circ_{298} > 0$), bậc năng lượng của sản phẩm nằm **cao hơn** chất đầu (mũi tên hướng lên), hệ hút nhiệt làm bình phản ứng lạnh đi.

Một câu hỏi cực hay gặp là: *Vì sao đốt cháy tờ giấy hay khí gas là phản ứng tỏa nhiệt rất mạnh ($\Delta_r H < 0$) mà để ngoài không khí tờ giấy vẫn không tự cháy, phải bật lửa mồi?* Câu trả lời nằm ở ngọn đồi **năng lượng hoạt hóa ($E_a$)**: trước khi trượt xuống dốc để tỏa nhiệt, các phân tử phải được cấp một cú hích ban đầu để vượt qua đỉnh đồi $E_a$. Tia lửa mồi chỉ đóng vai trò cú hích mở màn đó, chứ không làm phản ứng biến thành thu nhiệt!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Phân loại các quá trình sau thành phản ứng tỏa nhiệt ($\Delta_r H < 0$) hoặc phản ứng thu nhiệt ($\Delta_r H > 0$):
1. Đốt cháy cồn ethanol trong đèn cồn.
2. Nung đá vôi ở nhiệt độ cao: $\text{CaCO}_3(s) \xrightarrow{t^\circ} \text{CaO}(s) + \text{CO}_2(g)$.
3. Tôi vôi sống bằng nước: $\text{CaO}(s) + \text{H}_2\text{O}(l) \rightarrow \text{Ca(OH)}_2(aq)$.
4. Hòa tan muối $\text{NH}_4\text{NO}_3$ vào nước trong túi chườm lạnh thấy nước lạnh buốt.

:::step-walkthrough
::step{number="1" title="Nhận diện qua hiện tượng nhiệt nóng lên hay lạnh đi"}
- Đèn cồn cháy (1) và tôi vôi (3) làm môi trường xung quanh nóng lên rất rõ $\Rightarrow$ **phản ứng tỏa nhiệt ($\Delta_r H < 0$)**.
- Túi chườm lạnh (4) lấy nhiệt của nước làm nước lạnh đi $\Rightarrow$ **quá trình thu nhiệt ($\Delta H > 0$)**.
::
::step{number="2" title="Nhận diện quá trình cần cấp nhiệt liên tục"}
Phản ứng nung đá vôi (2) phải liên tục đốt than trong lò nung để duy trì phản ứng phân hủy $\Rightarrow$ **phản ứng thu nhiệt ($\Delta_r H > 0$)**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Xét giản đồ năng lượng của phản ứng tổng hợp ammonia:
$$\text{N}_2(g) + 3\text{H}_2(g) \rightarrow 2\text{NH}_3(g)$$
Trên giản đồ, mức năng lượng của chất đầu $\text{N}_2(g) + 3\text{H}_2(g)$ là $100\text{ kJ}$, đỉnh năng lượng của trạng thái chuyển tiếp là $330\text{ kJ}$, và mức năng lượng của sản phẩm $2\text{NH}_3(g)$ là $8\text{ kJ}$. Tính biến thiên enthalpy chuẩn $\Delta_r H^\circ_{298}$ và năng lượng hoạt hóa $E_a$ của phản ứng.

:::step-walkthrough
::step{number="1" title="Tính $\Delta_r H^\circ_{298}$ bằng hiệu bậc sản phẩm trừ chất đầu"}
$$\Delta_r H^\circ_{298} = H_{\text{sp}} - H_{\text{cđ}} = 8 - 100 = -92\text{ kJ}.$$
Vì $\Delta_r H^\circ_{298} < 0$, đây là phản ứng tỏa nhiệt.
::
::step{number="2" title="Tính năng lượng hoạt hóa $E_a$ từ chất đầu lên đỉnh đồi"}
$$E_a = H_{\text{đỉnh}} - H_{\text{cđ}} = 330 - 100 = 230\text{ kJ}.$$
Lưu ý: nếu thay đổi xúc tác làm đỉnh $330\text{ kJ}$ hạ xuống thì $E_a$ giảm nhưng hiệu $(8 - 100) = -92\text{ kJ}$ hoàn toàn không đổi.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Từ kết quả $\Delta_r H^\circ_{298} = -92\text{ kJ}$ ở trên, enthalpy tạo thành chuẩn $\Delta_f H^\circ_{298}$ của $\text{NH}_3(g)$ bằng bao nhiêu?"}
Enthalpy tạo thành chuẩn tính cho **1 mol** chất tạo thành từ các đơn chất bền ($\frac{1}{2}\text{N}_2(g) + \frac{3}{2}\text{H}_2(g) \rightarrow \text{NH}_3(g)$). Phương trình trên tạo ra $2\text{ mol NH}_3(g)$, nên phải chia đôi: $\Delta_f H^\circ_{298}(\text{NH}_3, g) = \frac{-92}{2} = -46\text{ kJ/mol}$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho phương trình nhiệt hóa học:
$$\text{CH}_4(g) + 2\text{O}_2(g) \rightarrow \text{CO}_2(g) + 2\text{H}_2\text{O}(l) \qquad \Delta_r H^\circ_{298} = -890{,}3\text{ kJ}$$
Biết quá trình hóa hơi nước $\text{H}_2\text{O}(l) \rightarrow \text{H}_2\text{O}(g)$ có $\Delta_r H^\circ_{298} = +44{,}0\text{ kJ}$.
Hãy xác định $\Delta_r H^\circ_{298}$ của phản ứng đốt cháy methane khi sản phẩm nước ở thể hơi $\text{H}_2\text{O}(g)$, và tính biến thiên enthalpy của phản ứng nghịch: $\frac{1}{2}\text{CO}_2(g) + \text{H}_2\text{O}(g) \rightarrow \frac{1}{2}\text{CH}_4(g) + \text{O}_2(g)$.

:::method-compare
::method-tab{title="Góc nhìn 1: Tổ hợp đại số phương trình nhiệt hóa học"}
Muốn biến $2\text{H}_2\text{O}(l)$ thành $2\text{H}_2\text{O}(g)$, ta nhân đôi phương trình hóa hơi nước rồi cộng vào phương trình đốt cháy:
1. $\text{CH}_4(g) + 2\text{O}_2(g) \rightarrow \text{CO}_2(g) + 2\text{H}_2\text{O}(l)$ ($\Delta H_1 = -890{,}3\text{ kJ}$)
2. $2\text{H}_2\text{O}(l) \rightarrow 2\text{H}_2\text{O}(g)$ ($\Delta H_2 = 2 \times (+44{,}0) = +88{,}0\text{ kJ}$)
Cộng (1) và (2) thu được phản ứng tạo $\text{H}_2\text{O}(g)$:
$$\Delta_r H^\circ_{298} = -890{,}3 + 88{,}0 = -802{,}3\text{ kJ}.$$
Khi **đảo chiều** phương trình và **nhân hệ số $\frac{1}{2}$**, ta đổi dấu và chia đôi:
$$\Delta_r H^\circ_{298\text{ (nghịch, chia 2)}} = \frac{+802{,}3}{2} = +401{,}15\text{ kJ}.$$
::
::method-tab{title="Góc nhìn 2: Hình dung bậc thang năng lượng pha lỏng và pha hơi"}
Nước lỏng $\text{H}_2\text{O}(l)$ nằm ở bậc năng lượng thấp hơn hơi nước $\text{H}_2\text{O}(g)$ đúng $44{,}0\text{ kJ/mol}$ (muốn bay hơi phải thu thêm nhiệt để bẻ các liên kết hydrogen).
Vì vậy khi tạo ra $2\text{ mol H}_2\text{O}(g)$ thay vì $2\text{ mol H}_2\text{O}(l)$, hệ dừng ở bậc cao hơn $2 \times 44{,}0 = 88{,}0\text{ kJ}$, nên lượng nhiệt tỏa ra ít hơn $88{,}0\text{ kJ}$: còn $-802{,}3\text{ kJ}$.
Còn khi đi ngược từ sản phẩm lên chất đầu với một nửa lượng chất, hệ phải thu vào đúng một nửa của $802{,}3\text{ kJ}$, tức $+401{,}15\text{ kJ}$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Tính biến thiên enthalpy theo nhiệt tạo thành chuẩn" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Enthalpy tạo thành chuẩn $\Delta_f H^\circ_{298}$ đo mức năng lượng chênh lệch khi tạo ra $1\text{ mol}$ chất đó từ các đơn chất bền nhất (ở $25^\circ\text{C}, 1\text{ bar}$). Quy ước tự nhiên nhất: mọi **đơn chất bền nhất** (như $\text{O}_2(g), \text{H}_2(g), \text{N}_2(g), \text{Cl}_2(g), \text{Br}_2(l), \text{I}_2(s), \text{C}(\text{graphite}), \text{Fe}(s)$) đều có $\Delta_f H^\circ_{298} = 0$.

Vì hàm enthalpy chỉ phụ thuộc trạng thái đầu và trạng thái cuối (định luật Hess), để tính biến thiên enthalpy của phản ứng bất kỳ từ $\Delta_f H^\circ_{298}$, em chỉ cần nhớ cụm từ **"Sau trừ Trước"** (nhớ nhân đúng hệ số cân bằng $\nu$):
$$\Delta_r H^\circ_{298} = \sum \nu_{\text{sp}} \cdot \Delta_f H^\circ_{298}(\text{sp}) - \sum \nu_{\text{cđ}} \cdot \Delta_f H^\circ_{298}(\text{cđ}).$$

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính $\Delta_r H^\circ_{298}$ của phản ứng đốt cháy hydrogen:
$$2\text{H}_2(g) + \text{O}_2(g) \rightarrow 2\text{H}_2\text{O}(l)$$
biết $\Delta_f H^\circ_{298}(\text{H}_2\text{O}, l) = -285{,}8\text{ kJ/mol}$.

:::step-walkthrough
::step{number="1" title="Xác định $\Delta_f H^\circ_{298}$ của các đơn chất bền bằng 0"}
$\text{H}_2(g)$ và $\text{O}_2(g)$ đều là đơn chất bền nhất ở $25^\circ\text{C}, 1\text{ bar}$ nên $\Delta_f H^\circ_{298}(\text{H}_2, g) = \Delta_f H^\circ_{298}(\text{O}_2, g) = 0$.
::
::step{number="2" title="Áp dụng công thức Sau trừ Trước và nhân đúng hệ số"}
$$\Delta_r H^\circ_{298} = 2 \cdot \Delta_f H^\circ_{298}(\text{H}_2\text{O}, l) - [2 \cdot 0 + 1 \cdot 0] = 2(-285{,}8) = -571{,}6\text{ kJ}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Phản ứng nhiệt nhôm dùng để hàn đường ray tàu hỏa:
$$2\text{Al}(s) + \text{Fe}_2\text{O}_3(s) \rightarrow \text{Al}_2\text{O}_3(s) + 2\text{Fe}(s)$$
Cho biết $\Delta_f H^\circ_{298}$ của $\text{Fe}_2\text{O}_3(s)$ là $-824{,}2\text{ kJ/mol}$ và của $\text{Al}_2\text{O}_3(s)$ là $-1675{,}7\text{ kJ/mol}$. Tính biến thiên enthalpy chuẩn của phản ứng nhiệt nhôm trên.

:::step-walkthrough
::step{number="1" title="Liệt kê tổng nhiệt tạo thành của Sản phẩm và Chất đầu"}
- Sản phẩm: $\text{Al}_2\text{O}_3(s) + 2\text{Fe}(s) \Rightarrow 1(-1675{,}7) + 2(0) = -1675{,}7\text{ kJ}$.
- Chất đầu: $2\text{Al}(s) + \text{Fe}_2\text{O}_3(s) \Rightarrow 2(0) + 1(-824{,}2) = -824{,}2\text{ kJ}$.
::
::step{number="2" title="Tính hiệu Sản phẩm trừ Chất đầu (cẩn thận dấu trừ kép)"}
$$\Delta_r H^\circ_{298} = -1675{,}7 - (-824{,}2) = -1675{,}7 + 824{,}2 = -851{,}5\text{ kJ}.$$
Phản ứng tỏa nhiệt cực mạnh, đủ làm nóng chảy sắt tạo mối hàn đường ray.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Bài toán ngược tìm $\Delta_f H^\circ_{298}(\text{NO}_2, g)$"}
Cho $2\text{NO}(g) + \text{O}_2(g) \rightarrow 2\text{NO}_2(g)$ có $\Delta_r H^\circ_{298} = -114{,}2\text{ kJ}$ và $\Delta_f H^\circ_{298}(\text{NO}, g) = +90{,}3\text{ kJ/mol}$.
Gọi $x = \Delta_f H^\circ_{298}(\text{NO}_2, g)$. Ta có $2x - [2(+90{,}3) + 0] = -114{,}2 \Rightarrow 2x = 66{,}4 \Rightarrow x = +33{,}2\text{ kJ/mol}$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hai phương trình nhiệt hóa học sau ở điều kiện chuẩn:
(1) $\text{C}(\text{graphite}) + \text{O}_2(g) \rightarrow \text{CO}_2(g) \qquad \Delta_r H^\circ_{298}(1) = -393{,}5\text{ kJ}$
(2) $\text{CO}(g) + \frac{1}{2}\text{O}_2(g) \rightarrow \text{CO}_2(g) \qquad \Delta_r H^\circ_{298}(2) = -283{,}0\text{ kJ}$
Hãy tính $\Delta_f H^\circ_{298}(\text{CO}, g)$ và tính $\Delta_r H^\circ_{298}$ của phản ứng khử $\text{Fe}_2\text{O}_3(s) + 3\text{CO}(g) \rightarrow 2\text{Fe}(s) + 3\text{CO}_2(g)$ (biết $\Delta_f H^\circ_{298}(\text{Fe}_2\text{O}_3, s) = -824{,}2\text{ kJ/mol}$).

:::method-compare
::method-tab{title="Góc nhìn 1: Tổ hợp phương trình theo định luật Hess"}
Phương trình tạo thành chuẩn của $\text{CO}(g)$ là:
$$\text{C}(\text{graphite}) + \frac{1}{2}\text{O}_2(g) \rightarrow \text{CO}(g).$$
Để $\text{CO}(g)$ nằm ở vế phải và triệt tiêu $\text{CO}_2(g)$, lấy phương trình (1) trừ phương trình (2) (tức đảo chiều phương trình 2 rồi cộng):
$$\Delta_f H^\circ_{298}(\text{CO}, g) = \Delta_r H^\circ_{298}(1) - \Delta_r H^\circ_{298}(2) = -393{,}5 - (-283{,}0) = -110{,}5\text{ kJ/mol}.$$
Tiếp tục thay vào phản ứng khử $\text{Fe}_2\text{O}_3$:
$$\Delta_r H^\circ_{298} = [2(0) + 3(-393{,}5)] - [(-824{,}2) + 3(-110{,}5)] = -1180{,}5 + 1155{,}7 = -24{,}8\text{ kJ}.$$
::
::method-tab{title="Góc nhìn 2: Dùng trực tiếp hiệu $\Delta_r H$ của phản ứng (2)"}
Nhìn vào phản ứng cần tính: $\text{Fe}_2\text{O}_3(s) + 3\text{CO}(g) \rightarrow 2\text{Fe}(s) + 3\text{CO}_2(g)$.
Trong phương trình có cặp biến đổi hoàn chỉnh là $3\text{CO}(g) \rightarrow 3\text{CO}_2(g)$, bản chất chính là $3$ lần phương trình (2) trừ đi phần oxygen $\frac{3}{2}\text{O}_2(g)$ tách từ $\text{Fe}_2\text{O}_3$:
- Tách $\text{Fe}_2\text{O}_3(s) \rightarrow 2\text{Fe}(s) + \frac{3}{2}\text{O}_2(g)$ (đảo ngược quá trình tạo thành $\text{Fe}_2\text{O}_3$): tốn $+824{,}2\text{ kJ}$.
- Đốt $3\text{CO}(g) + \frac{3}{2}\text{O}_2(g) \rightarrow 3\text{CO}_2(g)$ (gấp $3$ lần phản ứng 2): tỏa $3(-283{,}0) = -849{,}0\text{ kJ}$.
Cộng hai chặng lại không cần tính qua $\Delta_f H^\circ(\text{CO})$: $+824{,}2 - 849{,}0 = -24{,}8\text{ kJ}$!
::
:::

::::

::::problem-type-tab{title="Dạng 3: Tính biến thiên enthalpy theo năng lượng liên kết" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tại sao công thức tính theo **năng lượng liên kết ($E_b$)** lại ngược dấu hoàn toàn so với công thức $\Delta_f H^\circ_{298}$? Hãy quay lại hình ảnh "bỏ vốn và thu lời":
- Năng lượng liên kết $E_b$ luôn là số **dương** (lượng năng lượng phải bỏ vào để bẻ gãy $1\text{ mol}$ liên kết đó ở thể khí).
- Để bẻ gãy hết liên kết cũ ở **chất đầu**, hệ phải **thu vào** $+\sum E_b(\text{cđ})$.
- Khi hình thành liên kết mới ở **sản phẩm**, hệ **tỏa ra** $-\sum E_b(\text{sp})$.
Cộng hai quá trình lại, công thức tự nhiên ra là **"Bẻ trừ Tạo"** (Chất đầu trừ Sản phẩm):
$$\Delta_r H^\circ_{298} = \sum E_b(\text{cđ}) - \sum E_b(\text{sp}).$$

Hai nguyên tắc sống còn khi dùng công thức $E_b$:
1. Chỉ áp dụng khi **tất cả các chất tham gia và sản phẩm đều ở thể khí $(g)$** và mang liên kết cộng hóa trị (không dùng cho chất rắn, chất lỏng hay hợp chất ion).
2. Luôn vẽ bung công thức cấu tạo để đếm không sót một gạch liên kết nào (ví dụ $\text{CO}_2$ có $2$ nối đôi $\text{C=O}$; $\text{H}_2\text{O}$ có $2$ liên kết $\text{O-H}$; $\text{CH}_4$ có $4$ liên kết $\text{C-H}$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính $\Delta_r H^\circ_{298}$ của phản ứng $\text{H}_2(g) + \text{Cl}_2(g) \rightarrow 2\text{HCl}(g)$, biết $E_b(\text{H-H}) = 436\text{ kJ/mol}$, $E_b(\text{Cl-Cl}) = 243\text{ kJ/mol}$, $E_b(\text{H-Cl}) = 432\text{ kJ/mol}$.

:::step-walkthrough
::step{number="1" title="Đếm số liên kết bị bẻ gãy và số liên kết được tạo thành"}
- Chất đầu bị bẻ gãy: $1$ liên kết $\text{H-H}$ và $1$ liên kết $\text{Cl-Cl}$.
- Sản phẩm được tạo thành: $2$ liên kết $\text{H-Cl}$.
::
::step{number="2" title="Áp dụng công thức Bẻ trừ Tạo (Chất đầu trừ Sản phẩm)"}
$$\Delta_r H^\circ_{298} = (436 + 243) - 2(432) = 679 - 864 = -185\text{ kJ}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Tính $\Delta_r H^\circ_{298}$ của phản ứng cộng hydrogen vào ethylene ở thể khí:
$$\text{CH}_2\text{=CH}_2(g) + \text{H}_2(g) \rightarrow \text{CH}_3\text{-CH}_3(g)$$
Cho bảng năng lượng liên kết ($\text{kJ/mol}$): $\text{C=C} = 614$; $\text{C-C} = 347$; $\text{C-H} = 413$; $\text{H-H} = 436$.

:::step-walkthrough
::step{number="1" title="Vẽ bung toàn bộ liên kết của từng phân tử"}
- $\text{CH}_2\text{=CH}_2$: gồm $1$ liên kết $\text{C=C}$ và $4$ liên kết $\text{C-H}$.
- $\text{H}_2$: gồm $1$ liên kết $\text{H-H}$.
- $\text{CH}_3\text{-CH}_3$: gồm $1$ liên kết $\text{C-C}$ và $6$ liên kết $\text{C-H}$.
::
::step{number="2" title="Tính tổng năng lượng bẻ gãy trừ tổng năng lượng tạo thành"}
$$\sum E_b(\text{cđ}) = 614 + 4(413) + 436 = 2702\text{ kJ},$$
$$\sum E_b(\text{sp}) = 347 + 6(413) = 2825\text{ kJ},$$
$$\Delta_r H^\circ_{298} = 2702 - 2825 = -123\text{ kJ}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Cách rút gọn các liên kết không thay đổi ở hai vế"}
Trong phản ứng cộng trên, $4$ liên kết $\text{C-H}$ ban đầu vẫn giữ nguyên không hề đứt, ta chỉ thực sự phá vỡ $1\text{ C=C}$ và $1\text{ H-H}$ để tạo $1\text{ C-C}$ và $2\text{ C-H}$ mới:
$$\Delta_r H^\circ_{298} = (614 + 436) - (347 + 2 \times 413) = 1050 - 1173 = -123\text{ kJ}.$$
Gọn hơn hẳn và giảm xác suất bấm nhầm máy tính!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Xét phản ứng đốt cháy hoàn toàn khí propane:
$$\text{C}_3\text{H}_8(g) + 5\text{O}_2(g) \rightarrow 3\text{CO}_2(g) + 4\text{H}_2\text{O}(g)$$
Cho biết ở $25^\circ\text{C}, 1\text{ bar}$:
- $E_b$ ($\text{kJ/mol}$): $\text{C-C} = 347$; $\text{C-H} = 413$; $\text{O=O} = 498$; $\text{C=O (trong CO}_2\text{)} = 799$; $\text{O-H} = 467$.
- $\Delta_f H^\circ_{298}$ ($\text{kJ/mol}$): $\text{C}_3\text{H}_8(g) = -104{,}7$; $\text{CO}_2(g) = -393{,}5$; $\text{H}_2\text{O}(g) = -241{,}8$.
Hãy tính $\Delta_r H^\circ_{298}$ theo cả hai phương pháp và giải thích vì sao hai kết quả có độ chênh nhẹ.

:::method-compare
::method-tab{title="Góc nhìn 1: Theo năng lượng liên kết $E_b$"}
Triển khai đủ khung liên kết:
- $\text{C}_3\text{H}_8$ ($\text{CH}_3\text{-CH}_2\text{-CH}_3$): $2$ liên kết $\text{C-C}$ và $8$ liên kết $\text{C-H}$.
- $5\text{O}_2$: $5$ liên kết $\text{O=O}$.
- $3\text{CO}_2$: $3 \times 2 = 6$ liên kết $\text{C=O}$.
- $4\text{H}_2\text{O}$: $4 \times 2 = 8$ liên kết $\text{O-H}$.
Tính $\Delta_r H^\circ_{298} = \sum E_b(\text{cđ}) - \sum E_b(\text{sp})$:
$$\sum E_b(\text{cđ}) = 2(347) + 8(413) + 5(498) = 694 + 3304 + 2490 = 6488\text{ kJ},$$
$$\sum E_b(\text{sp}) = 6(799) + 8(467) = 4794 + 3736 = 8530\text{ kJ},$$
$$\Delta_r H^\circ_{298}(E_b) = 6488 - 8530 = -2042\text{ kJ}.$$
::
::method-tab{title="Góc nhìn 2: Theo $\Delta_f H^\circ_{298}$ và lý giải độ chênh"}
Tính theo $\Delta_f H^\circ_{298}$ ($\text{Sản phẩm} - \text{Chất đầu}$):
$$\Delta_r H^\circ_{298} = [3(-393{,}5) + 4(-241{,}8)] - [(-104{,}7) + 5(0)] = -2147{,}7 + 104{,}7 = -2043{,}0\text{ kJ}.$$
Hai giá trị lệch nhau $1{,}0\text{ kJ}$ vì:
- Phương pháp $\Delta_f H^\circ_{298}$ cho kết quả **chính xác** vì sử dụng số liệu đo riêng cho từng phân tử ở trạng thái chuẩn (và dùng được cho cả chất lỏng như $\text{H}_2\text{O}(l)$).
- Phương pháp $E_b$ chỉ cho kết quả **gần đúng** vì $E_b(\text{C-H}), E_b(\text{C-C})$ là giá trị trung bình thống kê từ nhiều hợp chất khác nhau (và chỉ dùng được khi tất cả các chất ở thể khí).
::
:::

::::

::::problem-type-tab{title="Dạng 4: Nhiệt lượng thực tế, hiệu suất và bài toán nhiên liệu" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Phương trình nhiệt hóa học luôn gắn kèm số mol đúng bằng hệ số cân bằng. Nếu phản ứng $a\text{A} + \dots \rightarrow \dots$ có $\Delta_r H^\circ_{298}$, thì cứ $a\text{ mol}$ chất A phản ứng sẽ tỏa ra (hoặc thu vào) lượng nhiệt $|\Delta_r H^\circ_{298}|$. Do đó khi có $n_{\text{A}}$ mol chất A phản ứng thực tế, nhiệt lượng tương ứng là:
$$Q = \frac{n_{\text{A}}}{a} \cdot |\Delta_r H^\circ_{298}|.$$

Trong các bài toán thực tế (bếp gas đun nước, lò nung, động cơ), nhiệt tỏa ra từ nhiên liệu không truyền hết $100\%$ vào nồi nước mà bị thất thoát một phần ra không khí. Khi hiệu suất sử dụng nhiệt là $H\%$, phần nhiệt thực sự làm nóng nước chỉ bằng:
$$Q_{\text{có ích}} = Q_{\text{tỏa}} \times H\%, \qquad \text{với } Q_{\text{có ích}} = m_{\text{nước}} \cdot c \cdot \Delta t.$$
Lưu ý đổi đồng nhất đơn vị từ $\text{J}$ sang $\text{kJ}$ ($1\text{ kJ} = 1000\text{ J}$) trước khi ghép hai phương trình với nhau!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho phương trình nhiệt hóa học: $\text{CO}(g) + \frac{1}{2}\text{O}_2(g) \rightarrow \text{CO}_2(g)$ với $\Delta_r H^\circ_{298} = -283{,}0\text{ kJ}$. Tính nhiệt lượng tỏa ra khi đốt cháy hoàn toàn $5{,}6\text{ g}$ khí $\text{CO}$ ở điều kiện chuẩn.

:::step-walkthrough
::step{number="1" title="Tính số mol CO đã đốt"}
$$n_{\text{CO}} = \frac{5{,}6}{28} = 0{,}2\text{ mol}.$$
::
::step{number="2" title="Tính nhiệt lượng tỏa ra theo hệ số 1"}
$1\text{ mol CO}$ đốt cháy tỏa ra $283{,}0\text{ kJ}$, nên $0{,}2\text{ mol CO}$ tỏa ra:
$$Q = 0{,}2 \times 283{,}0 = 56{,}6\text{ kJ}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Để đun sôi $2{,}0\text{ lít}$ nước ($D = 1{,}0\text{ g/mL}$, nhiệt dung riêng $c = 4{,}2\text{ J/(g}\cdot\text{K)}$) từ $25^\circ\text{C}$ lên $100^\circ\text{C}$ bằng bếp dùng khí methane ($\text{CH}_4$), biết hiệu suất hấp thụ nhiệt của ấm nước là $75\%$ và đốt cháy hoàn toàn $1\text{ mol }\text{CH}_4(g)$ tỏa ra $890\text{ kJ}$. Tính thể tích khí $\text{CH}_4$ (ở đkc $25^\circ\text{C}, 1\text{ bar}$) cần đốt.

:::step-walkthrough
::step{number="1" title="Tính nhiệt lượng có ích để đun sôi nước và đổi sang kJ"}
Khối lượng nước: $m = 2000\text{ mL} \times 1{,}0\text{ g/mL} = 2000\text{ g}$.
Độ tăng nhiệt độ: $\Delta t = 100 - 25 = 75^\circ\text{C} = 75\text{ K}$.
$$Q_{\text{có ích}} = m \cdot c \cdot \Delta t = 2000 \times 4{,}2 \times 75 = 630\,000\text{ J} = 630\text{ kJ}.$$
::
::step{number="2" title="Chia hiệu suất để tìm nhiệt tỏa tổng và thể tích CH4"}
Vì hiệu suất đạt $75\%$:
$$Q_{\text{tỏa}} = \frac{630}{0{,}75} = 840\text{ kJ}.$$
Số mol $\text{CH}_4$ cần đốt: $n_{\text{CH}_4} = \frac{840}{890} \approx 0{,}9438\text{ mol}$.
Thể tích khí ở đkc ($V_m = 24{,}79\text{ L/mol}$): $V \approx 0{,}9438 \times 24{,}79 \approx 23{,}4\text{ L}$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao $\Delta t$ theo $^\circ\text{C}$ và theo Kelvin ($\text{K}$) lại bằng nhau?"}
Vì $T(\text{K}) = t(^\circ\text{C}) + 273{,}15$, nên khi lấy hiệu hai nhiệt độ $(100 + 273{,}15) - (25 + 273{,}15)$, hằng số $273{,}15$ tự triệt tiêu, còn lại đúng $75\text{ K}$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một bình gas dân dụng chứa $12\text{ kg}$ khí hóa lỏng gồm $40\%$ propane ($\text{C}_3\text{H}_8$) và $60\%$ butane ($\text{C}_4\text{H}_{10}$) về khối lượng. Biết khi đốt cháy hoàn toàn $1\text{ mol }\text{C}_3\text{H}_8(g)$ tạo $\text{CO}_2(g)$ và $\text{H}_2\text{O}(l)$ tỏa ra $2219{,}0\text{ kJ}$, và $1\text{ mol }\text{C}_4\text{H}_{10}(g)$ tỏa ra $2877\text{ kJ}$. Nếu hiệu suất sử dụng nhiệt của bếp gas là $60\%$ và mỗi ngày gia đình cần $10\,000\text{ kJ}$ nhiệt để nấu ăn, bình gas đủ dùng trọn vẹn tối đa bao nhiêu ngày?

:::method-compare
::method-tab{title="Góc nhìn 1: Tính theo chuỗi khối lượng $\rightarrow$ số mol $\rightarrow$ tổng nhiệt"}
Đổi $12\text{ kg} = 12\,000\text{ g}$:
- $m_{\text{C}_3\text{H}_8} = 12\,000 \times 40\% = 4800\text{ g} \Rightarrow n_{\text{C}_3\text{H}_8} = \frac{4800}{44} \approx 109{,}091\text{ mol}$.
- $m_{\text{C}_4\text{H}_{10}} = 12\,000 \times 60\% = 7200\text{ g} \Rightarrow n_{\text{C}_4\text{H}_{10}} = \frac{7200}{58} \approx 124{,}138\text{ mol}$.
Tổng nhiệt lượng tỏa ra khi đốt hết bình gas:
$$Q_{\text{tỏa}} = 109{,}091 \times 2219{,}0 + 124{,}138 \times 2877 \approx 242\,073 + 357\,145 = 599\,218\text{ kJ}.$$
Nhiệt lượng thực tế có ích truyền vào nồi (hiệu suất $60\%$):
$$Q_{\text{có ích}} = 599\,218 \times 60\% \approx 359\,531\text{ kJ}.$$
Số ngày sử dụng: $\frac{359\,531}{10\,000} \approx 35{,}95$ ngày. Vì đề hỏi **"đủ dùng trọn vẹn tối đa"**, ta lấy phần nguyên là **$35$ ngày** (nếu đề hỏi "làm tròn đến hàng đơn vị" thì đáp án là $36$ ngày).
::
::method-tab{title="Góc nhìn 2: Quy về năng suất tỏa nhiệt (kJ/g) để kiểm tra nhanh"}
Tính nhanh nhiệt lượng tỏa ra của mỗi $1\text{ gam}$ khí:
- $\text{C}_3\text{H}_8$: $\frac{2219}{44} \approx 50{,}43\text{ kJ/g}$.
- $\text{C}_4\text{H}_{10}$: $\frac{2877}{58} \approx 49{,}60\text{ kJ/g}$.
Dễ thấy cả hai đều xấp xỉ $50\text{ kJ/g}$! Với $12\,000\text{ g}$ khí và hiệu suất $60\%$, nhẩm nhanh trong 5 giây: $12\,000 \times 50 \times 0{,}6 = 360\,000\text{ kJ} \Rightarrow 360\,000 / 10\,000 = 36\text{ ngày}$.
Cách nhẩm năng suất tỏa nhiệt giúp em ước lượng ngay vùng đáp án đúng ($35$ đến $36$ ngày) để tự kiểm chứng phép bấm máy tính chi tiết ở Góc nhìn 1.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Học sinh làm bài Chương 5 thường mất điểm không phải vì không biết cộng trừ, mà vì nhầm dấu giữa hai công thức hoặc quên trạng thái pha. Em hãy lưu ý 4 điểm tự kiểm tra dưới đây.

::trap-alert{title="Vướng 1: Đảo ngược dấu giữa công thức $\Delta_f H$ và công thức $E_b$"}
Đây là bẫy kinh điển nhất của Chương 5. Hãy khắc cốt cặp nhớ 2 chiều:
- **Theo $\Delta_f H^\circ_{298}$ (Thành tạo):** **Sau trừ Trước** ($\text{Sản phẩm} - \text{Chất đầu}$).
- **Theo $E_b$ (Bẻ gãy liên kết):** **Bẻ trừ Tạo** ($\text{Chất đầu} - \text{Sản phẩm}$).
Sau khi tính xong phản ứng đốt cháy nhiên liệu (như methane, propane, cồn), nếu kết quả ra số dương ($> 0$) thì em biết ngay mình đã trừ ngược công thức, vì phản ứng đốt cháy luôn tỏa nhiệt ($\Delta_r H < 0$).
::

::trap-alert{title="Vướng 2: Nhầm $\Delta_f H^\circ_{298}$ của đơn chất thù hình và quên chia hệ số 1 mol"}
Chỉ trạng thái bền nhất của đơn chất mới có $\Delta_f H^\circ_{298} = 0$ (ví dụ $\text{O}_2(g) = 0$ nhưng $\text{O}_3(g) = +142{,}7\text{ kJ/mol}$; $\text{C}(\text{graphite}) = 0$ nhưng $\text{C}(\text{kim cương}) = +1{,}9\text{ kJ/mol}$; $\text{Br}_2(l) = 0$ nhưng $\text{Br}_2(g) = +30{,}9\text{ kJ/mol}$). Đồng thời nhớ $\Delta_f H^\circ_{298}$ luôn tính cho **1 mol** chất tạo thành: nếu $\text{H}_2 + \text{Cl}_2 \rightarrow 2\text{HCl}$ có $\Delta_r H = -184{,}6\text{ kJ}$ thì $\Delta_f H^\circ_{298}(\text{HCl}, g) = -92{,}3\text{ kJ/mol}$.
::

::trap-alert{title="Vướng 3: Tra nhầm pha $\text{H}_2\text{O}(l)$ với $\text{H}_2\text{O}(g)$"}
$\Delta_f H^\circ_{298}(\text{H}_2\text{O}, g) = -241{,}8\text{ kJ/mol}$, còn $\Delta_f H^\circ_{298}(\text{H}_2\text{O}, l) = -285{,}8\text{ kJ/mol}$. Chỉ cần tra nhầm một dòng trong bảng số liệu cho phản ứng tạo $4\text{H}_2\text{O}$ là đáp án lệch ngay $4 \times 44 = 176\text{ kJ}$! Luôn gạch chân ký hiệu $(g)$ hay $(l)$ ở cuối mỗi công thức trong phương trình trước khi bấm máy.
::

::trap-alert{title="Vướng 4: Quên dấu trừ hoặc thừa dấu trừ ở câu trả lời ngắn Phần III"}
- Nếu đề hỏi: *"Biến thiên enthalpy chuẩn $\Delta_r H^\circ_{298}$ của phản ứng là bao nhiêu kJ?"* $\rightarrow$ Phải điền kèm dấu âm (ví dụ `-890`).
- Nếu đề hỏi: *"Nhiệt lượng tỏa ra khi đốt cháy $m$ gam nhiên liệu là bao nhiêu kJ?"* $\rightarrow$ Điền số dương (ví dụ `890`), vì chữ "tỏa ra" đã mang nghĩa giải phóng nhiệt.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác, giản đồ năng lượng và đề thi thử cho Chương 5 Hóa học 10:

### Mẫu trình bày nội dung tối ưu cho chủ đề

1. **Cặp giản đồ năng lượng đặt cạnh nhau (Side-by-side Enthalpy Profiles).** Tách rõ phản ứng tỏa nhiệt ($\Delta_r H < 0$, mũi tên hướng xuống, nhiệt kế tăng) và thu nhiệt ($\Delta_r H > 0$, mũi tên hướng lên, nhiệt kế giảm).
2. **Mẹo nhớ 2 chiều trừ (Memory Anchor).** Khung đối chiếu lớn: Thành tạo ($\Delta_f H$) = Sau trừ Trước; Bẻ liên kết ($E_b$) = Bẻ trừ Tạo.
3. **Chuẩn hóa 3 bước tính theo $E_b$:** Vẽ bung công thức cấu tạo $\rightarrow$ Gạch bỏ các liên kết không đổi ở hai vế (nếu có) $\rightarrow$ Thay số.
4. **Sơ đồ chuỗi đơn vị cho bài toán nhiên liệu:** `m (g)` $\rightarrow$ `n (mol)` $\rightarrow$ `Q tỏa (kJ)` $\xrightarrow{\times H\%}$ `Q có ích (kJ)` $\rightarrow$ `số ngày / m nước`.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:** `ComarkMarkdownRenderer` (bảng tra cứu $\Delta_f H^\circ_{298}, E_b$, callout `::trap-alert`), `StemMarkdownRenderer.tsx` (`\Delta_r H^\circ_{298}`, `\Delta_f H^\circ_{298}`, `\sum`, `\frac`), `ParameterSandboxManipulative` (mô phỏng quan hệ $Q = k \cdot n$).
- **Cần xây mới hoặc nâng cấp:**
  - **P0 (`chem-energy-profile`):** Vẽ đường cong tiến trình phản ứng có hai bậc nằm ngang (Chất đầu / Sản phẩm), mũi tên đo $\Delta_r H$ và $E_a$, hỗ trợ thêm đường có xúc tác dùng chung cho Chương 6.
  - **P0 (`chem-equation`):** Hỗ trợ phương trình nhiệt hóa học kèm trạng thái pha $(s), (l), (g), (aq)$ và badge $\Delta_r H^\circ_{298}$ căn lề phải theo màu tỏa/thu nhiệt.
  - **P1 (`chem-2d` nâng cấp `showExplicitHydrogens: true`):** Bắt buộc hiển thị tường minh các liên kết $\text{C-H}$ khi vẽ phân tử hữu cơ để học sinh không đếm sót khi tính theo $E_b$.
  - **P2 (`CalorimetryLab`):** Lab nhiệt lượng kế đo $\Delta T$ của phản ứng trung hòa $\text{HCl} + \text{NaOH}$ hoặc hòa tan $\text{NH}_4\text{NO}_3$.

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

### Liên kết đề thi và khung sinh bài tập tương tự

| Kỳ thi | Tỷ trọng dự kiến | Dạng câu hỏi đặc trưng |
| --- | --- | --- |
| **THPT Quốc gia (từ 2025)** | 1 câu Phần I + 1 câu Phần III (tính $\Delta_r H^\circ_{298}$ hoặc bài toán bình gas, xăng sinh học E5, nung vôi kèm hiệu suất) | Bài toán thực tế tính lượng nhiên liệu tiêu thụ, so sánh xăng E5 với xăng thường, nhiệt phân đá vôi kèm hiệu suất nhiệt |
| **ĐGNL ĐHQG Hà Nội (HSA)** | 1 đến 2 câu | Đọc giản đồ năng lượng (có/không xúc tác), tính $\Delta_r H^\circ_{298}$ theo $E_b$ của phản ứng hữu cơ |
| **ĐGNL ĐHQG TP.HCM (V-ACT)** | 1 đến 2 câu | Đọc hiểu liên môn về nhiên liệu sạch (hydrogen, biogas, methanol), tính năng suất tỏa nhiệt ($\text{kJ/g}$) và tỷ lệ phát thải $\text{CO}_2$ trên $1000\text{ kJ}$ |
| **ĐGTD ĐH Bách Khoa HN (TSA)** | 1 đến 2 câu | Chu trình Hess nhiều bước và phân tích dữ liệu nhiệt lượng kế đo $\Delta T$ |

- **Khung sinh bài tập tương tự:**
  1. **Template bình gas / nhiên liệu hỗn hợp:** Tham số hóa tỷ lệ $\text{C}_3\text{H}_8 / \text{C}_4\text{H}_{10}$ hoặc xăng E5 (5% ethanol + 95% octane), hiệu suất bếp $H\%$, mục tiêu số ngày hoặc số lít nước đun sôi.
  2. **Template tính $\Delta_r H^\circ_{298}$ kép:** Chọn phản ứng khí đơn giản ($\text{H}_2 + \text{Cl}_2$, $\text{N}_2 + 3\text{H}_2$, $\text{C}_2\text{H}_4 + \text{H}_2$, $\text{CH}_4 + \text{Cl}_2$), sinh 4 mệnh đề Phần II kiểm tra dấu tỏa/thu nhiệt và sai khác trạng thái pha.
  3. **Template chu trình Hess 2 bước:** Tính nhiệt đốt cháy $\text{C}(s) \rightarrow \text{CO}(g)$ từ 2 phương trình thành phần.

### Điểm mù kỹ thuật cần lưu ý

1. **Lỗi ẩn nguyên tử Hydrogen trong `chem-2d` (SMILES).** Bắt buộc bật `showExplicitHydrogens: true` trong Chương 5 để tránh học sinh đếm thiếu liên kết $\text{C-H}$.
2. **Phân biệt $\Delta_r H < 0$ (thuận lợi năng lượng) với tự diễn biến.** Làm rõ ví dụ $\text{H}_2 + \text{O}_2$ tỏa nhiệt mạnh nhưng cần tia lửa điện vì rào cản $E_a$, còn hòa tan $\text{NH}_4\text{NO}_3$ thu nhiệt vẫn tự xảy ra do tăng entropy.
3. **Liên môn Vật lý 12 (Nhiệt học) và Môi trường.** Bài toán $Q = m \cdot c \cdot \Delta t$ và so sánh lượng $\text{CO}_2$ phát thải trên $1000\text{ kJ}$ nhiệt giữa than và khí thiên nhiên.
4. **Sai số thực nghiệm nhiệt lượng kế.** Giải thích vì sao $|\Delta_r H_{\text{thực nghiệm}}|$ trong cốc xốp luôn nhỏ hơn lý thuyết do thất thoát nhiệt ra môi trường.
5. **Trạng thái chuẩn $25^\circ\text{C}$ của ethanol, benzene, octane, nước.** Đều là thể lỏng $(l)$; chỉ dùng $E_b$ khi đề đưa phương trình ở thể khí $(g)$ hoặc cho kèm nhiệt hóa hơi.
