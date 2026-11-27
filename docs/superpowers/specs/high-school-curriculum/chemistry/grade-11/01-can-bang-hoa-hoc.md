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

# Chương 1: Cân bằng hóa học

## 1. Bắt đầu nhẹ nhàng: Vì sao phản ứng có thể đi cả hai chiều?

Ở THCS, phần lớn phương trình em viết đều dùng mũi tên một chiều, như thể chất phản ứng sẽ chạy thẳng cho đến khi hết sạch. Bước vào Hóa học 11, em sẽ gặp mũi tên hai chiều $\rightleftharpoons$, rồi hàng loạt khái niệm như $K_C$, Le Chatelier, Brønsted-Lowry, $\text{pH}$ và chuẩn độ. Nếu mới nhìn đã thấy hơi nhiều thuật ngữ, em hoàn toàn không cô đơn. Tin vui là cả chương này xoay quanh ba hình ảnh đời thường rất dễ nắm bắt:

- **Cân bằng động giống như một quán trà sữa giờ cao điểm.** Khách bước vào quán với tốc độ $v_t$ và khách uống xong bước ra với tốc độ $v_n$. Khi số người vào mỗi phút đúng bằng số người ra mỗi phút ($v_t = v_n > 0$), lượng khách ngồi trong quán giữ nguyên không đổi, dù dòng người vẫn liên tục ra vào. Phản ứng thuận nghịch đạt cân bằng y hệt như vậy: phản ứng không hề dừng lại, chỉ là tốc độ thuận bằng tốc độ nghịch nên nồng độ mọi chất ngừng biến thiên.
- **Nguyên lý Le Chatelier giống như chiếc lò xo tự cân chỉnh.** Khi em bóp thêm khí, tăng nhiệt độ hay bơm thêm một chất vào hệ đang yên ổn, hệ sẽ tự dịch chuyển theo chiều làm giảm bớt tác động em vừa gây ra để lập lại thế cân bằng mới.
- **Thuyết Brønsted-Lowry nhìn acid và base như người cho và người nhận hạt $\text{H}^+$.** Không cần thấy nhóm $\text{OH}^-$ trong công thức mới là base. Chỉ cần phân tử hay ion đó chịu "giật" lấy một hạt $\text{H}^+$ từ nước (như $\text{NH}_3$ hay $\text{CO}_3^{2-}$), nó đã tạo ra $\text{OH}^-$ làm quỳ tím hóa xanh rồi. Và những tính toán $\text{pH}$ hay chuẩn độ thực ra chỉ là theo dõi xem $\text{H}^+$ và $\text{OH}^-$ bên nào còn dư bao nhiêu.

Chính những nguyên lý này đang giải thích vì sao leo núi cao cơ thể phải tăng sinh hồng cầu (cân bằng gắn $\text{O}_2$ với hemoglobin), vì sao nông dân bón vôi khử chua đất phèn chứa $\text{Al}^{3+}$, hay vì sao viên thuốc kháng acid dạ dày lại chọn $\text{NaHCO}_3$ và $\text{Mg(OH)}_2$ thay vì xút ăn da. Đi hết bốn dạng bài bên dưới, em sẽ thấy mọi công thức trong chương đều nối với nhau một cách tự nhiên.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều) và danh pháp GDPT 2018"}
Cả ba bộ sách đều đi theo cùng một trục nội dung cốt lõi:

- **Kết nối tri thức (KNTT):** Gồm Bài 1 (Khái niệm cân bằng hóa học), Bài 2 (Cân bằng trong dung dịch nước) và Bài 3 (Ôn tập chương 1). Viết thủy phân ion kim loại dạng gọn $\text{M}^{3+} + \text{H}_2\text{O} \rightleftharpoons \text{M(OH)}^{2+} + \text{H}^+$, thực hành chuẩn độ $\text{NaOH}$ bằng dung dịch chuẩn $\text{HCl } 0{,}1\text{ M}$ với phenolphthalein.
- **Chân trời sáng tạo (CTST):** Gồm Bài 1 (Khái niệm về cân bằng hóa học), Bài 2 (Cân bằng trong dung dịch nước) và Bài 3 (Luyện tập). Giới thiệu cơ chế phức aqua $[\text{Al(H}_2\text{O)}_6]^{3+}$ nhường proton và mô tả rất kỹ thao tác đọc vạch chia burette ngang đáy mặt cong (meniscus).
- **Cánh diều (CD):** Tách thành 3 bài gồm Cân bằng hóa học (Bài 1), Sự điện li và thuyết Brønsted-Lowry (Bài 2), pH và chuẩn độ acid-base (Bài 3), mở rộng thêm đường cong chuẩn độ pH.
- **Cập nhật chuẩn GDPT 2018 (IUPAC):** Dùng từ tiếng Anh `acid`, `base`, `titration` (chuẩn độ); mở rộng từ thuyết Arrhenius sang thuyết Brønsted-Lowry để giải thích tính môi trường của $\text{NH}_3$ và muối bị thủy phân; đưa thực hành chuẩn độ thành nội dung bắt buộc cho mọi học sinh.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi dạng bên dưới, em hãy đọc phần gốc vấn đề trước để hiểu mạch suy luận tự nhiên, rồi tự nhẩm thử hướng đi trước khi mở từng bước ở ba ví dụ tăng dần độ khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Hằng số cân bằng KC và bảng 3 dòng (ICE)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tại sao biểu thức hằng số cân bằng $K_C$ lại lấy tích nồng độ sản phẩm chia cho tích nồng độ chất đầu, mỗi chất mang số mũ đúng bằng hệ số cân bằng? Khi phản ứng đạt cân bằng ở một nhiệt độ xác định, tỷ số đó luôn hội tụ về đúng một con số cố định $K_C$, bất chấp ban đầu em nạp nhiều hay ít chất phản ứng.

1. **Vì sao gạch bỏ chất rắn $(s)$ khỏi $K_C$?** Chất rắn nguyên chất có mật độ phân tử (nồng độ riêng) cố định, không bị pha loãng hay nén lại như chất khí $(g)$ hoặc chất tan trong dung dịch $(aq)$. Vì phần nồng độ hằng số đó đã được gộp sẵn vào $K_C$, ta chỉ đưa chất khí và chất tan vào biểu thức.
2. **Vì sao bắt buộc đổi số mol sang nồng độ $C = \frac{n}{V}$ trước khi tính $K_C$?** $K_C$ định nghĩa theo nồng độ mol/L. Nếu bình có dung tích $V \neq 1\text{ L}$ mà em thay thẳng số mol vào, khi số mol khí hai vế khác nhau ($\Delta n \neq 0$), phép chia $V$ không triệt tiêu và kết quả $K_C$ sẽ lệch đi đúng $V^{\Delta n}$ lần.
3. **Bảng 3 dòng (Ban đầu - Phản ứng - Cân bằng) chỉ là cách ghi sổ kế toán:** Dòng giữa (Phản ứng) luôn chạy đúng theo tỷ lệ hệ số phương trình; chất đầu giảm đi (dấu trừ), sản phẩm tăng thêm (dấu cộng).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho phản ứng thuận nghịch dị thể: $\text{C}(s) + \text{H}_2\text{O}(g) \rightleftharpoons \text{CO}(g) + \text{H}_2(g)$. Viết biểu thức $K_C$ của phản ứng và tính giá trị $K_C$ ở nhiệt độ $T$, biết tại trạng thái cân bằng trong bình kín dung tích $1\text{ L}$ có $0{,}2\text{ mol H}_2\text{O}$, $0{,}4\text{ mol CO}$, $0{,}4\text{ mol H}_2$ và còn dư bột than $\text{C}$.

**Cùng nghĩ trước khi làm.** Trong bốn chất xuất hiện ở phương trình, chất nào ở trạng thái rắn không tham gia vào biểu thức $K_C$?

:::step-walkthrough
::step{number="1" title="Viết biểu thức KC đúng quy tắc"}
Loại bỏ chất rắn $\text{C}(s)$, chỉ giữ lại các chất khí $\text{CO}(g)$, $\text{H}_2(g)$ và $\text{H}_2\text{O}(g)$:
$$K_C = \frac{[\text{CO}] \cdot [\text{H}_2]}{[\text{H}_2\text{O}]}.$$
::
::step{number="2" title="Tính nồng độ cân bằng và thay số"}
Do dung tích bình $V = 1\text{ L}$, nồng độ mol/L bằng đúng số mol: $[\text{CO}] = 0{,}4\text{ M}$, $[\text{H}_2] = 0{,}4\text{ M}$, $[\text{H}_2\text{O}] = 0{,}2\text{ M}$.
Thay vào biểu thức:
$$K_C = \frac{0{,}4 \times 0{,}4}{0{,}2} = 0{,}8.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Nạp $0{,}8\text{ mol}$ khí $\text{SO}_2$ và $0{,}6\text{ mol}$ khí $\text{O}_2$ vào bình kín dung tích $2\text{ L}$ (có xúc tác $\text{V}_2\text{O}_5$) thực hiện phản ứng:
$$2\text{SO}_2(g) + \text{O}_2(g) \rightleftharpoons 2\text{SO}_3(g).$$
Khi hệ đạt cân bằng ở nhiệt độ $T$, đo được trong bình có $0{,}4\text{ mol SO}_3$. Tính hằng số cân bằng $K_C$ và hiệu suất phản ứng theo $\text{SO}_2$.

:::step-walkthrough
::step{number="1" title="Đổi toàn bộ số mol sang nồng độ mol/L"}
Với $V = 2\text{ L}$:
- $[\text{SO}_2]_0 = \frac{0{,}8}{2} = 0{,}4\text{ M}$.
- $[\text{O}_2]_0 = \frac{0{,}6}{2} = 0{,}3\text{ M}$.
- $[\text{SO}_3]_{\text{cb}} = \frac{0{,}4}{2} = 0{,}2\text{ M}$.
::
::step{number="2" title="Điền bảng 3 dòng theo tỷ lệ 2 : 1 : 2"}
Để sinh ra $0{,}2\text{ M SO}_3$, lượng $\text{SO}_2$ phản ứng là $0{,}2\text{ M}$ và lượng $\text{O}_2$ phản ứng là $0{,}1\text{ M}$:
- $[\text{SO}_2]_{\text{cb}} = 0{,}4 - 0{,}2 = 0{,}2\text{ M}$.
- $[\text{O}_2]_{\text{cb}} = 0{,}3 - 0{,}1 = 0{,}2\text{ M}$.
- $[\text{SO}_3]_{\text{cb}} = 0{,}2\text{ M}$.
::
::step{number="3" title="Tính KC và hiệu suất"}
$$K_C = \frac{[\text{SO}_3]^2}{[\text{SO}_2]^2 \cdot [\text{O}_2]} = \frac{0{,}2^2}{0{,}2^2 \times 0{,}2} = 5.$$
Hiệu suất theo $\text{SO}_2$: $H = \frac{0{,}2}{0{,}4} \times 100\% = 50\%$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề giữ nguyên số mol nhưng bình có thể tích 1 L thì sao?"}
Nếu bình chỉ $1\text{ L}$, nồng độ các chất ở cân bằng đều gấp đôi ($0{,}4\text{ M}, 0{,}4\text{ M}, 0{,}4\text{ M}$), khi đó biểu thức mới là $\frac{0{,}4^2}{0{,}4^2 \times 0{,}4} = 2{,}5$, khác hẳn $5$. Đó là lý do bước đổi ra nồng độ luôn đứng đầu tiên.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trong một bình kín dung tích $2\text{ L}$ ở nhiệt độ không đổi, nạp $0{,}8\text{ mol SO}_2$ và $0{,}6\text{ mol O}_2$ (xúc tác $\text{V}_2\text{O}_5$) thực hiện cân bằng $2\text{SO}_2(g) + \text{O}_2(g) \rightleftharpoons 2\text{SO}_3(g)$. Khi đạt cân bằng, hiệu suất phản ứng tính theo $\text{SO}_2$ đạt $75\%$. Ở cùng nhiệt độ đó, cần nạp thêm bao nhiêu mol khí $\text{O}_2$ để hiệu suất chuyển hóa $\text{SO}_2$ nâng lên $90\%$?

:::method-compare
::method-tab{title="Góc nhìn 1: Bảng ICE cho hai trạng thái nối tiếp"}
- **Trạng thái 1:** $[\text{SO}_2]_0 = 0{,}4\text{ M}$, $[\text{O}_2]_0 = 0{,}3\text{ M}$.
  Lượng $\text{SO}_2$ phản ứng: $0{,}4 \times 75\% = 0{,}3\text{ M}$.
  Ở cân bằng 1: $[\text{SO}_2] = 0{,}1\text{ M}$, $[\text{O}_2] = 0{,}3 - 0{,}15 = 0{,}15\text{ M}$, $[\text{SO}_3] = 0{,}3\text{ M}$.
  $$K_C = \frac{0{,}3^2}{0{,}1^2 \times 0{,}15} = \frac{0{,}09}{0{,}0015} = 60.$$
- **Trạng thái 2:** Nhiệt độ giữ nguyên nên $K_C = 60$ không đổi. Gọi $a$ là số mol $\text{O}_2$ nạp thêm, nồng độ $\text{O}_2$ tổng ban đầu là $0{,}3 + \frac{a}{2}$.
  Để $H(\text{SO}_2) = 90\%$: $\Delta[\text{SO}_2] = 0{,}4 \times 90\% = 0{,}36\text{ M}$.
  Ở cân bằng 2: $[\text{SO}_2] = 0{,}04\text{ M}$, $[\text{SO}_3] = 0{,}36\text{ M}$, $[\text{O}_2] = 0{,}3 + \frac{a}{2} - 0{,}18 = 0{,}12 + \frac{a}{2}$.
  Thay vào $K_C$:
  $$\frac{0{,}36^2}{0{,}04^2 \cdot \left(0{,}12 + \frac{a}{2}\right)} = 60 \Rightarrow 0{,}12 + \frac{a}{2} = \frac{81}{60} = 1{,}35 \Rightarrow \frac{a}{2} = 1{,}23 \Rightarrow a = 2{,}46\text{ mol}.$$
::
::method-tab{title="Góc nhìn 2: Tách tỷ số hiệu suất gọn trên Casio"}
Nhận thấy hệ số của $\text{SO}_3$ và $\text{SO}_2$ cùng bằng $2$, nên:
$$\frac{[\text{SO}_3]}{[\text{SO}_2]} = \frac{H}{1 - H} \Rightarrow K_C = \left(\frac{H}{1 - H}\right)^2 \cdot \frac{1}{[\text{O}_2]_{\text{cb}}}.$$
- Ở trạng thái 1 ($H_1 = 0{,}75 \Rightarrow \frac{H_1}{1-H_1} = 3$): $K_C = \frac{3^2}{0{,}15} = 60$.
- Ở trạng thái 2 ($H_2 = 0{,}90 \Rightarrow \frac{H_2}{1-H_2} = 9$): $[\text{O}_2]_{\text{cb2}} = \frac{9^2}{60} = 1{,}35\text{ M}$.
- Nồng độ $\text{O}_2$ phải bổ sung:
  $$\Delta C = [\text{O}_2]_{\text{cb2}} + [\text{O}_2]_{\text{pư2}} - [\text{O}_2]_0 = 1{,}35 + 0{,}18 - 0{,}3 = 1{,}23\text{ M}.$$
Nhân với $V = 2\text{ L}$ ra ngay $a = 2{,}46\text{ mol}$ mà không cần bình phương số thập phân nhỏ.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Nguyên lý Le Chatelier và tối ưu sản xuất công nghiệp" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng cố học thuộc lòng bảng quy tắc "tăng cái này thì sang trái, giảm cái kia thì sang phải". Em chỉ cần nhớ đúng một câu: **hệ cân bằng luôn làm ngược lại để tự làm dịu cú sốc bên ngoài**.

- **Khi đổi nhiệt độ ($T$):** Nếu em đun nóng thêm nhiệt, hệ sẽ chạy theo chiều **hấp thụ bớt nhiệt** ($\Delta_r H > 0$) để làm mát lại. Nếu em làm lạnh đi, hệ chạy theo chiều **tỏa nhiệt** ($\Delta_r H < 0$) để tự sưởi ấm. Nhiệt độ cũng là yếu tố duy nhất làm thay đổi giá trị $K_C$.
- **Khi nén ép áp suất ($P$) bằng cách thu nhỏ thể tích bình:** Các phân tử khí bị chen chúc, nên hệ tự dịch chuyển sang phía có **ít phân tử khí hơn** (tổng hệ số khí nhỏ hơn) để giảm bớt độ chật chội. Nếu hai vế có tổng số mol khí bằng nhau, nén hay giãn đều vô tác dụng.
- **Khi thêm chất xúc tác:** Xúc tác chỉ mở đường hầm giúp cả chiều thuận lẫn chiều nghịch đi nhanh hơn như nhau. Đang cân bằng thì vẫn cân bằng, không hề lệch sang bên nào.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Xét cân bằng của hai khí trong ống thủy tinh hàn kín:
$$2\text{NO}_2(g)\text{ (nâu đỏ)} \rightleftharpoons \text{N}_2\text{O}_4(g)\text{ (không màu)} \quad (\Delta_r H^\circ_{298} = -58\text{ kJ}).$$
Màu sắc hỗn hợp khí trong ống thay đổi thế nào khi (a) ngâm ống vào nước đá và (b) nén pit-tông làm giảm thể tích ống?

:::step-walkthrough
::step{number="1" title="Phân tích tác động làm lạnh (ngâm nước đá)"}
Chiều thuận có $\Delta_r H^\circ_{298} = -58\text{ kJ} < 0$ là chiều tỏa nhiệt. Khi ngâm nước đá (giảm $T$), hệ dịch chuyển theo chiều tỏa nhiệt (chiều thuận) để bù nhiệt, tạo thêm $\text{N}_2\text{O}_4$ không màu nên màu nâu đỏ **nhạt dần**.
::
::step{number="2" title="Phân tích tác động nén pit-tông (tăng áp suất)"}
Vế trái có $2\text{ mol}$ khí ($\text{NO}_2$), vế phải có $1\text{ mol}$ khí ($\text{N}_2\text{O}_4$). Khi tăng áp suất, hệ dịch chuyển theo chiều giảm số mol khí (chiều thuận), nên màu nâu đỏ cũng **nhạt dần** sau khi cân bằng mới được thiết lập.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong công nghiệp, phản ứng tổng hợp ammonia là:
$$\text{N}_2(g) + 3\text{H}_2(g) \rightleftharpoons 2\text{NH}_3(g) \quad (\Delta_r H^\circ_{298} = -92\text{ kJ}).$$
Theo nguyên lý Le Chatelier, nhiệt độ càng thấp càng có lợi cho chiều thuận tạo $\text{NH}_3$. Vậy vì sao các nhà máy Haber-Bosch thực tế vẫn phải vận hành ở khoảng $400^\circ\text{C}$ đến $450^\circ\text{C}$, áp suất $200\text{ bar}$ và dùng xúc tác bột sắt?

:::step-walkthrough
::step{number="1" title="Nhìn thẳng vào mâu thuẫn giữa hiệu suất cân bằng và tốc độ"}
Ở nhiệt độ phòng ($25^\circ\text{C}$), đúng là cân bằng nghiêng hẳn về phía $\text{NH}_3$, nhưng liên kết ba $\text{N}\equiv\text{N}$ quá bền khiến tốc độ phản ứng gần như bằng $0$: chờ cả năm cũng chưa thu được giọt $\text{NH}_3$ nào.
::
::step{number="2" title="Chọn điểm dung hòa kinh tế - kỹ thuật"}
Nâng nhiệt độ lên $400^\circ\text{C}$ đến $450^\circ\text{C}$ kết hợp xúc tác sắt giúp phản ứng đạt cân bằng trong vài giây thay vì nhiều ngày. Áp suất $200\text{ bar}$ (chứ không đẩy lên $1000\text{ bar}$) giúp tăng hiệu suất đáng kể mà vỏ thép lò phản ứng vẫn chịu áp lực an toàn, chi phí đầu tư hợp lý.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Còn cách nào kéo thêm hiệu suất mà không cần hạ nhiệt độ không?"}
Trong tháp phản ứng thực tế, khí thoát ra được làm lạnh để hóa lỏng riêng $\text{NH}_3$ (vì $\text{NH}_3$ dễ hóa lỏng hơn hẳn $\text{N}_2$ và $\text{H}_2$). Khi tách bớt sản phẩm $\text{NH}_3$ ra khỏi hỗn hợp rồi tuần hoàn phần khí $\text{N}_2, \text{H}_2$ chưa phản ứng quay lại lò, cân bằng tiếp tục dịch chuyển theo chiều thuận.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Xét hai bình kín riêng biệt ở nhiệt độ không đổi: Bình 1 chứa cân bằng $\text{CaCO}_3(s) \rightleftharpoons \text{CaO}(s) + \text{CO}_2(g)$ ($\Delta_r H > 0$); Bình 2 chứa cân bằng $\text{H}_2(g) + \text{I}_2(g) \rightleftharpoons 2\text{HI}(g)$. Xét tính đúng sai của bốn phát biểu sau:
- a) Ở Bình 1, nếu nghiền nhỏ rồi cho thêm bột $\text{CaCO}_3(s)$ vào bình đang cân bằng, cân bằng dịch chuyển theo chiều thuận làm tăng lượng $\text{CO}_2$.
- b) Ở Bình 1, nếu bơm thêm khí trơ Argon ($\text{Ar}$) vào bình (giữ nguyên thể tích và nhiệt độ), áp suất chung tăng nên cân bằng dịch chuyển theo chiều nghịch.
- c) Ở Bình 2, khi nén pit-tông làm thể tích bình giảm đi một nửa ở nhiệt độ không đổi, cân bằng không bị dịch chuyển.
- d) Ở Bình 1, khi tăng nhiệt độ, hằng số cân bằng $K_C$ của phản ứng tăng lên.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra qua biểu thức KC"}
- Ý a) Sai. Chất rắn $\text{CaCO}_3(s)$ và $\text{CaO}(s)$ không nằm trong $K_C = [\text{CO}_2]$, nên thêm chất rắn (miễn vẫn còn đủ cả hai pha rắn) không làm đổi nồng độ $\text{CO}_2$ cân bằng.
- Ý b) Sai. Thể tích $V$ giữ nguyên nên nồng độ $[\text{CO}_2]$ không đổi, tức $Q_C = [\text{CO}_2] = K_C$, hệ vẫn đang ở cân bằng.
- Ý c) Đúng. Bình 2 có tổng hệ số khí hai vế bằng nhau ($1 + 1 = 2$). Khi giảm $V$ một nửa, nồng độ mọi khí tăng gấp đôi, nhưng $Q_C = \frac{(2[\text{HI}])^2}{(2[\text{H}_2])(2[\text{I}_2])} = K_C$ nên cân bằng không dịch chuyển.
- Ý d) Đúng. Phản ứng thu nhiệt ($\Delta_r H > 0$), tăng nhiệt độ kéo cân bằng sang phải làm $[\text{CO}_2]$ tăng, nên $K_C = [\text{CO}_2]$ tăng.
::
::method-tab{title="Góc nhìn 2: Hình dung va chạm phân tử"}
- Ở ý a), tốc độ phân hủy trên bề mặt có thể tạm tăng nếu trước đó bề mặt quá ít, nhưng không làm thay đổi áp suất riêng phần $\text{CO}_2$ ở cân bằng.
- Ở ý b), bơm $\text{Ar}$ ở thể tích cố định giống như cho thêm khán giả vào sân vận động rộng như cũ: số va chạm riêng giữa $\text{CO}_2$ và bề mặt rắn $\text{CaO}$ mỗi giây không hề tăng lên, nên không có sự dịch chuyển cân bằng. (Chỉ khi bơm $\text{Ar}$ để giữ áp suất tổng không đổi khiến bình phồng to ra làm loãng $\text{CO}_2$, cân bằng mới dịch sang thuận).
::
:::

::::

::::problem-type-tab{title="Dạng 3: Thuyết Brønsted-Lowry, thủy phân muối và bảo toàn điện tích" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Định nghĩa cũ chỉ nhìn vào công thức có chữ $\text{H}$ ở đầu hay $\text{OH}$ ở cuối nên bó tay trước $\text{NH}_3$ hay $\text{Na}_2\text{CO}_3$. Thuyết **Brønsted-Lowry** giải quyết triệt để chỉ bằng một động tác trao tay hạt proton ($\text{H}^+$):

- Chất nào **nhường $\text{H}^+$** trong phản ứng đang xét là **acid**.
- Chất nào **nhận $\text{H}^+$** trong phản ứng đang xét là **base**.
- Chất vừa nhường được cho base mạnh, vừa nhận được từ acid mạnh (như $\text{HCO}_3^-$, $\text{HS}^-$, $\text{H}_2\text{O}$) gọi là chất **lưỡng tính**.

Từ đây, em đoán được ngay môi trường của mọi dung dịch muối bằng cách tách muối thành cation và anion:
- Cation từ base mạnh ($\text{Na}^+, \text{K}^+, \text{Ba}^{2+}, \text{Ca}^{2+}$) và anion từ acid mạnh ($\text{Cl}^-, \text{NO}_3^-, \text{SO}_4^{2-}$) quá "lành tính", không tương tác $\text{H}^+$ với nước, nên môi trường trung tính ($\text{pH} = 7$).
- Anion gốc acid yếu ($\text{CO}_3^{2-}, \text{CH}_3\text{COO}^-, \text{S}^{2-}$) giật $\text{H}^+$ từ nước để thành acid yếu trở lại, để rơi tự do $\text{OH}^-$ nên dung dịch có $\text{pH} > 7$.
- Cation từ base yếu ($\text{NH}_4^+, \text{Al}^{3+}, \text{Fe}^{3+}$) nhường $\text{H}^+$ cho nước (trực tiếp hoặc qua lớp vỏ nước hydrate), giải phóng $\text{H}^+$ nên dung dịch có $\text{pH} < 7$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Xác định acid và base theo thuyết Brønsted-Lowry trong hai phản ứng thuận nghịch sau:
1. $\text{NH}_3(aq) + \text{H}_2\text{O}(l) \rightleftharpoons \text{NH}_4^+(aq) + \text{OH}^-(aq)$
2. $\text{HCO}_3^-(aq) + \text{OH}^-(aq) \rightleftharpoons \text{CO}_3^{2-}(aq) + \text{H}_2\text{O}(l)$

:::step-walkthrough
::step{number="1" title="Theo dõi đường đi của hạt H+ ở phản ứng 1"}
Từ vế trái sang vế phải, $\text{H}_2\text{O}$ mất đi một $\text{H}^+$ để biến thành $\text{OH}^-$, còn $\text{NH}_3$ nhận thêm một $\text{H}^+$ để thành $\text{NH}_4^+$. Vậy theo chiều thuận, $\text{H}_2\text{O}$ là acid và $\text{NH}_3$ là base. Ở chiều nghịch, $\text{NH}_4^+$ nhường $\text{H}^+$ (acid) cho $\text{OH}^-$ (base).
::
::step{number="2" title="Theo dõi đường đi của hạt H+ ở phản ứng 2"}
$\text{HCO}_3^-$ nhường $\text{H}^+$ cho $\text{OH}^-$ để tạo thành $\text{CO}_3^{2-}$ và $\text{H}_2\text{O}$. Vì vậy $\text{HCO}_3^-$ đóng vai trò acid, còn $\text{OH}^-$ đóng vai trò base.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho 4 dung dịch muối cùng nồng độ $0{,}1\text{ M}$ đựng trong 4 ống nghiệm riêng biệt: $\text{Na}_2\text{CO}_3$, $\text{NH}_4\text{Cl}$, $\text{KNO}_3$ và $\text{AlCl}_3$. Dung dịch nào làm quỳ tím hóa đỏ, hóa xanh và không đổi màu? Giải thích bằng phương trình thủy phân.

:::step-walkthrough
::step{number="1" title="Phân tích gốc ion của từng muối"}
- $\text{KNO}_3$: gồm $\text{K}^+$ (từ base mạnh $\text{KOH}$) và $\text{NO}_3^-$ (từ acid mạnh $\text{HNO}_3$). Không ion nào thủy phân đáng kể $\Rightarrow \text{pH} = 7$, quỳ tím **không đổi màu**.
- $\text{Na}_2\text{CO}_3$: gồm $\text{Na}^+$ trung tính và $\text{CO}_3^{2-}$ là gốc acid yếu $\text{H}_2\text{CO}_3$:
  $$\text{CO}_3^{2-} + \text{H}_2\text{O} \rightleftharpoons \text{HCO}_3^- + \text{OH}^- \Rightarrow \text{pH} > 7 \text{ (quỳ tím hóa xanh)}.$$
::
::step{number="2" title="Xét hai muối tạo môi trường acid"}
- $\text{NH}_4\text{Cl}$ có ion $\text{NH}_4^+$ nhường proton: $\text{NH}_4^+ + \text{H}_2\text{O} \rightleftharpoons \text{NH}_3 + \text{H}_3\text{O}^+$.
- $\text{AlCl}_3$ có ion $\text{Al}^{3+}$ bị thủy phân (dạng viết gọn $\text{Al}^{3+} + \text{H}_2\text{O} \rightleftharpoons \text{Al(OH)}^{2+} + \text{H}^+$, hoặc qua phức $[\text{Al(H}_2\text{O)}_6]^{3+}$).
Cả hai dung dịch đều có $\text{pH} < 7$ và làm **quỳ tím hóa đỏ**.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Vì sao người ta dùng phèn chua chứa ion Al3+ để làm trong nước đục?"}
Ion $\text{Al}^{3+}$ thủy phân qua nhiều nấc tạo ra kết tủa keo $\text{Al(OH)}_3$ màu trắng nhẹ, kết dính các hạt phù sa lơ lửng rồi kéo chúng lắng xuống đáy chậu. Đồng thời sự thủy phân tạo $\text{H}^+$ nên nước nhiễm phèn thường bị chua ($\text{pH} < 7$).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một dung dịch X chứa các ion: $0{,}2\text{ mol Na}^+$, $0{,}2\text{ mol NH}_4^+$, $0{,}1\text{ mol SO}_4^{2-}$ và $x\text{ mol Cl}^-$.
1. Tìm $x$ và tính khối lượng muối khan thu được khi cô cạn nhẹ dung dịch X (giả sử muối không bị phân hủy).
2. Dự đoán giá trị $\text{pH}$ của dung dịch X lớn hơn, bằng hay nhỏ hơn $7$?

:::method-compare
::method-tab{title="Góc nhìn 1: Bảo toàn điện tích và cộng khối lượng ion"}
Dung dịch luôn trung hòa về điện, nghĩa là tổng điện tích dương bằng tổng điện tích âm:
$$1 \cdot n_{\text{Na}^+} + 1 \cdot n_{\text{NH}_4^+} = 2 \cdot n_{\text{SO}_4^{2-}} + 1 \cdot n_{\text{Cl}^-}.$$
Thay số: $0{,}2 + 0{,}2 = 2(0{,}1) + x \Rightarrow x = 0{,}2\text{ mol}$.
Khối lượng muối khan bằng tổng khối lượng các ion:
$$m_{\text{muối}} = 0{,}2 \times 23 + 0{,}2 \times 18 + 0{,}1 \times 96 + 0{,}2 \times 35{,}5 = 4{,}6 + 3{,}6 + 9{,}6 + 7{,}1 = 24{,}9\text{ g}.$$
Về môi trường: $\text{Na}^+, \text{SO}_4^{2-}, \text{Cl}^-$ đều trung tính, chỉ có $\text{NH}_4^+$ thủy phân nhường $\text{H}^+$ nên dung dịch X có $\text{pH} < 7$.
::
::method-tab{title="Góc nhìn 2: Ghép thành hỗn hợp muối thật để kiểm tra chéo"}
Từ $0{,}2\text{ mol Na}^+$ và $0{,}1\text{ mol SO}_4^{2-}$ vừa khít tạo $0{,}1\text{ mol Na}_2\text{SO}_4$ ($M = 142$).
Phần còn lại là $0{,}2\text{ mol NH}_4^+$ và $0{,}2\text{ mol Cl}^-$ tạo $0{,}2\text{ mol NH}_4\text{Cl}$ ($M = 53{,}5$).
Kiểm tra lại khối lượng:
$$m = 0{,}1 \times 142 + 0{,}2 \times 53{,}5 = 14{,}2 + 10{,}7 = 24{,}9\text{ g}.$$
Cách ghép này giúp em thấy ngay dung dịch thực chất là hỗn hợp $\text{Na}_2\text{SO}_4$ (trung tính) và $\text{NH}_4\text{Cl}$ (acid nhẹ), nên $\text{pH} < 7$ là hoàn toàn chắc chắn.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Tính pH dung dịch và bài toán chuẩn độ acid-base" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Độ $\text{pH}$ sinh ra chỉ để làm đẹp những con số nồng độ $\text{H}^+$ rất nhỏ. Thay vì nói nồng độ $[\text{H}^+] = 0{,}00001 = 10^{-5}\text{ M}$, ta lấy số mũ bỏ dấu trừ rồi gọi là $\text{pH} = 5$. Tổng quát ở $25^\circ\text{C}$:
$$\text{pH} = -\lg[\text{H}^+], \quad \text{pOH} = -\lg[\text{OH}^-], \quad \text{pH} + \text{pOH} = 14.$$

Khi trộn bất kỳ hai dung dịch acid mạnh và base mạnh nào với nhau, em không cần viết 2 hay 4 phương trình phân tử rắc rối. Thực chất chỉ có đúng một cuộc gặp gỡ duy nhất: $\text{H}^+ + \text{OH}^- \rightarrow \text{H}_2\text{O}$. Bên nào nhiều mol hơn sẽ còn dư lại, và nồng độ dư đó chia cho **tổng thể tích sau trộn** sẽ cho ngay $\text{pH}$.

Còn **chuẩn độ acid-base** đơn giản là quá trình nhỏ giọt từ từ dung dịch đã biết nồng độ từ ống burette xuống bình tam giác cho đến đúng khoảnh khắc $n_{\text{H}^+} = n_{\text{OH}^-}$ (điểm tương đương), nhận biết nhờ chất chỉ thị đổi màu đúng lúc đó.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính $\text{pH}$ ở $25^\circ\text{C}$ của hai dung dịch riêng biệt sau:
1. Dung dịch $\text{H}_2\text{SO}_4\ 0{,}005\text{ M}$ (coi $\text{H}_2\text{SO}_4$ điện li hoàn toàn cả 2 nấc).
2. Dung dịch $\text{Ba(OH)}_2\ 0{,}005\text{ M}$.

:::step-walkthrough
::step{number="1" title="Tính nồng độ H+ và pH của dung dịch acid"}
Mỗi phân tử $\text{H}_2\text{SO}_4$ điện li hoàn toàn giải phóng $2\text{ H}^+$, nên:
$$[\text{H}^+] = 2 \times 0{,}005 = 0{,}01 = 10^{-2}\text{ M} \Rightarrow \text{pH} = -\lg(10^{-2}) = 2.$$
::
::step{number="2" title="Tính nồng độ OH-, pOH rồi suy ra pH của dung dịch base"}
Mỗi phân tử $\text{Ba(OH)}_2$ giải phóng $2\text{ OH}^-$, nên:
$$[\text{OH}^-] = 2 \times 0{,}005 = 0{,}01 = 10^{-2}\text{ M} \Rightarrow \text{pOH} = 2.$$
Suy ra $\text{pH} = 14 - 2 = 12$. (Kiểm tra nhanh: dung dịch base phải có $\text{pH} > 7$, kết quả $12$ hợp lý).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Để xác định nồng độ một dung dịch $\text{NaOH}$, học sinh hút chính xác $10{,}0\text{ mL}$ dung dịch $\text{NaOH}$ cho vào bình tam giác, thêm 2 giọt phenolphthalein rồi chuẩn độ bằng dung dịch chuẩn $\text{HCl } 0{,}10\text{ M}$ từ burette. Kết quả thể tích $\text{HCl}$ tiêu tốn qua 3 lần lặp lại lần lượt là $12{,}4\text{ mL}$; $12{,}5\text{ mL}$; $12{,}6\text{ mL}$.
1. Nêu hiện tượng đổi màu báo hiệu điểm kết thúc chuẩn độ.
2. Tính nồng độ mol của dung dịch $\text{NaOH}$ ban đầu.

:::step-walkthrough
::step{number="1" title="Quan sát sự đổi màu của phenolphthalein"}
Ban đầu $\text{NaOH}$ ở trong bình tam giác có tính kiềm nên phenolphthalein có **màu hồng**. Khi nhỏ $\text{HCl}$ xuống vừa hết $\text{NaOH}$, dung dịch chuyển từ **màu hồng sang vừa mất màu (không màu)** bền vững.
::
::step{number="2" title="Lấy trung bình 3 lần đo và áp dụng bảo toàn mol tại điểm tương đương"}
Thể tích trung bình $\text{HCl}$:
$$\overline{V}_{\text{HCl}} = \frac{12{,}4 + 12{,}5 + 12{,}6}{3} = 12{,}5\text{ mL}.$$
Vì tỷ lệ phản ứng $1 : 1$ ($n_{\text{NaOH}} = n_{\text{HCl}}$):
$$C_{\text{NaOH}} \times 10{,}0 = 0{,}10 \times 12{,}5 \Rightarrow C_{\text{NaOH}} = 0{,}125\text{ M}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu cần pha loãng 10 mL dung dịch HCl có pH = 2 thành dung dịch có pH = 3 thì thêm bao nhiêu mL nước?"}
Muốn $\text{pH}$ tăng từ $2$ lên $3$, nồng độ $[\text{H}^+]$ phải giảm $10$ lần (từ $10^{-2}\text{ M}$ xuống $10^{-3}\text{ M}$), tức tổng thể tích dung dịch tăng gấp $10$ lần thành $100\text{ mL}$. Vậy lượng nước cất cần thêm là $100 - 10 = 90\text{ mL}$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trộn $200\text{ mL}$ dung dịch X chứa $\text{HCl } 0{,}1\text{ M}$ và $\text{H}_2\text{SO}_4\ 0{,}05\text{ M}$ với $300\text{ mL}$ dung dịch Y chứa $\text{NaOH } 0{,}05\text{ M}$ và $\text{Ba(OH)}_2\ 0{,}05\text{ M}$. Tính $\text{pH}$ của dung dịch thu được sau phản ứng (ở $25^\circ\text{C}$) và khối lượng kết tủa tạo thành.

:::method-compare
::method-tab{title="Góc nhìn 1: Quy về hai phản ứng ion rút gọn độc lập"}
- **Tính tổng mol $\text{H}^+$ và $\text{OH}^-$:**
  - $n_{\text{H}^+} = 0{,}2 \times (0{,}1 + 2 \times 0{,}05) = 0{,}04\text{ mol}$.
  - $n_{\text{OH}^-} = 0{,}3 \times (0{,}05 + 2 \times 0{,}05) = 0{,}045\text{ mol}$.
  Vì $n_{\text{OH}^-} > n_{\text{H}^+}$, sau phản ứng trung hòa còn dư $n_{\text{OH}^-} = 0{,}045 - 0{,}04 = 0{,}005\text{ mol}$.
- **Tính $\text{pH}$ trên tổng thể tích $V = 0{,}2 + 0{,}3 = 0{,}5\text{ L}$:**
  $$[\text{OH}^-] = \frac{0{,}005}{0{,}5} = 0{,}01 = 10^{-2}\text{ M} \Rightarrow \text{pOH} = 2 \Rightarrow \text{pH} = 14 - 2 = 12.$$
- **Tính kết tủa $\text{BaSO}_4$ song song:**
  $n_{\text{SO}_4^{2-}} = 0{,}2 \times 0{,}05 = 0{,}01\text{ mol}$; $n_{\text{Ba}^{2+}} = 0{,}3 \times 0{,}05 = 0{,}015\text{ mol}$.
  Kết tủa tính theo ion hết trước là $\text{SO}_4^{2-}$: $m_{\text{BaSO}_4} = 0{,}01 \times 233 = 2{,}33\text{ g}$.
::
::method-tab{title="Góc nhìn 2: Kiểm tra nhanh để không nhầm lẫn phản ứng tạo kết tủa"}
Nhiều bạn thấy có kết tủa $\text{BaSO}_4$ nên lúng túng không biết kết tủa có làm thay đổi số mol $\text{H}^+$ hay $\text{OH}^-$ không.
Hãy tách riêng vai trò: $\text{Ba}^{2+}$ chỉ kết hợp với $\text{SO}_4^{2-}$, hoàn toàn không đụng tới $\text{H}^+$ hay $\text{OH}^-$. Nếu viết 4 phương trình phân tử riêng lẻ, em không thể biết $\text{H}_2\text{SO}_4$ chia bao nhiêu phần cho $\text{NaOH}$ và bao nhiêu phần cho $\text{Ba(OH)}_2$. Phương pháp ion rút gọn giải quyết bài toán chỉ trong 4 dòng phép tính.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương 1 có khá nhiều bẫy nhỏ nằm ngay trong câu chữ thí nghiệm và phép biến đổi $\text{pH}$. Em đọc qua bốn điểm dưới đây để có bộ lọc tự kiểm tra bài chỉ trong vài giây.

::trap-alert{title="Vướng 1: Nghĩ rằng tại trạng thái cân bằng phản ứng đã dừng hoặc nồng độ hai vế bằng nhau"}
Khi gặp câu Đúng/Sai kiểu "Tại trạng thái cân bằng, phản ứng dừng lại và nồng độ chất đầu bằng nồng độ sản phẩm", câu trả lời chắc chắn là **Sai cả hai vế**. Cân bằng động nghĩa là $v_t = v_n > 0$ (cả hai chiều vẫn chạy liên tục), còn nồng độ các chất chỉ **không đổi theo thời gian** chứ hoàn toàn không bắt buộc phải bằng nhau. Tương tự, hằng số $K_C$ chỉ phụ thuộc duy nhất vào **nhiệt độ**; thêm xúc tác hay nén áp suất không bao giờ làm đổi giá trị $K_C$.
::

::trap-alert{title="Vướng 2: Quên đổi sang nồng độ hoặc quên nhân hệ số khi tính pH"}
Với bài toán $K_C$ trong bình thể tích $V \neq 1\text{ L}$ mà $\Delta n_{\text{khí}} \neq 0$, lấy trực tiếp số mol thay vào biểu thức $K_C$ sẽ làm kết quả lệch ngay. Còn với bài tính $\text{pH}$, hãy rà hai điểm trong 3 giây: (1) Đã nhân $2$ cho $\text{H}_2\text{SO}_4$ hoặc $\text{Ba(OH)}_2$ chưa? (2) Nếu $\text{OH}^-$ dư, $\text{pH}$ bắt buộc phải nằm trong khoảng $7$ đến $14$; nếu em ra $\text{pH} = 2$ cho một dung dịch còn dư base thì em vừa điền nhầm giá trị $\text{pOH}$ đấy!
::

::trap-alert{title="Vướng 3: Nhầm chiều đổi màu chỉ thị và thao tác tráng bình trong chuẩn độ"}
Trong thí nghiệm chuẩn độ:
- Nếu dung dịch chứa $\text{NaOH}$ ở dưới bình tam giác (có phenolphthalein màu hồng) và nhỏ $\text{HCl}$ từ burette xuống, điểm kết thúc là lúc dung dịch **vừa mất màu hồng**. Ngược lại, nếu đặt $\text{HCl}$ ở dưới bình tam giác và nhỏ $\text{NaOH}$ từ burette, điểm kết thúc là lúc xuất hiện **màu hồng nhạt** bền khoảng 20 đến 30 giây.
- Burette được tráng bằng chính dung dịch chuẩn để không làm loãng chất chuẩn, nhưng **bình tam giác chỉ được tráng bằng nước cất**. Nếu tráng bình tam giác bằng dung dịch mẫu cần đo, lượng chất mẫu bám thêm trên thành bình sẽ làm số mol tăng vống lên gây sai số thừa. Cũng đừng quên nhân ngược hệ số pha loãng nếu mẫu ban đầu (như giấm ăn) được pha loãng 10 lần trước khi hút đi chuẩn độ.
::

::trap-alert{title="Vướng 4: Mặc định acid yếu có pH bằng -lg(C) và điểm tương đương luôn có pH = 7"}
Dung dịch $\text{CH}_3\text{COOH } 0{,}1\text{ M}$ là acid yếu chỉ điện li một phần nhỏ nên $[\text{H}^+] < 0{,}1\text{ M}$ và $\text{pH} > 1$ (thực tế khoảng $2{,}88$), tuyệt đối không bấm $-\lg(0{,}1) = 1$. Tương tự, khi chuẩn độ giấm ăn ($\text{CH}_3\text{COOH}$) bằng $\text{NaOH}$, tại điểm tương đương tạo ra muối $\text{CH}_3\text{COONa}$ bị thủy phân cho môi trường kiềm ($\text{pH} \approx 8{,}7 > 7$), đó là lý do phải chọn phenolphthalein (đổi màu vùng $8{,}2$ đến $10{,}0$) chứ không chọn methyl da cam.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này tổng hợp thiết kế hiển thị, liên kết kỳ thi và các điểm mù kỹ thuật cho đội ngũ biên tập và kỹ sư Ahademy.

### Mẫu trình bày nội dung tối ưu cho chủ đề

1. **Đồ thị song sinh "Tốc độ và Nồng độ" đạt trạng thái cân bằng:** Đặt hai đồ thị cạnh nhau theo cùng trục thời gian $t$: bên trái là $v_t$ giảm dần và $v_n$ tăng dần gặp nhau tại một đường ngang duy nhất ở $t_{\text{cb}}$; bên phải là nồng độ chất phản ứng giảm và sản phẩm tăng đi ngang thành hai đường song song (không nhất thiết cắt nhau).
2. **Ma trận chuyển dịch Le Chatelier dạng 4 công tắc tương tác:** Dùng cân bằng $2\text{NO}_2\text{ (nâu đỏ)} \rightleftharpoons \text{N}_2\text{O}_4\text{ (không màu)}$ ($\Delta_r H < 0$) hoặc Haber-Bosch kèm 4 nút tác động (Tăng $T$, Tăng $P$, Thêm chất đầu, Thêm xúc tác) hiển thị ngay chiều dịch chuyển, biến thiên nồng độ từng chất và việc $K_C$ đổi hay giữ nguyên.
3. **Thang màu pH thực tế kèm 3 chất chỉ thị chuẩn (Quỳ tím, Phenolphthalein, Giấy pH vạn năng):** Gắn các mốc đời sống (dịch vị dạ dày $1{,}5$; chanh $2{,}2$; giấm $3$; nước mưa sạch $5{,}6$; máu người $7{,}35$ đến $7{,}45$; nước biển $8{,}1$; nước xà phòng $10$; nước Javel $12$).
4. **Quy trình chuẩn độ 5 bước kèm checklist chống sai số:** Nêu rõ bước tráng pipette, tráng burette, xả bọt khí ở đầu khóa burette, đọc đáy mặt cong meniscus và quy tắc loại bỏ giá trị lệch ngoại lai trong 3 lần đo.

### Các khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:**
  - `ComarkMarkdownRenderer`: Bảng GFM cho bảng ICE, bảng số liệu 3 lần chuẩn độ, bảng chất điện li mạnh/yếu, callout cảnh báo bẫy xúc tác và pha loãng.
  - `StemMarkdownRenderer.tsx`: Đã có sẵn ký hiệu `\rightleftharpoons`, `\lg` / `\log`, phân số `\frac`, số mũ và chỉ số.
  - `InteractiveLabBlock`: `BalanceScaleManipulative` minh họa cân bằng $v_t = v_n$; `LogicTileSorterManipulative` phân loại chất điện li mạnh / yếu / không điện li hoặc phân loại muối $\text{pH} < 7$, $\text{pH} = 7$, $\text{pH} > 7$.
- **Cần xây mới hoặc nâng cấp (so với baseline hiện tại):**

| Ưu tiên | Khối / Năng lực thiếu | Hạn chế của baseline hiện tại | Đề xuất mở rộng cụ thể |
| --- | --- | --- | --- |
| **P0** | Đồ thị cân bằng và xung nhiễu Le Chatelier (`chem-equilibrium-chart`) | `math-2d` không vẽ được bước nhảy đột ngột khi bơm thêm nồng độ tại $t_1$ rồi cong dần về cân bằng mới ở $t_2$ | Tạo fence `chem-equilibrium-chart` vẽ đường nồng độ/tốc độ có mốc nhiễu (`disturbanceAt`, `label`) |
| **P0** | Đường cong chuẩn độ pH (`chem-titration-curve`) và preset `titration` của `chem-apparatus` | Chưa vẽ được đường cong chuẩn độ $\text{pH}$ theo $V_{\text{NaOH}}$ có bước nhảy quanh điểm tương đương và dải màu chỉ thị | Tạo fence `chem-titration-curve` hiển thị điểm tương đương $(V_{\text{tđ}}, \text{pH}_{\text{tđ}})$ và dải màu chỉ thị overlay |
| **P0** | Bảng ICE có cấu trúc (`::ice-table` MDC hoặc fence `chem-ice-table`) | Bảng GFM thường không hỗ trợ ẩn/hiện từng dòng (Ban đầu, Phản ứng, Cân bằng) để học sinh tự điền | Bổ sung MDC component `::ice-table` (tránh dùng thuộc tính `:prop` vì sanitizer xóa thuộc tính bắt đầu bằng dấu hai chấm) |
| **P1** | Thanh phổ pH trực quan (`chem-ph-scale`) | Chưa có thành phần hiển thị dải màu pH 0 đến 14 gắn chốt thực tế và khoảng đổi màu chỉ thị | Tạo fence `chem-ph-scale` hiển thị thang màu và điểm đánh dấu dung dịch |
| **P2** | Lab chuẩn độ ảo (`TitrationLabManipulative`) | Chưa mô phỏng mở khóa burette nhỏ từng giọt làm đổi màu chỉ thị và tự ghi bảng 3 lần đo | Bổ sung lab chuẩn độ tương tác vào `InteractiveLabBlock` |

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

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Tỷ trọng dự kiến | Dạng câu hỏi đặc trưng |
| --- | --- | --- |
| **THPT Quốc gia (từ 2025)** | 2 câu Phần I + thường có 1 câu Phần II Đúng/Sai về thực hành chuẩn độ, thủy phân muối hoặc Le Chatelier + 1 câu Phần III (0,25 điểm/câu) tính $K_C$ hoặc kết quả chuẩn độ | Chuẩn độ $\text{NaOH}$ bằng $\text{HCl}$ (bảng 3 lần đo), giải thích điều kiện tổng hợp $\text{NH}_3 / \text{H}_2\text{SO}_4$, cặp acid-base Brønsted-Lowry, tính pH dung dịch thực tế |
| **ĐGNL ĐHQG Hà Nội (HSA)** | 2 câu | Đọc đồ thị nồng độ theo thời gian có điểm nhiễu đột ngột để đoán tác nhân vừa tác động; bài toán pha loãng/trộn dung dịch tính pH |
| **ĐGNL ĐHQG TP.HCM (V-ACT)** | 1 đến 2 câu | Đọc đoạn thông tin về hệ đệm máu ($\text{H}_2\text{CO}_3 / \text{HCO}_3^-$), acid hóa đại dương do hấp thụ $\text{CO}_2$, hoặc xử lý đất phèn bằng vôi |
| **ĐGTD ĐH Bách Khoa HN (TSA)** | 1 đến 2 câu | Đọc đường cong chuẩn độ acid yếu bằng base mạnh ($\text{CH}_3\text{COOH} + \text{NaOH}$), giải thích chọn chỉ thị phenolphthalein thay vì methyl da cam |

- **Khung sinh đề biến thể:**
  1. *Template bảng 3 lần chuẩn độ:* Tham số hóa mẫu ($\text{NaOH}$, $\text{CH}_3\text{COOH}$ trong giấm ăn, $\text{HCl}$ trong nước tẩy rửa), thể tích pipette ($10\text{ mL}$ hoặc $25\text{ mL}$), hệ số pha loãng ($1\times$ hoặc $10\times$) và 3 số đọc burette lệch nhau $\pm 0{,}05\text{ mL}$.
  2. *Template bảng ICE + Le Chatelier:* Chọn 1 trong 5 cân bằng ($2\text{SO}_2 + \text{O}_2$, $\text{N}_2 + 3\text{H}_2$, $\text{H}_2 + \text{I}_2$, $\text{CO} + \text{H}_2\text{O}$, $\text{PCl}_5 \rightleftharpoons \text{PCl}_3 + \text{Cl}_2$), tham số hóa $V$ bình ($1\text{ L}, 2\text{ L}, 5\text{ L}$), số mol đầu và $H\%$.
  3. *Template pH dung dịch muối và bảo toàn điện tích:* Dung dịch chứa 4 ion với 1 nồng độ ẩn $x$, yêu cầu tìm $x$, khối lượng muối khan và dự đoán môi trường $\text{pH}$.

### Điểm mù kỹ thuật cần lưu ý

1. **Cách đọc vạch chia burette ngược (0 mL ở trên cùng) và bọt khí ở đầu khóa burette:** Nếu quên xả bọt khí ở mũi khóa trước khi chuẩn độ, khi mở khóa bọt khí thoát ra làm thể tích đọc trên burette lớn hơn thể tích thực nhỏ xuống bình tam giác, kéo kết quả tính nồng độ mẫu bị cao hơn thực tế.
2. **Lệch nhịp liên môn với Toán 11 (Hàm logarit):** Hóa học 11 học $\text{pH} = -\lg[\text{H}^+]$ ngay Chương 1 (tháng 9), trong khi Toán 11 thường đến Học kỳ II mới dạy hàm số mũ và logarit. Cần chèn hộp cầu nối 2 phút hướng dẫn bấm `log` và đổi ngược $[\text{H}^+] = 10^{-\text{pH}}$ trên máy tính cầm tay ngay trước phần tính pH.
3. **Pha loãng dung dịch acid rất loãng ($10^{-8}\text{ M}$):** Pha loãng dung dịch $\text{HCl}$ bằng nước cất không bao giờ đẩy $\text{pH}$ vượt qua $7$ vì còn sự tự điện li của nước ($[\text{H}^+]_{\text{H}_2\text{O}} \approx 10^{-7}\text{ M}$).
4. **Ảnh hưởng của khí trơ ($\text{Ar}, \text{He}$) ở thể tích không đổi vs áp suất không đổi:** Bơm khí trơ vào bình kín giữ nguyên $V$ không làm đổi nồng độ riêng phần nên cân bằng không dịch chuyển; bơm khí trơ trong xi-lanh giữ $P$ ngoài không đổi làm tăng $V$ và giảm áp suất riêng phần các khí phản ứng nên cân bằng dịch sang chiều tăng số mol khí.
5. **Tích số phản ứng $Q_C$ so với $K_C$:** Khi đề cho sẵn nồng độ ban đầu của cả chất đầu lẫn sản phẩm, cần so sánh $Q_C$ với $K_C$ ($Q_C < K_C$ đi chiều thuận; $Q_C > K_C$ đi chiều nghịch) để biết dấu cộng/trừ đúng trong bảng ICE.
