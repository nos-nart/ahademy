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

# Vật lí nhiệt

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản

Vật lí nhiệt kết nối thế giới vĩ mô (nhiệt độ, nhiệt lượng, công cơ học, chuyển thể) với thế giới vi mô (chuyển động nhiệt hỗn loạn và lực tương tác giữa các phân tử). Nội năng $U$ của một vật là tổng động năng chuyển động nhiệt của các phân tử (gắn chặt với nhiệt độ) và thế năng tương tác giữa chúng (gắn chặt với khoảng cách phân tử và thể rắn, lỏng, khí). Khi đun nóng nước đang sôi ở $100^\circ\text{C}$, nhiệt độ không tăng thêm dù bếp vẫn cung cấp nhiệt liên tục vì toàn bộ nhiệt lượng lúc đó dùng để thắng lực hút phân tử (làm tăng thế năng phân tử để phá vỡ liên kết chất lỏng chuyển sang thể khí), không làm tăng động năng phân tử.

Giải thích dễ hiểu cho định luật I nhiệt động lực học $\Delta U = A + Q$: hãy xem nội năng $U$ như số dư tài khoản của vật. Có hai cách thay đổi số dư là nhận/truyền nhiệt $Q$ (chuyển khoản nhiệt) và nhận/thực hiện công cơ học $A$ (giao dịch cơ học). Theo quy ước chuẩn của chương trình GDPT 2018 Việt Nam, cứ vật NHẬN vào ($Q > 0$ nhận nhiệt, $A > 0$ nhận công nén) thì tài khoản tăng; cứ vật CHO đi ($Q < 0$ tỏa nhiệt, $A < 0$ sinh công giãn nở) thì tài khoản giảm.

### Móc nối thực tế

Cơ chế đổ mồ hôi giúp cơ thể người hạ nhiệt cực nhanh nhờ nhiệt hóa hơi riêng rất lớn của nước ($L \approx 2,26 \cdot 10^6\text{ J/kg}$), chỉ cần bay hơi vài gam mồ hôi cũng lấy đi hàng chục kilôjun nhiệt từ da. Nước có nhiệt dung riêng rất lớn ($c \approx 4180\text{ J/(kg}\cdot\text{K)}$) nên được dùng làm dung dịch tản nhiệt động cơ ô tô, bộ làm mát nhà máy điện và điều hòa khí hậu vùng ven biển. Chu trình bay hơi và ngưng tụ của môi chất lạnh là nguyên lí vận hành của tủ lạnh và máy điều hòa không khí.

### Khác biệt giữa ba bộ sách giáo khoa GDPT 2018

- **Kết nối tri thức với cuộc sống (KNTT).** Triển khai 7 bài chi tiết trong Chương I: Cấu trúc của chất và sự chuyển thể, Nội năng và định luật I nhiệt động lực học, Nhiệt độ và thang nhiệt độ (kèm nhiệt kế), Nhiệt dung riêng (kèm bài thực hành đo $c$ của nước), Nhiệt nóng chảy riêng (kèm bài thực hành đo $\lambda$ của nước đá), Nhiệt hóa hơi riêng (kèm bài thực hành đo $L$ của nước).
- **Chân trời sáng tạo (CTST).** Gồm 4 bài lớn trong Chương 1 (Sự chuyển thể, Thang nhiệt độ, Nội năng và định luật I nhiệt động lực học, Thực hành đo nhiệt dung riêng, nhiệt nóng chảy riêng và nhiệt hóa hơi riêng). Sách nhấn mạnh rõ cả 3 thang nhiệt độ Celsius, Kelvin và Fahrenheit cùng đường cong đun nóng chuyển thể $(T - t)$.
- **Cánh diều (CD).** Trình bày Chủ đề 1 Vật lí nhiệt gồm 4 bài (Cấu trúc chất và chuyển thể, Định luật I nhiệt động lực học, Thang nhiệt độ, Nhiệt dung riêng, nhiệt nóng chảy riêng và nhiệt hóa hơi riêng), đưa thang nhiệt độ gắn với điểm ba của nước ($273,16\text{ K}$) và khai thác mạnh bảng số liệu thí nghiệm điện nhiệt lượng kế.

### Hệ đơn vị SI và quy chuẩn kí hiệu

- Nhiệt độ tuyệt đối $T$: kenvin ($\text{K}$), liên hệ chuẩn $T(\text{K}) = t(^\circ\text{C}) + 273,15$ (đề thi THPT thường cho lấy tròn $+ 273$); chú ý độ chênh lệch nhiệt độ $\Delta T(\text{K}) = \Delta t(^\circ\text{C})$. Thang Fahrenheit: $t(^\circ\text{F}) = 1,8\,t(^\circ\text{C}) + 32$.
- Nội năng $U$, nhiệt lượng $Q$, công $A$: jun ($\text{J}$).
- Nhiệt dung riêng $c$: $\text{J/(kg}\cdot\text{K)}$ (hoặc $\text{J/(kg}\cdot^\circ\text{C)}$).
- Nhiệt nóng chảy riêng $\lambda$: $\text{J/kg}$; nhiệt hóa hơi riêng $L$: $\text{J/kg}$.
- Công suất nguồn nhiệt điện $\mathcal{P} = UI$: $\text{W}$; nhiệt lượng cấp bởi dây đốt trong thời gian $\tau$: $Q = \mathcal{P}\tau$ (nếu có hiệu suất $H$ thì nhiệt lượng có ích là $H \mathcal{P}\tau$).

### Mục tiêu năng lực cần đạt

1. Giải thích đặc điểm khoảng cách, lực tương tác và chuyển động phân tử của 3 thể rắn, lỏng, khí cùng bản chất vi mô của nóng chảy, đông đặc, bay hơi, sôi và ngưng tụ.
2. Xác định chính xác dấu của $A, Q, \Delta U$ trong định luật I nhiệt động lực học $\Delta U = A + Q$ ở mọi tình huống vật lí (đun nóng, cọ xát, nén khí, giãn nở đẩy pít-tông, động cơ nhiệt).
3. Chuyển đổi thành thạo các thang nhiệt độ (kể cả thang nhiệt kế tự lập chia độ tuyến tính lệch mốc $0^\circ\text{C}$ và $100^\circ\text{C}$).
4. Giải trọn vẹn các bài toán chuyển thể nhiều giai đoạn, cân bằng nhiệt có tan chảy một phần hoặc toàn phần, đọc đồ thị $(T - t)$ hoặc $(T - Q)$ và xử lí số liệu bài thí nghiệm đo $c, \lambda, L$.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Cấu trúc chất, sự chuyển thể và thang nhiệt độ

- **Dạng 1.1. Mô hình động học phân tử và đặc điểm chuyển thể (Mức độ NB, TH).** Dấu hiệu nhận biết: so sánh chất rắn kết tinh (có nhiệt độ nóng chảy xác định) với chất rắn vô định hình (như thủy tinh, nhựa, sáp không có nhiệt độ nóng chảy cố định), phân biệt bay hơi (mọi nhiệt độ, chỉ trên mặt thoáng) với sôi (nhiệt độ xác định phụ thuộc áp suất, cả trong lòng và mặt thoáng).
- **Dạng 1.2. Đổi thang nhiệt độ Celsius, Kelvin, Fahrenheit và nhiệt kế bị sai lệch vạch chia (Mức độ NB, TH, VD).** Dấu hiệu nhận biết: đổi giữa $^\circ\text{C}$, $\text{K}$, $^\circ\text{F}$, tìm nhiệt độ mà hai thang chỉ cùng một số ($-40^\circ\text{C} = -40^\circ\text{F}$), hoặc nhiệt kế thủy ngân lỗi chỉ $2^\circ\text{C}$ ở nước đá đang tan và $98^\circ\text{C}$ ở nước đang sôi, hỏi khi chỉ $50^\circ\text{C}$ thì nhiệt độ thật là bao nhiêu.

### Dạng 2. Nội năng và Định luật I nhiệt động lực học

- **Dạng 2.1. Xác định dấu $A, Q$ và tính $\Delta U$ (Mức độ NB, TH).** Dấu hiệu nhận biết: khí trong xi-lanh nhận nhiệt $Q$ và giãn nở đẩy pít-tông dịch chuyển đoạn $s$ chống lại lực cản hoặc áp suất khí quyển ($|A| = p\Delta V$), hỏi độ biến thiên nội năng $\Delta U$.
- **Dạng 2.2. Chuyển hóa cơ năng thành nội năng (Mức độ TH, VD).** Dấu hiệu nhận biết: viên đạn chì bay đập vào tường cứng dừng lại làm tăng nhiệt độ (hoặc nóng chảy một phần), búa máy đập vào phôi thép, thác nước rơi từ độ cao $h$, tính $\Delta t$ khi biết tỉ lệ cơ năng biến thành nội năng của vật.
- **Dạng 2.3. Hiệu suất động cơ nhiệt và tủ lạnh cơ bản (Mức độ TH, VD).** Dấu hiệu nhận biết: nguồn nóng truyền $Q_1$, tỏa ra nguồn lạnh $|Q_2|$, sinh công $|A| = Q_1 - |Q_2|$, hiệu suất $H = \frac{|A|}{Q_1} = 1 - \frac{|Q_2|}{Q_1}$ và giới hạn Carnot $H_{\max} = 1 - \frac{T_2}{T_1}$ (nếu đề bài có nhắc).

### Dạng 3. Nhiệt dung riêng, nhiệt nóng chảy riêng, nhiệt hóa hơi riêng và cân bằng nhiệt

- **Dạng 3.1. Quá trình truyền nhiệt đa giai đoạn trên đồ thị $(T - t)$ hoặc $(T - Q)$ (Mức độ TH, VD).** Dấu hiệu nhận biết: đồ thị gồm các đoạn xiên (tăng nhiệt độ, hệ số góc tỉ lệ nghịch với $mc$) xen kẽ các đoạn nằm ngang (đang nóng chảy hoặc đang sôi, độ dài đoạn ngang tỉ lệ với $m\lambda$ hoặc $mL$).
- **Dạng 3.2. Phương trình cân bằng nhiệt có chuyển thể (nước đá vào nước nóng, hơi nước sục vào nước đá) (Mức độ VD, VDC).** Dấu hiệu nhận biết: trộn hỗn hợp hai hay ba chất ở các trạng thái khác nhau (rắn, lỏng, hơi), chưa biết trước hỗn hợp cuối cùng dừng ở trạng thái nào (tan hết đá hay còn dư đá ở $0^\circ\text{C}$, hóa hơi hay ngưng tụ hết).
- **Dạng 3.3. Nhiệt lượng kế có trao đổi nhiệt với vỏ bình và hao phí ra môi trường (Mức độ VD, VDC).** Dấu hiệu nhận biết: đun nước bằng ấm điện công suất $\mathcal{P}$ biết hiệu suất $H$ (hoặc công suất tỏa nhiệt ra môi trường $\mathcal{P}_{\text{hp}}$ không đổi), tìm thời gian đun sôi hoặc lượng nước bị hóa hơi sau thời gian $\tau$.

### Dạng 4. Xử lí bài toán thí nghiệm đo $c, \lambda, L$ bằng điện nhiệt lượng kế

- **Dạng 4.1. Đọc bảng số liệu oát kế, cân điện tử và nhiệt kế để tính $c, \lambda, L$ (Mức độ TH, VD).** Dấu hiệu nhận biết: bài toán Phần II Đúng/Sai kinh điển của đề thi THPT 2025, cho sơ đồ bộ thí nghiệm gồm nguồn điện, oát kế đo công suất $\mathcal{P}$ (hoặc điện năng $A = \mathcal{P}\tau$), cân điện tử đo khối lượng nước nhỏ giọt hoặc khối lượng nước bay hơi $\Delta m$ theo thời gian $\tau$.
- **Dạng 4.2. Hiệu chỉnh sai số do truyền nhiệt từ môi trường trong thí nghiệm đo $\lambda$ và $L$ (Mức độ VD, VDC).** Dấu hiệu nhận biết: trong thí nghiệm đo nhiệt nóng chảy riêng của nước đá, trước khi bật dây đốt đã có một lượng nước đá $m_0$ tự tan do hấp thụ nhiệt từ phòng, nên khối lượng nước đá thực sự tan do dây đốt là $m_{\text{tan}} = m_{\text{bật}} - m_{\text{tắt}}$ (nếu đo cùng thời gian).

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu mức VD đến VDC:** Người ta thả một cục nước đá có khối lượng $m_1 = 0,4\text{ kg}$ ở nhiệt độ $t_1 = -10^\circ\text{C}$ vào một bình nhiệt lượng kế cách nhiệt chứa $m_2 = 0,6\text{ kg}$ nước ở nhiệt độ $t_2 = 30^\circ\text{C}$. Bỏ qua sự trao đổi nhiệt với bình và môi trường. Biết nhiệt dung riêng của nước đá $c_1 = 2100\text{ J/(kg}\cdot\text{K)}$, nhiệt dung riêng của nước $c_2 = 4200\text{ J/(kg}\cdot\text{K)}$, nhiệt nóng chảy riêng của nước đá $\lambda = 3,34 \cdot 10^5\text{ J/kg}$. Xác định trạng thái cuối cùng (nhiệt độ cân bằng và khối lượng nước đá còn lại nếu có).

### Cách 1. Phương pháp kiểm tra mốc năng lượng chuyển thể (So sánh nhiệt tỏa cực đại và nhiệt thu từng nấc)

- **Các bước thực hiện:**
  Thay vì đặt ngay ẩn $t$ rồi giải phương trình (dễ ra nghiệm phi vật lí $t < 0^\circ\text{C}$ nếu đá không tan hết!), ta luôn kiểm tra các mốc nhiệt lượng tại $0^\circ\text{C}$ trước:
  - Mốc 1: Nhiệt lượng tối đa nước $30^\circ\text{C}$ có thể tỏa ra khi hạ xuống $0^\circ\text{C}$ là $Q_{\text{tỏa max}} = m_2 c_2 (30 - 0) = 0,6 \cdot 4200 \cdot 30 = 75\,600\text{ J}$.
  - Mốc 2: Nhiệt lượng nước đá cần thu để tăng từ $-10^\circ\text{C}$ lên $0^\circ\text{C}$ là $Q_a = m_1 c_1 (0 - (-10)) = 0,4 \cdot 2100 \cdot 10 = 8\,400\text{ J}$.
  - Mốc 3: Nhiệt lượng để toàn bộ $0,4\text{ kg}$ nước đá tan hết ở $0^\circ\text{C}$ là $Q_b = m_1 \lambda = 0,4 \cdot 3,34 \cdot 10^5 = 133\,600\text{ J}$.
  So sánh thấy ngay: $Q_a = 8\,400\text{ J} < Q_{\text{tỏa max}} = 75\,600\text{ J} < Q_a + Q_b = 142\,000\text{ J}$.
  Suy ra chắc chắn 100% nhiệt độ cân bằng cuối cùng là $t_{\text{cb}} = 0^\circ\text{C}$ và nước đá chỉ tan một phần!
  Phần nhiệt lượng còn thừa để làm tan đá là $Q_{\text{tan}} = Q_{\text{tỏa max}} - Q_a = 75\,600 - 8\,400 = 67\,200\text{ J}$.
  Khối lượng nước đá đã tan: $m_{\text{tan}} = \frac{67\,200}{3,34 \cdot 10^5} \approx 0,201\text{ kg}$.
  Khối lượng nước đá còn lại trong bình: $m_{\text{còn}} = 0,4 - 0,201 = 0,199\text{ kg}$ (khoảng $199\text{ g}$).
- **Khi nào dùng:** Mọi bài toán trộn có sự chuyển thể (nước đá với nước nóng, hơi nước $100^\circ\text{C}$ với nước lạnh hoặc cả 3 thể cùng lúc).
- **Ưu điểm:** Không bao giờ giải sai trường hợp hoặc ra nghiệm nhiệt độ vô lí (như nước nóng $30^\circ\text{C}$ lại đông thành $-15^\circ\text{C}$).
- **Giới hạn dễ sai:** Phải luôn đặt đúng thứ tự các mốc nấc ($-10^\circ\text{C} \to 0^\circ\text{C}$ rắn $\to 0^\circ\text{C}$ lỏng $\to 100^\circ\text{C}$ lỏng $\to 100^\circ\text{C}$ hơi).

### Cách 2. Phương pháp "quy đổi về cùng một mốc trạng thái chuẩn" (Cân bằng năng lượng toàn hệ)

- **Các bước thực hiện:** Chọn trạng thái mốc chuẩn là "toàn bộ hệ ở thể lỏng tại $0^\circ\text{C}$". Tính tổng nhiệt lượng dư/thiếu $E_{\text{tổng}}$ của hệ so với trạng thái chuẩn đó:
  - Cục đá $0,4\text{ kg}$ ở $-10^\circ\text{C}$ có năng lượng thấp hơn nước lỏng $0^\circ\text{C}$ một lượng là $E_1 = -(Q_a + Q_b) = -(8\,400 + 133\,600) = -142\,000\text{ J}$.
  - Lượng nước $0,6\text{ kg}$ ở $30^\circ\text{C}$ có năng lượng cao hơn nước lỏng $0^\circ\text{C}$ một lượng là $E_2 = +75\,600\text{ J}$.
  Tổng năng lượng hệ so với mốc nước lỏng $0^\circ\text{C}$ là $E_{\text{tổng}} = E_1 + E_2 = -66\,400\text{ J}$.
  Vì $-m_{\text{tổng}} \lambda < -66\,400\text{ J} < 0$, trạng thái cuối cùng chắc chắn ở $0^\circ\text{C}$ và còn đúng một lượng đá chưa tan bằng trị tuyệt đối năng lượng âm chia cho $\lambda$:
$$m_{\text{đá còn lại}} = \frac{|E_{\text{tổng}}|}{\lambda} = \frac{66\,400}{3,34 \cdot 10^5} \approx 0,199\text{ kg}$$
- **Khi nào dùng:** Khi hệ trộn có tới 3 hoặc 4 thành phần (ví dụ thả đồng thời đá $-10^\circ\text{C}$, cục đồng $80^\circ\text{C}$ và sục hơi nước $100^\circ\text{C}$ vào nước $20^\circ\text{C}$).
- **Ưu điểm:** Tính đúng một dòng cộng đại số $E_{\text{tổng}} = \sum E_i$ rồi đối chiếu vị trí của $E_{\text{tổng}}$ trên trục năng lượng để biết ngay nhiệt độ và khối lượng từng pha mà không cần thử đi thử lại nhiều giả thuyết.
- **Giới hạn dễ sai:** Phải cực kì cẩn thận dấu âm/dương khi quy đổi mỗi thành phần về mốc chuẩn (trạng thái lạnh hơn mốc chuẩn mang dấu âm, nóng hơn mốc chuẩn mang dấu dương).

### Cách 3. Kiểm chứng nhanh trên đồ thị $(T - Q)$

- **Ý tưởng cốt lõi:** Vẽ đường tăng nhiệt độ theo $Q$ của nước đá đi lên từ $-10^\circ\text{C}$ (bậc thang ngang tại $0^\circ\text{C}$) và đường giảm nhiệt độ của nước nóng đi xuống từ $30^\circ\text{C}$ theo cùng trục năng lượng trao đổi $Q$. Giao điểm hai đường rơi đúng vào đoạn nằm ngang $0^\circ\text{C}$ cho thấy trực quan ngay đá chỉ tan khoảng một nửa.

## 4. Các bẫy đề thi kinh điển

1. **Nhầm dấu $A$ và $Q$ trong định luật I nhiệt động lực học $\Delta U = A + Q$.** Đây là bẫy số một của Vật lí 12. Chú ý sách đại học quốc tế hay viết $\Delta U = Q - W$ (với $W$ là công khí SINH RA), nhưng toàn bộ SGK GDPT 2018 Việt Nam viết $\Delta U = A + Q$ với quy ước: vật nhận công $A > 0$, vật thực hiện công (giãn nở) $A < 0$; vật nhận nhiệt $Q > 0$, vật truyền nhiệt $Q < 0$. Khi khí nhận $100\text{ J}$ nhiệt và giãn nở thực hiện công $40\text{ J}$, phải thay $A = -40\text{ J}$ để ra $\Delta U = -40 + 100 = +60\text{ J}$, không phải $140\text{ J}$.
2. **Đổi sai độ chênh lệch nhiệt độ $\Delta T$ giữa $^\circ\text{C}$ và $\text{K}$.** Khi nhiệt độ tăng từ $20^\circ\text{C}$ lên $50^\circ\text{C}$, độ tăng nhiệt độ là $\Delta T = 30\text{ K}$, KHÔNG phải $30 + 273 = 303\text{ K}$! Chỉ giá trị nhiệt độ tuyệt đối $T$ mới cộng $273$, còn hiệu nhiệt độ $\Delta T$ giữa thang Celsius và thang Kelvin là hoàn toàn bằng nhau.
3. **Nhầm công thức độ tăng của thang Fahrenheit.** Khi tăng $10^\circ\text{C}$, thang Fahrenheit tăng $1,8 \cdot 10 = 18^\circ\text{F}$ (không cộng thêm $32$).
4. **Quên đổi khối lượng từ gam sang kilôgam hoặc thể tích nước từ lít sang kilôgam.** Với nước tinh khiết, $1\text{ lít} = 1\text{ dm}^3 \approx 1\text{ kg}$, nhưng với rượu, dầu hoặc thủy ngân thì phải nhân khối lượng riêng $m = \rho V$.
5. **Bẫy đọc đồ thị $(T - t)$ bị mất một phần hoặc có đoạn công suất đổi.** Nếu đề cho đồ thị $(T - t)$ đun nóng $1\text{ kg}$ nước đá từ $-20^\circ\text{C}$ đến hóa hơi, nhiều học sinh nhìn đoạn ngang dài hơn rồi nhầm đoạn nào là nóng chảy, đoạn nào là hóa hơi mà không xem trục tung nhiệt độ ($0^\circ\text{C}$ so với $100^\circ\text{C}$), hoặc dùng sai độ dốc $c = \frac{\mathcal{P}\Delta t}{m\Delta T}$ khi quên lấy đúng khối lượng $m$ hay hiệu suất $H$.
6. **Bẫy Phần II Đúng/Sai trong thí nghiệm đo $c, \lambda, L$.**
   - Trong thí nghiệm đo $c$ của nước bằng oát kế, nếu bỏ qua nhiệt lượng làm nóng cốc nhiệt lượng kế và tỏa ra môi trường, giá trị $c_{\text{đo}} = \frac{\mathcal{P}\tau}{m\Delta T}$ sẽ LỚN hơn giá trị lí thuyết $c_{\text{thật}}$ (vì một phần điện năng bị thất thoát nhưng vẫn bị tính hết vào tử số!).
   - Ngược lại, trong thí nghiệm đo nhiệt nóng chảy riêng $\lambda$ của nước đá mà không trừ lượng đá tự tan do nhiệt độ phòng (lớn hơn $0^\circ\text{C}$), mẫu số $m_{\text{tan}}$ bị phình to làm $\lambda_{\text{đo}}$ NHỎ hơn $\lambda_{\text{thật}}$.
7. **Bẫy giả sử đá tan hết khi giải phương trình cân bằng nhiệt.** Nếu giải $m_1 c_1 (0 - t_1) + m_1 \lambda + m_1 c_2 (t - 0) = m_2 c_2 (t_2 - t)$ mà ra $t < 0^\circ\text{C}$ thì phương trình đã sai giả thiết, tuyệt đối không lấy kết quả $t$ âm đó mà phải quay về kết luận $t_{\text{cb}} = 0^\circ\text{C}$ và tính lại lượng đá tan.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Hộp quy ước dấu 4 mũi tên cho Định luật I nhiệt động lực học.** Vẽ một hệ khí trong xi-lanh ở giữa với 4 mũi tên: mũi tên đi vào mang dấu `+` (nhận $Q$, nhận $A$ khi nén), mũi tên đi ra mang dấu `-` (tỏa $Q$, sinh $A$ khi giãn nở). Trực quan hóa này xóa gần như toàn bộ lỗi sai dấu.
2. **Đường cong chuyển thể chuẩn 5 đoạn của nước $(T - Q)$.** Trình bày liên tục 5 đoạn từ đá $-20^\circ\text{C}$ lên hơi $120^\circ\text{C}$, ghi rõ trên từng đoạn: công thức tính $Q$, đại lượng nào của nội năng tăng (động năng phân tử tăng ở 3 đoạn xiên, thế năng phân tử tăng ở 2 đoạn ngang) và tỉ lệ độ dài thực giữa đoạn nóng chảy ($\lambda \approx 0,334\text{ MJ/kg}$) với đoạn hóa hơi ($L \approx 2,26\text{ MJ/kg}$, dài gấp gần 7 lần!).
3. **Bộ 3 thẻ thí nghiệm thực hành trọng tâm thi THPT 2025.** Tách riêng 3 thẻ chuẩn cho: Đo $c$ của nước, Đo $\lambda$ của nước đá, Đo $L$ của nước, mỗi thẻ nêu rõ: Sơ đồ mạch + dụng cụ, Công thức xử lí dữ liệu từ đồ thị, và 2 nguồn sai số hệ thống làm giá trị đo lệch lớn hơn hay nhỏ hơn lí thuyết.
4. **Sơ đồ cây quyết định cho bài cân bằng nhiệt có chuyển thể.** Bước 1 tính 3 mốc năng lượng $Q_{\text{tỏa max}}, Q_a, Q_b$; Bước 2 đối chiếu rơi vào nhánh nào trong 3 nhánh (đá chưa nóng tới $0^\circ\text{C}$, đá tan một phần ở $0^\circ\text{C}$, hay đá tan hết lên $t > 0^\circ\text{C}$).

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer`: bảng GFM so sánh 3 thể rắn/lỏng/khí và 3 thang nhiệt độ, bảng hằng số nhiệt ($c, \lambda, L$), alerts cảnh báo quy ước dấu $\Delta U = A + Q$ và bẫy $\Delta T$.
- `StemMarkdownRenderer`: hỗ trợ `\Delta U`, `\Delta T`, `\lambda`, `^\circ\text{C}`, phân số và hệ thức nhiệt lượng.
- `LogicTileSorterManipulative`: dùng tốt cho bài phân loại tình huống nào có $A > 0, A < 0, Q > 0, Q < 0$ và phân loại quá trình nào làm tăng động năng phân tử so với thế năng phân tử.

### Khối cần xây mới hoặc nâng cấp

1. **Khối fence mới `physics-thermo-pv` chế độ đường cong chuyển thể $(T - t)$ hoặc $(T - Q)$ (P0).** `math-2d` không vẽ được đồ thị gãy khúc đa đoạn có dán nhãn từng pha (Rắn, Rắn + Lỏng, Lỏng, Lỏng + Khí, Khí), hiển thị độ dốc tương ứng $\frac{\mathcal{P}}{mc}$ và tô màu vùng chuyển thể.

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

2. **Khối MDC mới `::experiment-lab-card` (P0, trọng điểm tuyệt đối cho đề thi THPT 2025).** Hiển thị trọn bộ thí nghiệm đo $c, \lambda, L$ kèm bảng số liệu thời gian, nhiệt độ, công suất oát kế, khối lượng cân điện tử và phần phân tích sai số hệ thống.
3. **Khối MDC mới `::trap-alert` (P0).** Đóng khung các câu bẫy kinh điển của Phần II Đúng/Sai về hướng sai lệch của $c_{\text{đo}}, \lambda_{\text{đo}}, L_{\text{đo}}$ do thất thoát nhiệt hoặc nhiệt truyền từ môi trường.
4. **Interactive Lab mới `ExperimentDataLabManipulative` (P1).** Cho phép học sinh đọc dữ liệu từ bảng đo nhiệt lượng kế điện, vẽ đường thẳng $T(\tau)$ hoặc $m(\tau)$ và tự tính $c, \lambda, L$ kèm sai số.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận bài tập tương tự cần sinh

- **Nhóm A (NB, 4 câu).** Đặc điểm 3 thể rắn/lỏng/khí, phân biệt chất rắn kết tinh và vô định hình, đổi thang Celsius và Kelvin, quy ước dấu định luật I nhiệt động lực học, định nghĩa $c, \lambda, L$.
- **Nhóm B (TH, 5 câu).** Tính $\Delta U$ khi biết $A, Q$, tính nhiệt lượng đun nóng chảy hoàn toàn cục đá, tính nhiệt độ theo nhiệt kế chia sai vạch, tính thời gian đun sôi nước của ấm siêu tốc có hiệu suất $H$, đọc $c$ hoặc $\lambda$ từ đồ thị $(T - t)$ đơn giản.
- **Nhóm C (VD, 4 câu Phần II Đúng/Sai chuẩn định dạng THPT 2025).**
  - Bộ 1: Thí nghiệm đo nhiệt dung riêng $c$ của nước bằng oát kế và nhiệt lượng kế (4 mệnh đề: mục đích que khuấy, công thức $c$, tính giá trị $c$ từ bảng số liệu, đánh giá sai số do hao phí nhiệt).
  - Bộ 2: Thí nghiệm đo nhiệt hóa hơi riêng $L$ của nước đặt trên cân điện tử (4 mệnh đề: nguyên lí cân khối lượng giảm dần, tính $L$ từ đồ thị $m(t)$, nhận xét sự sôi ở áp suất thường, sai số nếu nước bắn ra ngoài).
  - Bộ 3: Hệ thống làm mát động cơ hoặc điều hòa không khí áp dụng định luật I nhiệt động lực học.
- **Nhóm D (VDC, 3 câu Phần III Trả lời ngắn).** Bài toán trộn nước đá ở nhiệt độ âm với nước nóng tìm khối lượng đá còn lại, bài toán viên đạn chì đập tường tìm phần trăm khối lượng bị nóng chảy, bài toán đồ thị $(T - t)$ có công suất tỏa nhiệt ra môi trường không đổi.

### Liên kết các kỳ thi trọng điểm

- **THPT Quốc gia 2025 trở đi.** Chương Vật lí nhiệt là một trong 4 trụ cột chính (chiếm khoảng $20\%$ đến $25\%$ tổng điểm đề thi THPT), xuất hiện dày đặc ở cả Phần I, Phần II Đúng/Sai thực nghiệm và Phần III Trả lời ngắn.
- **ĐGNL HSA, V-ACT và TSA.** Khai thác mạnh đồ thị chuyển thể $(T - t)$, tính toán hiệu suất đun nấu/năng lượng mặt trời, phân tích bảng số liệu thí nghiệm nhiệt lượng kế và ứng dụng thực tế (hệ thống làm lạnh, rèn kim loại, thời tiết ven biển).

## 8. Những điểm có thể đang bỏ sót

1. **Tầm quan trọng cực lớn của 3 bài thực hành đo $c, \lambda, L$ trong cấu trúc đề thi THPT 2025.** Bộ GD&ĐT đã chứng minh qua đề minh họa và đề chính thức rằng các câu Phần II Đúng/Sai bám rất sát từng chi tiết nhỏ trong 3 bài thí nghiệm này (từ vị trí đặt nhiệt kế, vai trò đũa khuấy, cách đọc oát kế, đến cách khử sai số nhiệt môi trường bằng thí nghiệm đối chứng khi tắt nguồn điện). Ahademy phải coi 3 thí nghiệm này là nội dung lõi chứ không phải mục đọc thêm.
2. **Sự khác nhau giữa $273$ và $273,15$ khi làm tròn Phần III Trả lời ngắn.** Học sinh cần kiểm tra kĩ xem đề cho $T(\text{K}) = t(^\circ\text{C}) + 273$ hay $+ 273,15$. Với một số bài nhiệt độ thấp hoặc tỉ số nhạy cảm, lệch $0,15$ có thể làm nhảy chữ số thập phân cuối khi điền ô phiếu.
3. **Bản chất nhiệt hóa hơi riêng phụ thuộc nhiệt độ sôi và áp suất.** Nhiều học sinh mặc định $L$ của nước là một hằng số tuyệt đối mọi nhiệt độ. Thực tế nhiệt hóa hơi riêng của nước phụ thuộc vào nhiệt độ hóa hơi (ở $100^\circ\text{C}$ khoảng $2,26 \cdot 10^6\text{ J/kg}$, nhưng ở $37^\circ\text{C}$ khi bay hơi mồ hôi lên tới khoảng $2,41 \cdot 10^6\text{ J/kg}$). Nêu rõ điểm này giúp học sinh không bị bối rối khi gặp số liệu khác nhau giữa các bài.
4. **Liên kết chặt sang Hóa học 10 và 12 (Enthalpy $\Delta H$, nhiệt phản ứng đốt cháy nhiên liệu).** Nhiều bài thực tế Vật lí 12 cho bếp gas đốt $m\text{ gam}$ khí methane hoặc propane có năng suất tỏa nhiệt $q$ ($\text{J/kg}$) để đun sôi nước. Cần gắn thẻ liên kết kiến thức Hóa học về nhiệt đốt cháy và đơn vị $\text{kJ/mol}$ đổi sang $\text{J/kg}$.
5. **Làm tròn và giới hạn 4 kí tự ở Phần III Trả lời ngắn.** Kết quả nhiệt lượng $Q$ hay nhiệt nóng chảy riêng $\lambda$ thường rất lớn (hàng trăm nghìn $\text{J/kg}$), nên đề thi thường yêu cầu ghi theo đơn vị $\text{kJ}$, $\text{MJ/kg}$ hoặc dạng "$x \cdot 10^5\text{ J/kg}$, tìm $x$". Hệ thống luyện tập Ahademy cần nhấn đậm đơn vị yêu cầu trong ô trả lời để học sinh tránh điền $334000$ khi đề hỏi theo đơn vị $\text{kJ/kg}$ ($334$).
