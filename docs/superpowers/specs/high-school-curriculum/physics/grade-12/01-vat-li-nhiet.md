---
topicId: phys-12-ch1-thermal-physics
subject: physics
grade: 12
chapterNumber: 1
title: Vật lí nhiệt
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
  - phys-10-ch1-intro-measurement
  - phys-10-ch4-work-energy-power
  - phys-11-ch4-electric-current-circuits
unlocks:
  - phys-12-ch2-ideal-gas
  - phys-12-ch4-nuclear-physics
---

# Chương 1: Vật lí nhiệt

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này gần gũi hơn em nghĩ?

Nếu mới mở đầu Vật lí 12 mà thấy hàng loạt công thức có $U$, $A$, $Q$, $c$, $\lambda$, $L$ cùng quy ước dấu cộng trừ dễ gây rối, em cứ yên tâm vì cảm giác bỡ ngỡ lúc đầu là rất bình thường. Tin vui là Chương 1 không hề trừu tượng như em tưởng. Toàn bộ chương này thực ra chỉ kể lại những chuyện em đã nhìn thấy mỗi ngày trong căn bếp và cơ thể mình: đun ấm nước sôi, thả viên đá vào ly trà, hay mồ hôi bay hơi giúp người mát dịu lại.

Hãy giữ trong đầu đúng hai hình ảnh trực quan sau trước khi chạm vào bất kỳ công thức nào:

- **Nội năng $U$ giống như số dư tài khoản năng lượng của một vật.** Tài khoản đó gồm hai khoản tiền: tiền mặt là động năng chuyển động nhiệt của các phân tử (gắn chặt với nhiệt độ) và tiền gửi gắn với thế năng tương tác giữa chúng (quyết định thể rắn, lỏng hay khí). Khi bếp đun nước đang sôi ở $100^\circ\text{C}$, nhiệt độ đứng yên dù bếp vẫn cấp nhiệt liên tục vì toàn bộ năng lượng lúc này không làm phân tử chạy nhanh thêm, mà dùng để "gỡ tay" các phân tử thoát khỏi lực hút chất lỏng để bay sang thể khí.
- **Định luật I nhiệt động lực học $\Delta U = A + Q$ chỉ là bảng sao kê tài khoản.** Có hai cách làm số dư thay đổi: truyền nhiệt $Q$ (chuyển khoản nhiệt) và thực hiện công cơ học $A$ (giao dịch cơ học). Theo quy ước chuẩn của chương trình GDPT 2018 Việt Nam, đứng từ góc nhìn của chính vật đang xét, cứ **nhận vào** thì tài khoản tăng ($Q > 0$ nhận nhiệt, $A > 0$ nhận công nén), cứ **cho đi** thì tài khoản giảm ($Q < 0$ tỏa nhiệt, $A < 0$ giãn nở sinh công).

Trong đời sống, những con số của chương này hiện diện khắp nơi: nước có nhiệt hóa hơi riêng cực lớn ($L \approx 2{,}26 \cdot 10^6\text{ J/kg}$ ở $100^\circ\text{C}$, và khoảng $2{,}41 \cdot 10^6\text{ J/kg}$ ở $37^\circ\text{C}$) nên chỉ cần vài gam mồ hôi bay hơi đã kéo theo hàng chục kilôjun nhiệt giúp cơ thể hạ sốt nhanh; nước cũng có nhiệt dung riêng rất lớn ($c \approx 4180\text{ J/(kg}\cdot\text{K)}$) nên được dùng làm dung dịch tản nhiệt động cơ ô tô và giúp vùng ven biển có khí hậu ôn hòa hơn.

Một vài quy chuẩn đơn vị ngắn gọn em cần giữ bên mình suốt chương:
- Nhiệt độ tuyệt đối $T(\text{K}) = t(^\circ\text{C}) + 273{,}15$ (đề thi thường cho lấy tròn $+ 273$). Chú ý **độ chênh lệch nhiệt độ** ở hai thang luôn bằng nhau: $\Delta T(\text{K}) = \Delta t(^\circ\text{C})$. Thang Fahrenheit liên hệ theo $t(^\circ\text{F}) = 1{,}8\,t(^\circ\text{C}) + 32$.
- Nội năng $U$, nhiệt lượng $Q$, công $A$ tính theo jun ($\text{J}$); nhiệt dung riêng $c$ tính theo $\text{J/(kg}\cdot\text{K)}$; nhiệt nóng chảy riêng $\lambda$ và nhiệt hóa hơi riêng $L$ tính theo $\text{J/kg}$.
- Nhiệt lượng dây đốt công suất $\mathcal{P}$ cung cấp trong thời gian $\tau$ là $Q = \mathcal{P}\tau$ (nếu có hiệu suất $H$ thì phần có ích là $H\mathcal{P}\tau$).

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều đi theo cùng một trục nội dung cốt lõi, chỉ khác nhẹ ở cách chia bài và điểm nhấn thực hành:

- **Kết nối tri thức với cuộc sống (KNTT):** Triển khai 7 bài trong Chương I gồm Cấu trúc của chất và sự chuyển thể, Nội năng và định luật I nhiệt động lực học, Nhiệt độ và thang nhiệt độ (kèm nhiệt kế), Nhiệt dung riêng (kèm bài thực hành đo $c$ của nước), Nhiệt nóng chảy riêng (kèm bài thực hành đo $\lambda$ của nước đá), Nhiệt hóa hơi riêng (kèm bài thực hành đo $L$ của nước).
- **Chân trời sáng tạo (CTST):** Gồm 4 bài lớn trong Chương 1 (Sự chuyển thể, Thang nhiệt độ, Nội năng và định luật I nhiệt động lực học, Thực hành đo $c, \lambda, L$). Sách nhấn mạnh rõ cả 3 thang Celsius, Kelvin, Fahrenheit và đường cong đun nóng chuyển thể $(T - t)$.
- **Cánh diều (CD):** Trình bày Chủ đề 1 Vật lí nhiệt gồm 4 bài (Cấu trúc chất và chuyển thể, Định luật I nhiệt động lực học, Thang nhiệt độ, Các đại lượng đặc trưng $c, \lambda, L$), đưa thang nhiệt độ gắn với điểm ba của nước ($273{,}16\text{ K}$) và khai thác mạnh bảng số liệu thí nghiệm điện nhiệt lượng kế.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Đừng cố học thuộc lòng mẹo bấm máy cho từng bài rời rạc. Ở mỗi thẻ bên dưới, em hãy đọc phần giải thích gốc vấn đề để hiểu vì sao phép tính tự nhiên chảy như vậy, rồi tự nhẩm thử qua ba ví dụ tăng dần độ khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Cấu trúc chất, chuyển thể và thang nhiệt độ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

1. **Vì sao có chất rắn nóng chảy ở nhiệt độ cố định, có chất lại mềm dần?** Chất rắn kết tinh (như muối ăn, kim loại, nước đá) có các hạt xếp theo trật tự mạng tinh thể giống nhau ở mọi điểm, nên khi rung động đủ mạnh đến đúng một ngưỡng nhiệt độ xác định thì toàn bộ mạng lưới đồng loạt sụp đổ. Ngược lại, chất rắn vô định hình (thủy tinh, nhựa, sáp) có liên kết lỏng lẻo không đều chỗ chặt chỗ rời, nên khi đun nóng chúng mềm dần ra trong một khoảng nhiệt độ rộng chứ không có nhiệt độ nóng chảy cố định.
2. **Vì sao bay hơi và sôi khác nhau?** Ở mặt thoáng chất lỏng, luôn có một số phân tử chạy nhanh hơn mức trung bình đủ sức bứt ra ngoài ở mọi nhiệt độ (đó là bay hơi). Khi đun đến nhiệt độ sôi, áp suất hơi bão hòa bên trong lòng chất lỏng đủ thắng áp suất khí quyển bên ngoài, khiến các bọt khí hình thành ngay từ đáy bình nổi lên mặt thoáng và vỡ ra.
3. **Nguyên lí mọi thang nhiệt độ tuyến tính:** Mọi nhiệt kế chia đều (kể cả nhiệt kế bị lệch vạch) đều dựa trên một nguyên tắc duy nhất là **tỉ lệ đoạn thẳng**. Độ tăng số chỉ trên vạch chia luôn tỉ lệ thuận với độ tăng nhiệt độ thật, giống như hai cái thước đặt song song nhau vậy.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Nhiệt độ cơ thể người bình thường là $37^\circ\text{C}$. Hãy đổi nhiệt độ này sang thang Kelvin (lấy $T(\text{K}) = t(^\circ\text{C}) + 273$) và thang Fahrenheit. Nếu nhiệt độ một căn phòng tăng từ $20^\circ\text{C}$ lên $50^\circ\text{C}$ thì độ tăng nhiệt độ trên thang Kelvin và thang Fahrenheit lần lượt bằng bao nhiêu?

**Cùng nghĩ trước khi làm.** Giá trị nhiệt độ tại một điểm khác với độ chênh lệch nhiệt độ giữa hai điểm ở chỗ nào?

:::step-walkthrough
::step{number="1" title="Đổi giá trị tại một mốc nhiệt độ $37^\circ\text{C}$"}
- Sang thang Kelvin: $T = 37 + 273 = 310\text{ K}$.
- Sang thang Fahrenheit: $t(^\circ\text{F}) = 1{,}8 \cdot 37 + 32 = 98{,}6^\circ\text{F}$.
::
::step{number="2" title="Tính độ chênh lệch nhiệt độ"}
- Độ tăng theo thang Celsius là $\Delta t = 50 - 20 = 30^\circ\text{C}$.
- Vì mỗi độ chia Kelvin có kích thước đúng bằng $1^\circ\text{C}$, độ tăng theo thang Kelvin là $\Delta T = 30\text{ K}$ (tuyệt đối không cộng thêm $273$).
- Vì mỗi $1^\circ\text{C}$ ứng với $1{,}8^\circ\text{F}$, độ tăng theo thang Fahrenheit là $\Delta t_F = 1{,}8 \cdot 30 = 54^\circ\text{F}$ (không cộng thêm $32$).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một nhiệt kế thủy ngân bị sai lệch vạch chia: khi nhúng vào nước đá đang tan ở áp suất tiêu chuẩn nó chỉ $2^\circ\text{C}$, khi đặt trong hơi nước đang sôi ở áp suất tiêu chuẩn nó chỉ $98^\circ\text{C}$. Khi nhiệt kế này chỉ $50^\circ\text{C}$ thì nhiệt độ thật của vật là bao nhiêu $^\circ\text{C}$?

:::step-walkthrough
::step{number="1" title="Đặt hai thước nhiệt độ song song để thấy tỉ lệ"}
Trên thước chuẩn, khoảng từ nước đá đang tan đến nước đang sôi kéo dài từ $0^\circ\text{C}$ đến $100^\circ\text{C}$ (bề rộng $100 - 0 = 100$ đơn vị chuẩn).
Trên thước nhiệt kế lỗi, cũng chính khoảng nhiệt độ đó kéo dài từ vạch $2$ đến vạch $98$ (bề rộng $98 - 2 = 96$ vạch lỗi).
::
::step{number="2" title="Lập tỉ lệ đồng dạng tuyến tính"}
Từ mốc đá tan đến số chỉ hiện tại, độ dài tương ứng trên hai thước phải giữ nguyên tỉ lệ:
$$\frac{t_{\text{thật}} - 0}{100 - 0} = \frac{50 - 2}{98 - 2} = \frac{48}{96} = 0{,}5.$$
Suy ra ngay $t_{\text{thật}} = 0{,}5 \cdot 100 = 50^\circ\text{C}$. (Số $50$ nằm đúng chính giữa $2$ và $98$ nên ứng với đúng điểm chính giữa $50^\circ\text{C}$ của thang chuẩn).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Ở nhiệt độ nào thì thang Celsius và thang Fahrenheit chỉ cùng một con số?"}
Đặt $t(^\circ\text{C}) = t(^\circ\text{F}) = x$. Thay vào hệ thức chuyển đổi: $x = 1{,}8x + 32 \Rightarrow -0{,}8x = 32 \Rightarrow x = -40$. Vậy $-40^\circ\text{C}$ chính là $-40^\circ\text{F}$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT 2025).** Xét tính đúng sai của bốn phát biểu sau về cấu trúc chất và sự chuyển thể:

- a) Trong quá trình nước đá đang tan chảy ở $0^\circ\text{C}$, động năng chuyển động nhiệt trung bình của các phân tử nước tăng lên liên tục.
- b) Quá trình bay hơi chỉ xảy ra trên mặt thoáng chất lỏng và diễn ra ở mọi nhiệt độ, còn sự sôi xảy ra cả trong lòng và trên mặt thoáng ở nhiệt độ xác định phụ thuộc áp suất ngoài.
- c) Sáp nến và thủy tinh là chất rắn kết tinh vì ở nhiệt độ phòng chúng có hình dạng xác định.
- d) Khi tăng áp suất khí quyển trên mặt thoáng chất lỏng thì nhiệt độ sôi của chất lỏng tăng lên.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra theo bản chất vi mô"}
- Ý a) Sai. Ở $0^\circ\text{C}$, nước đá đang tan giữ nguyên nhiệt độ $0^\circ\text{C}$ nên động năng trung bình của phân tử không đổi; nhiệt lượng nhận được dùng để phá vỡ mạng tinh thể, tức là làm tăng thế năng tương tác phân tử.
- Ý b) Đúng. Đây là sự khác biệt cơ bản giữa bay hơi và sôi.
- Ý c) Sai. Sáp nến và thủy tinh là chất rắn vô định hình, không có cấu trúc mạng tinh thể và không có nhiệt độ nóng chảy xác định (chúng mềm dần khi đun nóng).
- Ý d) Đúng. Áp suất bên ngoài ép xuống mặt thoáng mạnh hơn đòi hỏi bọt khí trong lòng chất lỏng phải có áp suất hơi bão hòa cao hơn mới thắng nổi để sôi, do đó nhiệt độ sôi tăng (nguyên lí nồi áp suất).
::
::method-tab{title="Góc nhìn 2: Kiểm chứng qua hiện tượng thực tế"}
- Ở ý a), nếu cắm nhiệt kế vào cốc nước đá đang tan có khuấy đều, kim nhiệt kế đứng im ở $0^\circ\text{C}$, chứng tỏ phần nội năng liên quan tới nhiệt độ (động năng) không tăng.
- Ở ý c), hơ nóng thanh thủy tinh trên đèn cồn thấy nó uốn cong mềm dần chứ không chảy thành vũng ở một nhiệt độ sắc nét như cục nước đá hay dây thiếc hàn.
- Ở ý d), trên đỉnh núi cao áp suất khí quyển thấp nên nước sôi dưới $100^\circ\text{C}$, còn trong nồi áp suất kín thì nước sôi trên $100^\circ\text{C}$ giúp hầm xương nhanh nhừ hơn.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Nội năng và Định luật I nhiệt động lực học" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Công thức $\Delta U = A + Q$ phát biểu rằng mọi sự thay đổi nội năng của một vật đều đến từ hai nguồn: công cơ học $A$ và nhiệt lượng $Q$. Điều quan trọng nhất là đứng đúng vị trí của **vật đang xét** để gắn dấu:
- Khi nén khí hoặc cọ xát làm nóng vật, ngoại lực thực hiện công lên vật khiến vật nhận thêm năng lượng, nên $A > 0$. Khi khí giãn nở đẩy pít-tông dịch chuyển ra ngoài (chống lại áp suất ngoài $p$), khí tự bỏ năng lượng ra đẩy môi trường, nên $A < 0$ với $|A| = p\Delta V$.
- Trong bài toán cơ học va chạm (như viên đạn cắm vào tường, búa đập phôi thép, thác nước rơi xuống hồ), phần cơ năng bị hao hụt $\Delta W$ không biến mất mà chuyển hóa thành nội năng, làm vật nóng lên theo $Q_{\text{tăng}} = mc\Delta t$ (và có thể nóng chảy nếu đủ lớn).
- Trong động cơ nhiệt, chất công tác nhận nhiệt $Q_1$ từ nguồn nóng, nhả nhiệt $|Q_2|$ ra nguồn lạnh và sinh công $|A| = Q_1 - |Q_2|$. Hiệu suất thực tế luôn là $H = \frac{|A|}{Q_1} = 1 - \frac{|Q_2|}{Q_1}$ và không bao giờ vượt quá giới hạn Carnot $H_{\max} = 1 - \frac{T_2}{T_1}$ (với $T_1, T_2$ tính bằng Kelvin).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một khối khí đựng trong xi-lanh nhận được nhiệt lượng $Q = 120\text{ J}$ từ đèn cồn, đồng thời khí giãn nở đẩy pít-tông dịch chuyển và thực hiện một công có độ lớn $45\text{ J}$. Tính độ biến thiên nội năng của khối khí.

**Cùng nghĩ trước khi làm.** Khí đang nhận nhiệt hay tỏa nhiệt? Khí giãn nở đẩy pít-tông ra ngoài là đang nhận công hay mất năng lượng để đẩy môi trường?

:::step-walkthrough
::step{number="1" title="Xác định dấu của $Q$ và $A$"}
- Khí **nhận** nhiệt lượng $120\text{ J}$ nên $Q = +120\text{ J}$.
- Khí **giãn nở thực hiện công** $45\text{ J}$ lên pít-tông (mất bớt năng lượng cho bên ngoài) nên $A = -45\text{ J}$.
::
::step{number="2" title="Tính $\Delta U$ theo định luật I"}
$$\Delta U = A + Q = -45 + 120 = +75\text{ J}.$$
Nội năng của khối khí tăng thêm $75\text{ J}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một viên đạn bằng chì khối lượng $m = 20\text{ g}$ đang bay ngang với tốc độ $v = 300\text{ m/s}$ thì găm sâu vào một bức tường gỗ dày và dừng lại. Biết rằng $60\%$ động năng ban đầu của viên đạn chuyển hóa thành nội năng làm nóng viên đạn, và nhiệt dung riêng của chì là $c = 130\text{ J/(kg}\cdot\text{K)}$. Tính độ tăng nhiệt độ của viên đạn ngay sau va chạm (làm tròn đến một chữ số thập phân).

:::step-walkthrough
::step{number="1" title="Tính động năng chuyển hóa thành nội năng"}
Đổi $m = 20\text{ g} = 0{,}02\text{ kg}$.
Động năng ban đầu của viên đạn:
$$W_{\text{đ}} = \frac{1}{2} m v^2 = \frac{1}{2} \cdot 0{,}02 \cdot 300^2 = 900\text{ J}.$$
Phần năng lượng chuyển thành nội năng của đạn là $\Delta U = 0{,}6 \cdot 900 = 540\text{ J}$.
::
::step{number="2" title="Tính độ tăng nhiệt độ"}
Ta có $\Delta U = m c \Delta t \Rightarrow \Delta t = \frac{\Delta U}{m c} = \frac{540}{0{,}02 \cdot 130} \approx 207{,}7^\circ\text{C}$.
(Chú ý rằng nếu rút gọn $m$ ngay từ biểu thức $\Delta t = \frac{0{,}6 \cdot \frac{1}{2} v^2}{c}$, kết quả không hề phụ thuộc vào khối lượng viên đạn).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu nhiệt độ ban đầu của đạn là $27^\circ\text{C}$, đạn có bị nóng chảy không?"}
Nhiệt độ nóng chảy của chì là khoảng $327^\circ\text{C}$. Sau va chạm, nhiệt độ viên đạn đạt $27 + 207{,}7 = 234{,}7^\circ\text{C} < 327^\circ\text{C}$, nên viên đạn chưa bị nóng chảy. Nếu vận tốc lớn hơn làm $\Delta U$ vượt quá phần nhiệt lượng để đưa đạn lên $327^\circ\text{C}$, phần năng lượng dư mới dùng để làm nóng chảy một phần chì theo $m_{\text{chảy}}\lambda$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một máy nhiệt lí tưởng hoạt động giữa hai nguồn nhiệt có nhiệt độ $327^\circ\text{C}$ và $27^\circ\text{C}$. Trong mỗi chu trình, tác nhân nhận nhiệt lượng $Q_1 = 2400\text{ J}$ từ nguồn nóng. Biết hiệu suất thực tế của động cơ bằng $75\%$ hiệu suất cực đại Carnot giữa hai nhiệt độ đó. Tính công cơ học mà động cơ sinh ra và nhiệt lượng tỏa ra cho nguồn lạnh trong mỗi chu trình.

:::method-compare
::method-tab{title="Góc nhìn 1: Đi từ giới hạn Carnot sang dòng năng lượng"}
Trước hết đổi hai mốc nhiệt độ sang thang Kelvin:
$$T_1 = 327 + 273 = 600\text{ K}, \qquad T_2 = 27 + 273 = 300\text{ K}.$$
Hiệu suất cực đại của động cơ Carnot giữa hai nguồn là:
$$H_{\max} = 1 - \frac{T_2}{T_1} = 1 - \frac{300}{600} = 0{,}5 = 50\%.$$
Hiệu suất thực tế của động cơ: $H = 0{,}75 \cdot 50\% = 37{,}5\%$.
Công sinh ra trong mỗi chu trình: $|A| = H \cdot Q_1 = 0{,}375 \cdot 2400 = 900\text{ J}$.
Nhiệt lượng tỏa ra nguồn lạnh: $|Q_2| = Q_1 - |A| = 2400 - 900 = 1500\text{ J}$.
::
::method-tab{title="Góc nhìn 2: Kiểm tra cân bằng chu trình theo Định luật I"}
Vì động cơ chạy theo một chu trình khép kín nên sau mỗi vòng, trạng thái của tác nhân quay về đúng điểm xuất phát, dẫn tới $\Delta U_{\text{chu trình}} = 0$.
Theo Định luật I: $0 = A_{\text{tổng}} + Q_{\text{tổng}} \Rightarrow 0 = (-|A|) + (Q_1 - |Q_2|)$.
Điều này khẳng định luôn có $|A| + |Q_2| = Q_1 = 2400\text{ J}$. Tỉ số $|Q_2|/Q_1 = 1 - H = 0{,}625$, khớp hoàn toàn với $|Q_2| = 0{,}625 \cdot 2400 = 1500\text{ J}$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Nhiệt dung riêng, chuyển thể và cân bằng nhiệt" badge="3 ví dụ"}

### Hiểu gốc vấn đề

1. **Đọc đồ thị đun nóng $(T - t)$ hay $(T - Q)$:** Khi cấp nhiệt với công suất đều $\mathcal{P}$, lượng nhiệt cấp thêm tỉ lệ thuận với thời gian ($Q = \mathcal{P}\tau$). Trên đoạn đồ thị đi lên xiên góc, nhiệt lượng dùng để tăng nhiệt độ ($Q = mc\Delta T$), nên vật nào có nhiệt dung $mc$ lớn hơn sẽ tăng nhiệt độ chậm hơn (đường nằm thoải hơn). Trên đoạn nằm ngang, nhiệt độ đứng yên để chuyển pha ($Q = m\lambda$ hoặc $Q = mL$), nên đoạn hóa hơi của nước dài gấp gần $7$ lần đoạn nóng chảy vì $L \approx 2{,}26 \cdot 10^6\text{ J/kg}$ lớn hơn $\lambda \approx 3{,}34 \cdot 10^5\text{ J/kg}$ gần $7$ lần.
2. **Vì sao không nên đặt ngay ẩn $t_{\text{cb}}$ trong bài trộn có chuyển thể?** Khi thả nước đá vào nước nóng, ta chưa biết đá có tan hết hay không. Nếu vội giả sử đá tan hết và đặt ẩn $t$, phương trình có thể cho ra nghiệm vô lí như $t = -12^\circ\text{C}$. Cách chắc chắn không bao giờ sai là **kiểm tra các mốc năng lượng tại $0^\circ\text{C}$ trước**: xem nhiệt lượng nước nóng tỏa ra khi hạ về $0^\circ\text{C}$ nằm ở khoảng nào so với nhiệt lượng làm ấm đá lên $0^\circ\text{C}$ và làm tan hết đá.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Tính nhiệt lượng cần thiết để đun $2\text{ kg}$ nước đá ở $-10^\circ\text{C}$ nóng chảy hoàn toàn và tăng nhiệt độ lên thành nước lỏng ở $25^\circ\text{C}$. Cho nhiệt dung riêng của nước đá $c_1 = 2100\text{ J/(kg}\cdot\text{K)}$, nhiệt dung riêng của nước $c_2 = 4200\text{ J/(kg}\cdot\text{K)}$, nhiệt nóng chảy riêng của nước đá $\lambda = 3{,}34 \cdot 10^5\text{ J/kg}$.

:::step-walkthrough
::step{number="1" title="Chia quá trình thành 3 chặng nối tiếp"}
- Chặng 1 (làm ấm đá từ $-10^\circ\text{C}$ lên $0^\circ\text{C}$):
  $$Q_1 = m c_1 (0 - (-10)) = 2 \cdot 2100 \cdot 10 = 42\,000\text{ J}.$$
- Chặng 2 (làm tan hoàn toàn $2\text{ kg}$ đá ở $0^\circ\text{C}$):
  $$Q_2 = m \lambda = 2 \cdot 3{,}34 \cdot 10^5 = 668\,000\text{ J}.$$
- Chặng 3 (đun $2\text{ kg}$ nước từ $0^\circ\text{C}$ lên $25^\circ\text{C}$):
  $$Q_3 = m c_2 (25 - 0) = 2 \cdot 4200 \cdot 25 = 210\,000\text{ J}.$$
::
::step{number="2" title="Cộng tổng nhiệt lượng"}
$$Q_{\text{tổng}} = 42\,000 + 668\,000 + 210\,000 = 920\,000\text{ J} = 920\text{ kJ}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Dùng một bếp điện có công suất $\mathcal{P} = 1000\text{ W}$ và hiệu suất truyền nhiệt $H = 80\%$ để đun nóng $m = 0{,}5\text{ kg}$ một chất rắn kết tinh từ $20^\circ\text{C}$. Nhiệt độ của chất đạt tới nhiệt độ nóng chảy $80^\circ\text{C}$ sau thời gian $t_1 = 90\text{ s}$, và nóng chảy hoàn toàn ở $80^\circ\text{C}$ sau thêm $t_2 = 125\text{ s}$ nữa. Tính nhiệt dung riêng $c_{\text{rắn}}$ và nhiệt nóng chảy riêng $\lambda$ của chất này.

:::step-walkthrough
::step{number="1" title="Tính công suất nhiệt có ích truyền vào chất rắn"}
$$\mathcal{P}_{\text{ích}} = H \cdot \mathcal{P} = 0{,}8 \cdot 1000 = 800\text{ W}.$$
::
::step{number="2" title="Xử lí đoạn tăng nhiệt độ để tìm $c_{\text{rắn}}$"}
Nhiệt lượng nhận được trong $90\text{ s}$ là $Q_1 = \mathcal{P}_{\text{ích}} \cdot t_1 = 800 \cdot 90 = 72\,000\text{ J}$.
Từ $Q_1 = m c_{\text{rắn}} \Delta T$:
$$c_{\text{rắn}} = \frac{72\,000}{0{,}5 \cdot (80 - 20)} = 2400\text{ J/(kg}\cdot\text{K)}.$$
::
::step{number="3" title="Xử lí đoạn nằm ngang nóng chảy để tìm $\lambda$"}
Nhiệt lượng nhận được trong $125\text{ s}$ tiếp theo là $Q_2 = \mathcal{P}_{\text{ích}} \cdot t_2 = 800 \cdot 125 = 100\,000\text{ J}$.
Từ $Q_2 = m \lambda$:
$$\lambda = \frac{100\,000}{0{,}5} = 2 \cdot 10^5\text{ J/kg}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề cho thêm công suất tỏa nhiệt ra môi trường $\mathcal{P}_{\text{hp}}$ không đổi"}
Thay vì nhân hiệu suất $H$, ta lấy công suất thực sự đi vào vật là $\mathcal{P}_{\text{ích}} = \mathcal{P} - \mathcal{P}_{\text{hp}}$. Mọi bước tính $c$ và $\lambda$ phía sau giữ nguyên hoàn toàn.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Người ta thả một cục nước đá có khối lượng $m_1 = 0{,}4\text{ kg}$ ở nhiệt độ $t_1 = -10^\circ\text{C}$ vào một bình nhiệt lượng kế cách nhiệt chứa $m_2 = 0{,}6\text{ kg}$ nước ở nhiệt độ $t_2 = 30^\circ\text{C}$. Bỏ qua trao đổi nhiệt với bình và môi trường. Biết $c_1 = 2100\text{ J/(kg}\cdot\text{K)}$, $c_2 = 4200\text{ J/(kg}\cdot\text{K)}$, $\lambda = 3{,}34 \cdot 10^5\text{ J/kg}$. Xác định nhiệt độ cân bằng và khối lượng nước đá còn lại (nếu có).

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra các mốc năng lượng tại $0^\circ\text{C}$"}
Ta tính ba mốc nhiệt lượng tại $0^\circ\text{C}$ trước khi viết phương trình:
- Nhiệt tối đa nước $30^\circ\text{C}$ có thể tỏa ra khi hạ về $0^\circ\text{C}$:
  $$Q_{\text{tỏa max}} = 0{,}6 \cdot 4200 \cdot (30 - 0) = 75\,600\text{ J}.$$
- Nhiệt nước đá cần để ấm từ $-10^\circ\text{C}$ lên $0^\circ\text{C}$:
  $$Q_a = 0{,}4 \cdot 2100 \cdot 10 = 8\,400\text{ J}.$$
- Nhiệt cần để toàn bộ $0{,}4\text{ kg}$ đá tan hết ở $0^\circ\text{C}$:
  $$Q_b = 0{,}4 \cdot 3{,}34 \cdot 10^5 = 133\,600\text{ J}.$$
Vì $8\,400 < 75\,600 < 8\,400 + 133\,600 = 142\,000\text{ J}$, nước đủ sức làm ấm đá lên $0^\circ\text{C}$ nhưng không đủ làm tan hết đá. Vậy nhiệt độ cân bằng là $t_{\text{cb}} = 0^\circ\text{C}$.
Nhiệt lượng dư dùng để làm tan đá: $Q_{\text{tan}} = 75\,600 - 8\,400 = 67\,200\text{ J}$.
Khối lượng đá đã tan: $m_{\text{tan}} = \frac{67\,200}{3{,}34 \cdot 10^5} \approx 0{,}201\text{ kg}$.
Khối lượng đá còn lại: $m_{\text{còn}} = 0{,}4 - 0{,}201 = 0{,}199\text{ kg}$ (khoảng $199\text{ g}$).
::
::method-tab{title="Góc nhìn 2: Quy đổi năng lượng toàn hệ về mốc chuẩn nước lỏng $0^\circ\text{C}$"}
Chọn mốc năng lượng $E = 0$ là khi toàn bộ hệ ở thể lỏng tại $0^\circ\text{C}$:
- Cục đá $0{,}4\text{ kg}$ ở $-10^\circ\text{C}$ đang "nợ" nhiệt so với nước lỏng $0^\circ\text{C}$ là:
  $$E_1 = -(Q_a + Q_b) = -(8\,400 + 133\,600) = -142\,000\text{ J}.$$
- Lượng nước $0{,}6\text{ kg}$ ở $30^\circ\text{C}$ đang "dư" nhiệt so với nước lỏng $0^\circ\text{C}$ là:
  $$E_2 = +75\,600\text{ J}.$$
Cộng đại số năng lượng toàn hệ: $E_{\text{tổng}} = E_1 + E_2 = -66\,400\text{ J}$.
Do toàn bộ hệ nặng $1{,}0\text{ kg}$ ở dạng đá $0^\circ\text{C}$ có mức năng lượng $-1 \cdot 334\,000 = -334\,000\text{ J}$, con số $-66\,400\text{ J}$ nằm giữa trạng thái đá hoàn toàn và lỏng hoàn toàn ở $0^\circ\text{C}$. Vậy $t_{\text{cb}} = 0^\circ\text{C}$ và lượng đá chưa tan đúng bằng:
$$m_{\text{còn}} = \frac{|E_{\text{tổng}}|}{\lambda} = \frac{66\,400}{3{,}34 \cdot 10^5} \approx 0{,}199\text{ kg}.$$
Cách này cực mạnh khi hệ trộn có 3 hoặc 4 chất cùng lúc.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Thí nghiệm đo c, lambda, L bằng nhiệt lượng kế" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Cả ba bài thực hành trọng tâm của Vật lí 12 đều có chung một khung xương: dùng dây đốt điện có công suất $\mathcal{P}$ (đo bằng oát kế) truyền nhiệt lượng $Q = \mathcal{P}\Delta t$ cho mẫu nước hoặc nước đá, rồi đo độ tăng nhiệt độ $\Delta T$ hoặc khối lượng chất đã chuyển thể $\Delta m$. Để không bị lừa trong câu hỏi Đúng/Sai về sai số, em chỉ cần nhìn thẳng vào biểu thức tính:
- Nếu tính $c_{\text{đo}} = \frac{\mathcal{P}\Delta t}{m\Delta T}$ mà bỏ qua nhiệt lượng thất thoát ra vỏ bình và không khí, tử số $\mathcal{P}\Delta t$ đã tính gộp cả phần nhiệt bị mất trong khi $\Delta T$ thực tế của nước nhỏ hơn, nên $c_{\text{đo}}$ sẽ **lớn hơn** $c_{\text{thật}}$.
- Nếu tính $\lambda_{\text{đo}} = \frac{\mathcal{P}\Delta t}{m_{\text{tan}}}$ mà quên trừ lượng nước đá tự tan do nhiệt độ phòng (lớn hơn $0^\circ\text{C}$), mẫu số $m_{\text{tan}}$ bị phình to hơn thực tế phần do dây đốt làm tan, nên $\lambda_{\text{đo}}$ sẽ **nhỏ hơn** $\lambda_{\text{thật}}$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong thí nghiệm đo nhiệt dung riêng của nước, người ta đổ $m = 0{,}2\text{ kg}$ nước vào bình nhiệt lượng kế, bật dây đốt có công suất trung bình đọc trên oát kế là $\mathcal{P} = 15\text{ W}$. Sau thời gian $\tau = 180\text{ s}$, nhiệt độ nước tăng đều từ $25{,}0^\circ\text{C}$ lên $28{,}1^\circ\text{C}$. Bỏ qua nhiệt dung của bình và hao phí ra môi trường, tính nhiệt dung riêng của nước đo được trong thí nghiệm.

:::step-walkthrough
::step{number="1" title="Tính nhiệt lượng dây đốt cung cấp"}
$$Q = \mathcal{P}\tau = 15 \cdot 180 = 2700\text{ J}.$$
::
::step{number="2" title="Tính $c$ và đối chiếu cảm giác số"}
Độ tăng nhiệt độ $\Delta T = 28{,}1 - 25{,}0 = 3{,}1\text{ K}$.
$$c = \frac{Q}{m\Delta T} = \frac{2700}{0{,}2 \cdot 3{,}1} \approx 4355\text{ J/(kg}\cdot\text{K)}.$$
Con số $4355$ lớn hơn một chút so với giá trị chuẩn $4180\text{ J/(kg}\cdot\text{K)}$ là rất hợp lí vì thực tế có một phần nhiệt làm nóng bình và khuấy.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Để đo nhiệt hóa hơi riêng $L$ của nước, một nhóm học sinh đặt ấm điện công suất $\mathcal{P} = 1500\text{ W}$ chứa nước lên cân điện tử. Khi nước bắt đầu sôi mạnh ở $100^\circ\text{C}$ (mở nắp ấm), nhóm ghi nhận ở thời điểm $t_1 = 60\text{ s}$ cân chỉ $1{,}428\text{ kg}$ và ở thời điểm $t_2 = 180\text{ s}$ cân chỉ $1{,}350\text{ kg}$.
1) Tính nhiệt hóa hơi riêng của nước đo được từ số liệu trên.
2) Tại sao trong thí nghiệm cần giữ mở nắp ấm và tại sao số đo thường lệch lớn hơn $2{,}26 \cdot 10^6\text{ J/kg}$?

:::step-walkthrough
::step{number="1" title="Tính lượng nước hóa hơi và nhiệt lượng cấp vào"}
Trong khoảng thời gian $\Delta t = 180 - 60 = 120\text{ s}$:
- Khối lượng nước đã bay hơi thoát ra ngoài: $\Delta m = 1{,}428 - 1{,}350 = 0{,}078\text{ kg}$.
- Điện năng tiêu thụ: $Q = \mathcal{P}\Delta t = 1500 \cdot 120 = 180\,000\text{ J}$.
::
::step{number="2" title="Tính $L$ và phân tích thao tác thực nghiệm"}
$$L = \frac{Q}{\Delta m} = \frac{180\,000}{0{,}078} \approx 2{,}31 \cdot 10^6\text{ J/kg}.$$
- Cần mở nắp ấm để hơi nước thoát tự do ra ngoài, làm số chỉ cân giảm đúng bằng lượng hơi nước đã hóa hơi (và giữ áp suất mặt thoáng bằng áp suất khí quyển).
- Giá trị $2{,}31 \cdot 10^6$ lớn hơn giá trị chuẩn $2{,}26 \cdot 10^6\text{ J/kg}$ vì một phần nhiệt từ ấm điện bị thất thoát ra môi trường không khí chứ không đi hết vào việc hóa hơi nước.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Điều gì xảy ra với $L_{\text{đo}}$ nếu khi nước sôi mạnh có vài giọt nước bắn văng ra ngoài đĩa cân?"}
Nếu nước lỏng chưa hóa hơi mà bị bắn ra khỏi ấm, số chỉ cân giảm $\Delta m$ sẽ **lớn hơn** lượng nước thực sự đã hóa hơi. Mẫu số $\Delta m$ bị tăng giả tạo nên $L_{\text{đo}} = \frac{\mathcal{P}\Delta t}{\Delta m}$ sẽ bị giảm xuống (nhỏ hơn khi không bị bắn nước).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai chuẩn đề THPT 2025).** Một nhóm học sinh đo nhiệt nóng chảy riêng $\lambda$ của nước đá bằng bộ thí nghiệm điện nhiệt lượng kế có phễu chứa đá vụn ở $0^\circ\text{C}$ đặt trên cốc hứng nước đặt trên cân điện tử:
- **Lần 1 (chưa bật nguồn điện):** Trong thời gian $t = 200\text{ s}$, lượng nước chảy xuống cốc do đá tự tan là $m_0 = 4{,}0\text{ g}$.
- **Lần 2 (bật nguồn điện công suất không đổi $\mathcal{P} = 24\text{ W}$):** Cũng trong thời gian $t = 200\text{ s}$, tổng lượng nước chảy xuống cốc là $m = 18{,}5\text{ g}$.

Xét bốn phát biểu sau:
- a) Phép đo lần 1 nhằm xác định tốc độ đá tự tan do nhận nhiệt từ không khí phòng.
- b) Nhiệt lượng do dây đốt cung cấp trong $200\text{ s}$ ở lần 2 là $4800\text{ J}$.
- c) Nếu lấy toàn bộ $m = 18{,}5\text{ g}$ để tính $\lambda = \frac{\mathcal{P}t}{m}$ thì kết quả nhận được là $\approx 2{,}59 \cdot 10^5\text{ J/kg}$, nhỏ hơn giá trị thực tế.
- d) Sau khi hiệu chỉnh lượng nước đá tự tan do môi trường, giá trị nhiệt nóng chảy riêng $\lambda$ tính được là $\approx 3{,}31 \cdot 10^5\text{ J/kg}$.

:::method-compare
::method-tab{title="Góc nhìn 1: Khử sai số hệ thống qua thí nghiệm đối chứng"}
- Ý a) Đúng. Vì nhiệt độ phòng lớn hơn $0^\circ\text{C}$, nước đá luôn tự hấp thụ nhiệt từ môi trường kể cả khi chưa bật điện.
- Ý b) Đúng. Điện năng dây đốt cấp: $Q = \mathcal{P}t = 24 \cdot 200 = 4800\text{ J}$.
- Ý c) Đúng. Nếu quên trừ $m_0$, ta tính ra $\frac{4800}{0{,}0185} \approx 2{,}59 \cdot 10^5\text{ J/kg}$, nhỏ hơn chuẩn $3{,}34 \cdot 10^5\text{ J/kg}$ vì mẫu số quá lớn.
- Ý d) Đúng. Lượng nước đá thực sự tan nhờ dây đốt là:
  $$m_{\text{điện}} = m - m_0 = 18{,}5 - 4{,}0 = 14{,}5\text{ g} = 0{,}0145\text{ kg}.$$
  Suy ra $\lambda = \frac{4800}{0{,}0145} \approx 3{,}31 \cdot 10^5\text{ J/kg}$ (cực kì sát với giá trị chuẩn $3{,}34 \cdot 10^5\text{ J/kg}$).
::
::method-tab{title="Góc nhìn 2: Phân tích đồ thị khối lượng $m(t)$ theo thời gian"}
Nếu vẽ đường khối lượng nước chảy ra cốc theo thời gian $t$:
- Khi tắt điện, đồ thị có hệ số góc $k_{\text{tắt}} = \frac{m_0}{t} = \frac{4{,}0}{200} = 0{,}02\text{ g/s}$.
- Khi bật điện, đồ thị dốc hơn hẳn với hệ số góc $k_{\text{bật}} = \frac{18{,}5}{200} = 0{,}0925\text{ g/s}$.
- Phần chênh lệch độ dốc $\Delta k = k_{\text{bật}} - k_{\text{tắt}} = 0{,}0725\text{ g/s} = 7{,}25 \cdot 10^{-5}\text{ kg/s}$ chính là tốc độ làm tan đá riêng của dây đốt, cho ngay $\lambda = \frac{\mathcal{P}}{\Delta k} = \frac{24}{7{,}25 \cdot 10^{-5}} \approx 3{,}31 \cdot 10^5\text{ J/kg}$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Rất nhiều bạn hiểu hết hiện tượng nhưng vẫn mất điểm đáng tiếc ở các câu trắc nghiệm và trả lời ngắn chỉ vì bốn thói quen nhỏ dưới đây. Trước khi khoanh đáp án hay điền phiếu, em hãy rà lại thật nhanh theo bốn mục này.

::trap-alert{title="Vướng 1: Nhầm dấu công A khi khí giãn nở hay bị nén"}
Nhiều tài liệu đại học quốc tế viết $\Delta U = Q - W$ (với $W$ là công khí sinh ra), nhưng toàn bộ SGK GDPT 2018 Việt Nam thống nhất viết $\Delta U = A + Q$ với quy ước: vật **nhận** thì dương ($A > 0, Q > 0$), vật **sinh công hoặc tỏa nhiệt** thì âm ($A < 0, Q < 0$). Khi khí nhận $100\text{ J}$ nhiệt lượng và giãn nở thực hiện công $40\text{ J}$, phải thay $A = -40\text{ J}$ để ra $\Delta U = -40 + 100 = +60\text{ J}$, chứ không phải $140\text{ J}$. Cách tự kiểm tra trong 2 giây: khí giãn ra là nó phải tự bỏ sức đẩy không khí bên ngoài lùi lại, nên năng lượng của nó phải bị trừ đi ($A < 0$).
::

::trap-alert{title="Vướng 2: Cộng nhầm 273 vào độ chênh lệch nhiệt độ"}
Khi nhiệt độ tăng từ $20^\circ\text{C}$ lên $50^\circ\text{C}$, độ tăng nhiệt độ là $\Delta T = 30\text{ K}$, tuyệt đối không phải $30 + 273 = 303\text{ K}$. Chỉ giá trị nhiệt độ tuyệt đối tại một thời điểm $T(\text{K})$ mới cộng $273$, còn hiệu nhiệt độ $\Delta T$ trong công thức $Q = mc\Delta T$ thì lấy ở thang Celsius hay Kelvin đều cho cùng một con số là $30$. Tương tự, với thang Fahrenheit, độ tăng $10^\circ\text{C}$ tương ứng tăng $1{,}8 \cdot 10 = 18^\circ\text{F}$ (không cộng thêm $32$).
::

::trap-alert{title="Vướng 3: Đặt phương trình cân bằng nhiệt khi đá chưa chắc tan hết"}
Nếu thấy đề trộn nước đá dưới $0^\circ\text{C}$ với nước ấm mà em vội viết ngay phương trình có $t_{\text{cb}}$, hãy dừng lại $5$ giây để kiểm tra nhiệt lượng tỏa tối đa khi nước ấm hạ xuống $0^\circ\text{C}$. Nếu giải ra nghiệm $t_{\text{cb}} < 0^\circ\text{C}$ trong khi đã cộng $m_{\text{đá}}\lambda$, nghiệm đó chắc chắn sai giả thiết vì đá còn chưa tan hết; lúc này phải sửa ngay thành $t_{\text{cb}} = 0^\circ\text{C}$ và tính lượng đá tan một phần. Ngoài ra, đừng quên đổi gam sang kilôgam và kiểm tra xem chất lỏng có phải nước hay là rượu, dầu ($m = \rho V$).
::

::trap-alert{title="Vướng 4: Nhầm chiều sai lệch của c, lambda, L đo được trong thí nghiệm"}
Đừng học thuộc vẹt "lớn hơn" hay "nhỏ hơn". Hãy viết thẳng công thức đo ra nháp rồi tự hỏi đại lượng nào bị nhiễu: trong thí nghiệm đo $c = \frac{\mathcal{P}\tau}{m\Delta T}$, nhiệt thất thoát làm $\Delta T$ bị hụt đi nên $c_{\text{đo}}$ bị **lớn hơn** $c_{\text{thật}}$; còn trong thí nghiệm đo $\lambda = \frac{\mathcal{P}\tau}{m_{\text{tan}}}$, nếu không trừ đá tự tan từ không khí phòng thì mẫu số $m_{\text{tan}}$ bị phình to làm $\lambda_{\text{đo}}$ bị **nhỏ hơn** $\lambda_{\text{thật}}$.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này dành cho đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng, ngân hàng câu hỏi và thành phần tương tác cho Chương 1 Vật lí 12:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:**
  - `ComarkMarkdownRenderer`: hỗ trợ bảng GFM (so sánh 3 thể rắn/lỏng/khí, 3 thang nhiệt độ, bảng hằng số $c, \lambda, L$), `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`.
  - `StemMarkdownRenderer`: hỗ trợ `\Delta U`, `\Delta T`, `\lambda`, `^\circ\text{C}`, phân số và hệ thức nhiệt lượng.
  - `LogicTileSorterManipulative`: dùng cho hoạt động phân loại tình huống nào có $A > 0, A < 0, Q > 0, Q < 0$ và phân loại quá trình làm tăng động năng phân tử so với thế năng phân tử.
- **Mẫu trình bày nội dung tối ưu cần đưa vào bài học:**
  1. Hộp quy ước dấu 4 mũi tên cho Định luật I nhiệt động lực học (hệ khí ở giữa với 2 mũi tên vào mang dấu `+` và 2 mũi tên ra mang dấu `-`).
  2. Đường cong chuyển thể chuẩn 5 đoạn của nước $(T - Q)$ từ $-20^\circ\text{C}$ lên hơi $120^\circ\text{C}$, ghi rõ tỉ lệ độ dài đoạn hóa hơi ($L \approx 2{,}26\text{ MJ/kg}$) dài gấp gần 7 lần đoạn nóng chảy ($\lambda \approx 0{,}334\text{ MJ/kg}$).
  3. Bộ 3 thẻ thí nghiệm thực hành trọng tâm THPT 2025 (Đo $c$ của nước, Đo $\lambda$ của nước đá, Đo $L$ của nước) gồm sơ đồ mạch, công thức xử lí từ đồ thị và phân tích 2 nguồn sai số hệ thống.
  4. Sơ đồ cây quyết định 3 nhánh cho bài cân bằng nhiệt có chuyển thể.
- **Khối mới đề xuất cần xây dựng hoặc nâng cấp:**
  - **Fence mới `physics-thermo-pv` chế độ đường cong chuyển thể $(T - t)$ hoặc $(T - Q)$ (P0):** `math-2d` chưa vẽ được đồ thị gãy khúc đa đoạn có dán nhãn pha, hiển thị độ dốc $\frac{\mathcal{P}}{mc}$ và tô màu vùng chuyển thể.
  - **Khối MDC mới `::experiment-lab-card` (P0):** Hiển thị trọn bộ thí nghiệm đo $c, \lambda, L$ kèm bảng số liệu thời gian, nhiệt độ, công suất oát kế, khối lượng cân điện tử và phân tích sai số.
  - **Interactive Lab mới `ExperimentDataLabManipulative` (P1):** Cho phép học sinh đọc bảng đo nhiệt lượng kế điện, vẽ đường thẳng $T(\tau)$ hoặc $m(\tau)$ và tự tính $c, \lambda, L$ kèm sai số.

````markdown
```physics-thermo-pv
{
  "mode": "phase_change_curve",
  "xAxis": { "label": "t (phút)", "domain": [0, 20] },
  "yAxis": { "label": "T (°C)", "domain": [-20, 120] },
  "segments": [
    { "from": [0, -20], "to": [2, 0], "phase": "Rắn (Đá)", "formula": "Q_1 = m c_đ \\Delta T" },
    { "from": [2, 0], "to": [6, 0], "phase": "Nóng chảy", "isFlat": true, "formula": "Q_2 = m \\lambda" },
    { "from": [6, 0], "to": [11, 100], "phase": "Lỏng (Nước)", "formula": "Q_3 = m c_n \\Delta T" },
    { "from": [11, 100], "to": [20, 100], "phase": "Sôi (Hóa hơi)", "isFlat": true, "formula": "Q_4 = m L" }
  ]
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 (18+4+6 câu, Phần III 0,25 đ) | Chiếm $20\%$ đến $25\%$ tổng điểm; xuất hiện dày ở Phần I, Phần II Đúng/Sai thực nghiệm đo $c, \lambda, L$ và Phần III Trả lời ngắn | NB đến VDC | Khí lí tưởng (công $A = -p\Delta V$ và chu trình nhiệt động) |
| ĐGNL HSA | Đồ thị chuyển thể $(T - t)$, tính hiệu suất đun nấu/năng lượng mặt trời, phân tích bảng số liệu nhiệt lượng kế | TH đến VD | Đọc xử lí số liệu thực nghiệm |
| ĐGNL V-ACT | Câu hỏi tình huống thực tế về cơ chế làm mát, thời tiết ven biển, rèn kim loại và định luật I | TH đến VD | Cụm câu hỏi Khoa học tự nhiên |
| ĐGTD TSA | Cân bằng nhiệt nhiều giai đoạn và đánh giá sai số hệ thống trong thí nghiệm | VD đến VDC | Tư duy mô hình hóa toán lí |

- **Ma trận sinh đề biến thể:**
  - **Nhóm A (NB, 4 câu):** Đặc điểm 3 thể rắn/lỏng/khí, phân biệt chất rắn kết tinh và vô định hình, đổi thang Celsius và Kelvin, quy ước dấu $\Delta U = A + Q$, định nghĩa $c, \lambda, L$.
  - **Nhóm B (TH, 5 câu):** Tính $\Delta U$ khi biết $A, Q$; tính nhiệt lượng đun nóng chảy hoàn toàn; nhiệt kế chia sai vạch; thời gian đun sôi của ấm điện hiệu suất $H$; đọc $c$ hoặc $\lambda$ từ đồ thị $(T - t)$ đơn giản.
  - **Nhóm C (VD, 4 câu Phần II Đúng/Sai chuẩn THPT 2025):** (1) Thí nghiệm đo $c$ bằng oát kế và nhiệt lượng kế (vai trò que khuấy, công thức $c$, tính $c$ từ bảng số liệu, sai số hao phí nhiệt); (2) Thí nghiệm đo $L$ trên cân điện tử (cân khối lượng giảm dần, tính $L$ từ $m(t)$, nhận xét sự sôi, sai số khi nước bắn ra ngoài); (3) Hệ thống làm mát động cơ hoặc điều hòa không khí áp dụng định luật I.
  - **Nhóm D (VDC, 3 câu Phần III Trả lời ngắn):** Trộn nước đá ở nhiệt độ âm với nước nóng tìm khối lượng đá còn lại; viên đạn chì đập tường tìm phần trăm khối lượng nóng chảy; đồ thị $(T - t)$ có công suất tỏa nhiệt ra môi trường không đổi.

### Điểm mù kỹ thuật cần lưu ý

1. **Tầm quan trọng cực lớn của 3 bài thực hành đo $c, \lambda, L$ trong cấu trúc đề thi THPT 2025:** Các câu Phần II Đúng/Sai bám rất sát từng chi tiết nhỏ từ vị trí đặt nhiệt kế, vai trò đũa khuấy, cách đọc oát kế đến cách khử sai số môi trường bằng thí nghiệm đối chứng khi tắt nguồn điện. Ahademy cần coi 3 thí nghiệm này là nội dung lõi.
2. **Sự khác nhau giữa $273$ và $273{,}15$ ở Phần III Trả lời ngắn:** Cần ghi rõ quy ước đề bài cho $T(\text{K}) = t(^\circ\text{C}) + 273$ hay $+ 273{,}15$, vì với một số bài nhiệt độ thấp hoặc tỉ số nhạy cảm, lệch $0{,}15$ có thể làm nhảy chữ số thập phân cuối khi điền ô phiếu.
3. **Nhiệt hóa hơi riêng $L$ phụ thuộc nhiệt độ hóa hơi và áp suất:** Nhiều học sinh mặc định $L$ của nước là hằng số tuyệt đối ở mọi nhiệt độ. Thực tế ở $100^\circ\text{C}$ thì $L \approx 2{,}26 \cdot 10^6\text{ J/kg}$, nhưng ở $37^\circ\text{C}$ khi bay hơi mồ hôi thì $L \approx 2{,}41 \cdot 10^6\text{ J/kg}$. Cần ghi chú rõ để học sinh không bối rối khi gặp số liệu khác nhau giữa các bài.
4. **Liên kết chặt sang Hóa học 10 và 12 (Enthalpy $\Delta H$, nhiệt đốt cháy nhiên liệu):** Nhiều bài thực tế Vật lí 12 cho bếp gas đốt $m$ gam methane hoặc propane có năng suất tỏa nhiệt $q$ ($\text{J/kg}$) để đun nước; nên gắn thẻ liên kết đơn vị $\text{kJ/mol}$ đổi sang $\text{J/kg}$.
5. **Làm tròn và giới hạn 4 kí tự ở Phần III Trả lời ngắn:** Vì giá trị $Q, \lambda, L$ rất lớn, đề thường yêu cầu ghi theo $\text{kJ}$, $\text{MJ/kg}$ hoặc dạng "$x \cdot 10^5\text{ J/kg}$, tìm $x$". Giao diện nhập đáp án cần nhấn đậm đơn vị yêu cầu ngay bên cạnh ô trả lời để tránh học sinh điền `334000` khi đề hỏi theo $\text{kJ/kg}$ (`334`).
