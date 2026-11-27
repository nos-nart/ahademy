---
topicId: phys-10-ch2-kinematics
subject: physics
grade: 10
chapterNumber: 2
title: Động học
gdpt2018Textbooks:
  - ket-noi-tri-thuc
  - chan-troi-sang-tao
  - canh-dieu
examWeight:
  thptQuocGia: medium
  hocKy: high
  dgnl: high
estimatedStudyHours: 14
prerequisites:
  - phys-10-ch1-intro-measurement
  - math-10-vectors-trigonometry
unlocks:
  - phys-10-ch3-dynamics
  - phys-10-ch4-work-energy-power
  - phys-10-ch5-momentum
  - phys-11-ch1-oscillations
  - phys-11-ch3-electric-field
---

# Động học

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản

Động học trả lời câu hỏi "vật đang chuyển động như thế nào" bằng ngôn ngữ tọa độ, vận tốc và gia tốc theo thời gian mà chưa cần bàn tới nguyên nhân gây ra chuyển động. Điểm thay đổi lớn nhất của chương trình GDPT 2018 so với chương trình cũ là tách bạch ngay từ đầu giữa đại lượng vô hướng (quãng đường $s$, tốc độ $v$) và đại lượng vectơ (độ dịch chuyển $\vec{d}$, vận tốc $\vec{v}$).

Giải thích dễ hiểu: nếu bạn chạy đúng một vòng quanh sân vận động dài $400\text{ m}$ rồi dừng tại vạch xuất phát, đồng hồ chạy bộ báo quãng đường $400\text{ m}$ và tốc độ trung bình dương, nhưng độ dịch chuyển của bạn bằng $0$ và vận tốc trung bình bằng $0$. Gia tốc không phải là "chạy nhanh" mà là "mức độ thay đổi nhanh hay chậm của vectơ vận tốc". Một chiếc xe đang đi thẳng đều với tốc độ $100\text{ km/h}$ có gia tốc bằng $0$, còn một chiếc xe đạp đang phanh từ $15\text{ km/h}$ xuống $0$ lại có gia tốc khác $0$ và ngược chiều vận tốc.

### Móc nối thực tế

Hệ thống định vị GPS trên ô tô liên tục tính độ dịch chuyển giữa các điểm tọa độ để vẽ đường đi và ước lượng tốc độ tức thời. Khoảng cách an toàn trên đường cao tốc được tính trực tiếp từ quãng đường phản xạ (chuyển động đều) cộng với quãng đường phanh (chuyển động chậm dần đều). Quỹ đạo của tia nước phun từ vòi cứu hỏa hay quả bóng rổ hướng về rổ là hiện thân trực quan nhất của chuyển động ném ngang và ném xiên.

### Khác biệt giữa ba bộ sách giáo khoa GDPT 2018

- **Kết nối tri thức với cuộc sống (KNTT).** Triển khai chi tiết thành 8 bài tách biệt từ Độ dịch chuyển và quãng đường, Vận tốc, Đồ thị độ dịch chuyển theo thời gian, Gia tốc, Đồ thị vận tốc theo thời gian, Chuyển động biến đổi đều, Rơi tự do đến Chuyển động ném (gồm cả ném ngang và giới thiệu ném xiên).
- **Chân trời sáng tạo (CTST).** Gom gọn trong 4 bài lớn gồm Mô tả chuyển động, Chuyển động biến đổi, Sự rơi tự do, và Chuyển động ném. Sách nhấn mạnh sâu cách đọc độ dốc tiếp tuyến trên đồ thị $(d-t)$, $(v-t)$ và diện tích hình thang dưới đồ thị $(v-t)$.
- **Cánh diều (CD).** Trình bày theo mạch Chủ đề 1 Mô tả chuyển động (4 bài), tách riêng phần tổng hợp độ dịch chuyển và vận tốc trước khi sang gia tốc và đồ thị vận tốc, còn bài Chuyển động ném đặt nối tiếp sang phần ứng dụng của động lực học.

### Hệ đơn vị SI và quy chuẩn kí hiệu

- Độ dịch chuyển $d$ và quãng đường $s$: mét ($\text{m}$).
- Tốc độ và vận tốc $v$: mét trên giây ($\text{m/s}$), quy đổi bắt buộc $1\text{ m/s} = 3,6\text{ km/h}$.
- Gia tốc $a$ và gia tốc rơi tự do $g$: mét trên giây bình phương ($\text{m/s}^2$).
- Kí hiệu chuẩn GDPT 2018 dùng $d$ cho độ dịch chuyển đại số trên một trục (thay vì $x - x_0$ ở nhiều bài cơ bản) và vẫn giữ $x$ cho phương trình tọa độ trong các bài hai vật gặp nhau.

### Mục tiêu năng lực cần đạt

1. Phân biệt rạch ròi quãng đường với độ dịch chuyển, tốc độ trung bình với vận tốc trung bình trong chuyển động thẳng có đổi chiều và chuyển động phẳng.
2. Vận dụng công thức cộng vận tốc $\vec{v}_{13} = \vec{v}_{12} + \vec{v}_{23}$ trong các bài toán thuyền qua sông, mưa rơi xiên, hai xe chuyển động trên đường thẳng hoặc vuông góc.
3. Đọc, vẽ và chuyển đổi qua lại giữa ba đồ thị $(d-t)$, $(v-t)$ và $(a-t)$, sử dụng thành thạo ý nghĩa hình học của độ dốc và diện tích dưới đường cong.
4. Giải thành thạo các bài toán chuyển động thẳng biến đổi đều, rơi tự do, ném thẳng đứng và ném ngang, ném xiên trong chân không.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Độ dịch chuyển, quãng đường, tốc độ và vận tốc

- **Dạng 1.1. Tính quãng đường, độ dịch chuyển, tốc độ trung bình và vận tốc trung bình (Mức độ NB, TH).** Dấu hiệu nhận biết: vật chuyển động nhiều chặng trên đường thẳng có quay đầu hoặc đi theo hai hướng Đông, Tây, Nam, Bắc vuông góc nhau.
- **Dạng 1.2. Tổng hợp vận tốc trong chuyển động tương đối (Mức độ TH, VD).** Dấu hiệu nhận biết: bài toán canô xuôi dòng và ngược dòng, thuyền sang sông vuông góc với bờ hoặc theo đường ngắn nhất, hành khách nhìn hạt mưa rơi qua cửa kính tàu.

### Dạng 2. Chuyển động thẳng biến đổi đều

- **Dạng 2.1. Áp dụng trực tiếp hệ 4 phương trình động học cơ bản (Mức độ NB, TH).** Dấu hiệu nhận biết: bài toán cho 3 trong 5 đại lượng $(v_0, v, a, t, d)$ của xe tăng tốc hoặc hãm phanh, yêu cầu tìm 2 đại lượng còn lại.
- **Dạng 2.2. Quãng đường đi được trong giây thứ $n$ và trong $n$ giây cuối cùng (Mức độ VD).** Dấu hiệu nhận biết: đề xuất hiện cụm từ "trong giây thứ 5", "trong 2 giây cuối trước khi dừng lại" hoặc tỉ số quãng đường giữa các khoảng thời gian bằng nhau liên tiếp.
- **Dạng 2.3. Hai vật chuyển động gặp nhau, đuổi kịp hoặc cách nhau khoảng cực tiểu (Mức độ VD, VDC).** Dấu hiệu nhận biết: hai xe xuất phát cùng lúc hoặc lệch thời điểm, một xe đều và một xe biến đổi đều, hỏi điều kiện để không đâm vào nhau hoặc thời điểm khoảng cách giữa hai xe ngắn nhất.
- **Dạng 2.4. Chuyển động chậm dần đều rồi dừng lại hoặc đổi chiều (Mức độ VD).** Dấu hiệu nhận biết: xe hãm phanh có thời gian hỏi $t$ lớn hơn thời gian dừng hẳn $t_{\text{dừng}} = -\frac{v_0}{a}$, hoặc vật ném lên dọc mặt phẳng nghiêng rồi trượt ngược xuống.

### Dạng 3. Đồ thị động học $(d-t)$, $(v-t)$ và $(a-t)$

- **Dạng 3.1. Đọc thông số cơ bản từ đồ thị $(d-t)$ và $(v-t)$ (Mức độ NB, TH).** Dấu hiệu nhận biết: cho sẵn đồ thị đoạn thẳng, hỏi giai đoạn nào vật đứng yên, chuyển động theo chiều âm, nhanh dần đều hay chậm dần đều.
- **Dạng 3.2. Tính độ dịch chuyển và quãng đường bằng diện tích dưới đồ thị $(v-t)$ (Mức độ TH, VD).** Dấu hiệu nhận biết: đồ thị $(v-t)$ gồm nhiều giai đoạn nối tiếp (tăng tốc, đều, hãm phanh) hoặc cắt trục thời gian $Ot$ tạo phần diện tích âm và dương.
- **Dạng 3.3. Chuyển đổi đồ thị giữa $(a-t)$, $(v-t)$ và $(d-t)$ (Mức độ VD, VDC).** Dấu hiệu nhận biết: cho đồ thị gia tốc bậc thang theo thời gian yêu cầu tìm vận tốc cực đại, quãng đường tổng cộng hoặc nhận diện đúng đồ thị $(d-t)$ tương ứng.

### Dạng 4. Sự rơi tự do và chuyển động ném thẳng đứng

- **Dạng 4.1. Rơi tự do cơ bản và bài toán $n$ giây cuối (Mức độ NB, TH, VD).** Dấu hiệu nhận biết: thả không vận tốc đầu từ độ cao $h$, bỏ qua sức cản không khí, hỏi vận tốc chạm đất, độ cao thả hoặc khoảng cách giữa hai giọt nước rơi cách đều nhau theo thời gian.
- **Dạng 4.2. Hai vật thả rơi và ném thẳng đứng gặp nhau trong không trung (Mức độ VD, VDC).** Dấu hiệu nhận biết: vật 1 thả rơi từ trên cao trong khi vật 2 ném thẳng đứng lên từ mặt đất (hoặc cùng thả lệch thời gian $\Delta t$), hỏi vị trí gặp nhau và vận tốc tương đối khi gặp.

### Dạng 5. Chuyển động ném ngang và ném xiên

- **Dạng 5.1. Ném ngang từ độ cao $h$ (Mức độ TH, VD).** Dấu hiệu nhận biết: vật ném theo phương ngang với $v_0$, tìm thời gian bay, tầm ném xa $L$, phương trình quỹ đạo $y(x)$ và vectơ vận tốc tại thời điểm $t$ hoặc khi chạm đất.
- **Dạng 5.2. Ném ngang kết hợp mục tiêu di chuyển hoặc mặt phẳng nghiêng (Mức độ VDC).** Dấu hiệu nhận biết: máy bay thả hàng tiếp tế trúng mục tiêu trên mặt đất, vật ném ngang từ đỉnh dốc nghiêng góc $\alpha$ rơi đúng lên mặt dốc.
- **Dạng 5.3. Ném xiên góc $\alpha$ so với phương ngang (Mức độ VD, VDC).** Dấu hiệu nhận biết: tìm độ cao cực đại $H$, tầm xa $L$, góc ném tối ưu $45^\circ$, điều kiện để vật vượt qua một bức tường cao $h_0$ đặt cách điểm ném đoạn $x_0$.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu mức VD đến VDC:** Một ô tô bắt đầu chuyển động nhanh dần đều từ trạng thái nghỉ với gia tốc $a_1 = 2\text{ m/s}^2$, sau đó chuyển động thẳng đều trong một khoảng thời gian và cuối cùng hãm phanh chậm dần đều với độ lớn gia tốc $a_3 = 4\text{ m/s}^2$ cho tới khi dừng hẳn. Tổng thời gian toàn hành trình là $T = 20\text{ s}$ và tổng quãng đường là $S = 300\text{ m}$. Tìm tốc độ cực đại $v_{\max}$ đạt được trong giai đoạn chuyển động thẳng đều.

### Cách 1. Phương pháp đại số lập hệ phương trình động học

- **Các bước thực hiện:** Gọi $t_1, t_2, t_3$ là thời gian ba giai đoạn. Ta có $t_1 = \frac{v_{\max}}{a_1} = \frac{v_{\max}}{2}$ và $t_3 = \frac{v_{\max}}{a_3} = \frac{v_{\max}}{4}$. Suy ra $t_2 = 20 - \frac{3}{4}v_{\max}$. Tổng quãng đường $S = \frac{v_{\max}^2}{2a_1} + v_{\max} t_2 + \frac{v_{\max}^2}{2a_3} = 300$. Thay biểu thức $t_2$ vào thu được phương trình bậc hai $\frac{3}{8}v_{\max}^2 - 20 v_{\max} + 300 = 0$. Giải ra hai nghiệm $v_{\max} = 20\text{ m/s}$ (cho $t_2 = 5\text{ s} > 0$, nhận) và $v_{\max} = \frac{100}{3}\text{ m/s}$ (cho $t_2 = -5\text{ s} < 0$, loại).
- **Khi nào dùng:** Khi cần trình bày tự luận chặt chẽ hoặc các giai đoạn không tạo thành hình hình học đơn giản.
- **Ưu điểm:** Tổng quát, ít phụ thuộc vào trực giác vẽ hình.
- **Giới hạn dễ sai:** Dễ bỏ sót điều kiện ràng buộc $t_2 \ge 0$, dẫn tới lấy nhầm nghiệm ngoại lai lớn hơn giới hạn hình học.

### Cách 2. Phương pháp diện tích hình thang trên đồ thị $(v-t)$

- **Các bước thực hiện:** Vẽ đồ thị $(v-t)$ có dạng hình thang cân lệch với đáy lớn là tổng thời gian $T = 20\text{ s}$, chiều cao là $v_{\max}$, đáy nhỏ là $t_2 = T - t_1 - t_3 = 20 - \frac{3}{4}v_{\max}$. Diện tích hình thang bằng tổng quãng đường:
$$S = \frac{(T + t_2) \cdot v_{\max}}{2} = \frac{\left(40 - \frac{3}{4}v_{\max}\right) v_{\max}}{2} = 300$$
Rút gọn trực tiếp ra $3v_{\max}^2 - 160 v_{\max} + 2400 = 0$, đồng thời nhìn ngay trên hình vẽ điều kiện tồn tại hình thang là $t_1 + t_3 \le 20 \Rightarrow v_{\max} \le \frac{80}{3} \approx 26,67\text{ m/s}$, loại ngay nghiệm $33,33\text{ m/s}$.
- **Khi nào dùng:** Mọi bài toán nhiều giai đoạn nối tiếp (tăng tốc, đều, giảm tốc), đặc biệt khi đề cho sẵn tổng quãng đường và tổng thời gian.
- **Ưu điểm:** Giảm một nửa số bước biến đổi đại số và thấy ngay cận trên của $v_{\max}$ (khi hình thang suy biến thành tam giác).
- **Giới hạn dễ sai:** Khi đồ thị $(v-t)$ đi xuống dưới trục thời gian (đổi chiều chuyển động), phải tách tổng diện tích hình học (quãng đường) khác với tổng diện tích đại số (độ dịch chuyển).

### Cách 3. Phương pháp chuyển hệ quy chiếu (minh họa cho bài hai vật gặp nhau hoặc rơi tự do)

- **Ý tưởng cốt lõi:** Khi giải bài hai vật chuyển động cùng gia tốc (ví dụ hai vật cùng rơi tự do hoặc một vật thả rơi và một vật ném thẳng đứng lên), thay vì viết hai phương trình bậc hai theo $t$, chọn hệ quy chiếu gắn với vật 1. Khi đó gia tốc tương đối $\vec{a}_{21} = \vec{g} - \vec{g} = \vec{0}$. Vật 2 chuyển động thẳng đều so với vật 1 với vận tốc không đổi $\vec{v}_{21} = \vec{v}_{02} - \vec{v}_{01}$. Thời điểm gặp nhau tính trong đúng một phép chia $t = \frac{h}{v_{02}}$.
- **Khi nào dùng:** Bài toán hai vật cùng chịu gia tốc rơi tự do $g$ hoặc hai vật có gia tốc bằng nhau.
- **Ưu điểm:** Biến bài toán bậc hai thành chuyển động đều, giải trong 10 giây.
- **Giới hạn dễ sai:** Chỉ áp dụng trọn vẹn khi cả hai vật đều đang chuyển động trong không trung (chưa có vật nào chạm đất trước thời điểm gặp nhau).

## 4. Các bẫy đề thi kinh điển

1. **Bẫy thời gian hãm phanh vượt quá thời điểm dừng hẳn.** Xe đang chạy $10\text{ m/s}$ phanh chậm dần đều với $a = -2\text{ m/s}^2$, đề hỏi quãng đường đi sau $8\text{ s}$. Học sinh thay thẳng $t = 8$ vào $d = v_0 t + \frac{1}{2} a t^2$ ra $16\text{ m}$ là sai hoàn toàn vì xe đã dừng hẳn tại $t = 5\text{ s}$ sau khi đi được $25\text{ m}$.
2. **Nhầm dấu giữa tốc độ chậm dần đều và chiều chuyển động.** Nhiều học sinh mặc định $a < 0$ là chậm dần đều. Thực tế chậm dần đều là $a \cdot v < 0$. Nếu vật đang đi theo chiều âm ($v < 0$) và tăng tốc theo chiều âm thì $a < 0$ vẫn là nhanh dần đều.
3. **Nhầm tốc độ trung bình với trung bình cộng hai tốc độ.** Khi vật đi nửa quãng đường đầu với $v_1$ và nửa quãng đường sau với $v_2$, tốc độ trung bình là $\frac{2v_1 v_2}{v_1 + v_2}$, không phải $\frac{v_1 + v_2}{2}$ (công thức trung bình cộng chỉ đúng khi bằng nhau về thời gian hoặc trong chuyển động biến đổi đều một chiều).
4. **Đổi đơn vị $\text{km/h}$ sang $\text{m/s}$ bị ngược nhân chia.** Học sinh hay nhân $3,6$ thay vì chia $3,6$, đặc biệt dưới áp lực thời gian thi trắc nghiệm.
5. **Bẫy vận tốc tức thời và độ dịch chuyển trên đồ thị $(v-t)$ khi cắt trục hoành.** Nếu $v(t)$ đổi dấu từ dương sang âm, diện tích hình tam giác dưới trục $Ot$ mang dấu âm khi tính độ dịch chuyển $d$ nhưng phải lấy trị tuyệt đối khi tính quãng đường $s$.
6. **Bẫy vận tốc chạm đất trong bài ném ngang.** Học sinh hay kết luận vận tốc chạm đất bằng $v_y = gt$ hoặc bằng $v_0$, quên tổng hợp hai thành phần vuông góc $v = \sqrt{v_0^2 + (gt)^2}$.
7. **Bẫy Phần II Đúng/Sai về đồ thị $(d-t)$ cong parabol.** Đề cho đồ thị $(d-t)$ và trộn lẫn với nhận định của đồ thị $(v-t)$ (ví dụ thấy đường thẳng nghiêng lên trên đồ thị $(d-t)$ rồi kết luận vật chuyển động nhanh dần đều, trong khi thực tế đó là chuyển động thẳng đều).

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Cặp khái niệm đối sánh đặt cạnh nhau.** Luôn trình bày Quãng đường bên cạnh Độ dịch chuyển, Tốc độ bên cạnh Vận tốc trong cùng một ví dụ chuyển động có quay đầu để học sinh tách bạch từ gốc.
2. **Tam giác chuyển đổi 3 đồ thị $(d-t) \leftrightarrow (v-t) \leftrightarrow (a-t)$.** Đặt 3 đồ thị xếp thẳng cột theo cùng trục thời gian $t$ giúp học sinh nhìn thấy ngay độ dốc của đồ thị trên chính là tung độ của đồ thị dưới, và diện tích của đồ thị dưới chính là độ biến thiên tung độ của đồ thị trên.
3. **Bảng 5 biến động học chọn công thức không cần đoán.** Mỗi phương trình trong 4 công thức chuyển động thẳng biến đổi đều khuyết đúng một đại lượng (công thức $v = v_0 + at$ khuyết $d$, công thức $v^2 - v_0^2 = 2ad$ khuyết $t$). Dạy học sinh gạch đại lượng không có trong đề để chọn ngay công thức đích.
4. **Phân rã hai trục độc lập trong chuyển động ném.** Trình bày song song hai cột Phương ngang $Ox$ (thẳng đều, $a_x = 0$) và Phương thẳng đứng $Oy$ (rơi tự do hoặc biến đổi đều, $a_y = g$) nối với nhau qua biến chung duy nhất là thời gian $t$.
5. **Tình huống thực tế có số liệu Việt Nam.** Dùng ví dụ tốc độ giới hạn cao tốc $120\text{ km/h}$, khoảng cách an toàn $100\text{ m}$ và thời gian phản xạ người lái $0,7\text{ s}$ để bài tập động học bám sát đời sống.

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer`: bảng GFM so sánh 4 công thức biến đổi đều và 2 trục chuyển động ném, alerts (`warning`, `tip`) để cảnh báo bẫy $t > t_{\text{dừng}}$.
- `StemMarkdownRenderer`: hỗ trợ đầy đủ vectơ `\vec{v}_{13}`, `\overrightarrow{AB}`, căn thức và phân số.
- `math-2d`: vẽ được đường parabol quỹ đạo ném ngang $y(x)$ tĩnh và vectơ vận tốc cộng tổng hợp cơ bản.
- `ParameterSandboxManipulative`: minh họa được quan hệ tuyến tính đơn giản $d = v \cdot t$ khi tốc độ cố định.

### Khối cần xây mới hoặc nâng cấp

1. **Khối fence mới `physics-motion-graph` (P0).** `math-2d` hiện tại không hỗ trợ đồ thị từng đoạn (piecewise), không tô màu diện tích dưới đường cong $(v-t)$ theo dấu âm dương và không đồng bộ con trỏ thời gian giữa nhiều đồ thị xếp chồng.

```physics-motion-graph
{
  "syncCursor": true,
  "tDomain": [0, 20],
  "panels": [
    {
      "axisY": "v (m/s)",
      "yDomain": [-10, 25],
      "segments": [
        { "t0": 0, "t1": 10, "expr": "2*t", "shadeArea": true, "areaLabel": "S1 = 100 m" },
        { "t0": 10, "t1": 15, "expr": "20", "shadeArea": true, "areaLabel": "S2 = 100 m" },
        { "t0": 15, "t1": 20, "expr": "20 - 4*(t-15)", "shadeArea": true, "areaLabel": "S3 = 50 m" }
      ]
    },
    {
      "axisY": "a (m/s^2)",
      "yDomain": [-5, 5],
      "segments": [
        { "t0": 0, "t1": 10, "expr": "2" },
        { "t0": 10, "t1": 15, "expr": "0" },
        { "t0": 15, "t1": 20, "expr": "-4" }
      ]
    }
  ]
}
```

2. **Khối MDC mới `::method-compare` (P0).** Hiển thị đối chiếu Đại số, Đồ thị hình thang $(v-t)$ và Hệ quy chiếu tương đối ngay trong cùng một khung thẻ có tab chuyển đổi.

```markdown
::method-compare{problem="tim-vmax-3-giai-doan"}
  :::tab{label="Đại số chuẩn"}
  Lập 3 phương trình $t_1, t_2, t_3$ và giải phương trình bậc hai theo $v_{\max}$.
  :::
  :::tab{label="Đồ thị v-t"}
  Tính trực tiếp diện tích hình thang $S = \frac{(T + t_2)v_{\max}}{2}$ và chặn $t_2 \ge 0$.
  :::
::
```

3. **Nâng cấp `ParameterSandboxManipulative` sang đa tham số phi tuyến (P1).** Cho phép học sinh kéo đồng thời thanh trượt độ cao $h$, vận tốc đầu $v_0$ và góc ném $\alpha$ để quan sát quỹ đạo parabol, tầm xa $L$ và vectơ vận tốc tiếp tuyến cập nhật ngay lập tức.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận bài tập tương tự cần sinh

- **Nhóm A (NB, 4 câu).** Phân biệt độ dịch chuyển với quãng đường, nhận dạng tính chất chuyển động từ đồ thị $(d-t)$ và $(v-t)$, xác định phương chiều gia tốc rơi tự do.
- **Nhóm B (TH, 5 câu).** Cộng vận tốc thuyền qua sông, tính gia tốc và quãng đường hãm phanh, tính tầm xa và thời gian bay ném ngang, đọc diện tích đồ thị $(v-t)$ không đổi chiều.
- **Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai).** Đồ thị $(v-t)$ cắt trục thời gian có 4 mệnh đề kiểm tra quãng đường, độ dịch chuyển, gia tốc từng đoạn và tốc độ trung bình; bài toán hai xe đuổi kịp trên cao tốc.
- **Nhóm D (VDC, 2 câu Phần III Trả lời ngắn).** Bài toán chuyển động 3 giai đoạn tối ưu thời gian, bài ném xiên qua vật cản hoặc rơi tự do kết hợp thời gian truyền âm thanh ngược từ đáy giếng lên tai người nghe.

### Liên kết các kỳ thi trọng điểm

- **THPT Quốc gia.** Tuy nội dung lớp 12 chiếm tỉ trọng chủ đạo, tư duy đồ thị và chuyển động ném ngang là nền trực tiếp cho bài chuyển động hạt mang điện trong điện trường đều (Vật lí 11) và các câu tích hợp liên lớp.
- **ĐGNL HSA, V-ACT và TSA.** Tần suất ra đề rất cao cho câu hỏi đọc đồ thị vận tốc thực tế (thang máy, tàu điện metro, phanh ô tô) và bài toán vận tốc tương đối, thường chiếm 2 đến 3 câu trong phần Khoa học tự nhiên.

## 8. Những điểm có thể đang bỏ sót

1. **Lệch nhịp giữa Toán 10 và Vật lí 10 đầu học kì I.** Học sinh học tổng hợp vận tốc và phân tích chuyển động ném ngay tháng 9 đến tháng 10 trong khi chương Vectơ và Hệ thức lượng trong tam giác bên Toán 10 có thể chưa học tới. Cần gắn thẻ `::formula-bridge` nhắc nhanh $\sin, \cos$ trong tam giác vuông và định lí cosin ngay trước bài cộng vận tốc.
2. **Sức cản không khí trong thí nghiệm thực tế và đề Đúng/Sai.** Lí thuyết ném ngang bỏ qua lực cản không khí, nhưng đề thi GDPT 2018 hay hỏi câu nhận định thực nghiệm: nếu có sức cản không khí thì tầm xa thực tế nhỏ hơn hay lớn hơn lí thuyết và quỹ đạo còn đối xứng không. Cần có mục so sánh quỹ đạo lí tưởng với quỹ đạo có lực cản.
3. **Kí hiệu không đồng nhất giữa các bộ SGK.** KNTT và CTST ưu tiên $d$ cho độ dịch chuyển và $v_0, v$ cho vận tốc, trong khi nhiều đề luyện thi cũ vẫn dùng $s, x, \Delta x$. Ahademy cần ghi chú quy ước kí hiệu ở đầu chương và chấp nhận cách gọi tương đương khi giải thích.
4. **Đọc đồ thị nhỏ trên điện thoại.** Đồ thị $(v-t)$ có lưới ô vuông nhỏ rất khó đếm chính xác tọa độ giao điểm trên màn hình 375px. Khối `physics-motion-graph` cần hỗ trợ chạm phóng to (pinch-to-zoom) và hiển thị nhãn tọa độ rõ tại các điểm gãy khúc.
5. **Bài toán thực hành đo tốc độ bằng cổng quang điện và đồng hồ hiện số.** Phần này có trong cả 3 bộ SGK nhưng học sinh tự học ở nhà rất hay bỏ qua cách cài đặt chế độ `MODE A`, `MODE B`, `MODE A+B`, `MODE A<->B` trên đồng hồ đo thời gian hiện số. Đề thi học kì và Phần II Đúng/Sai rất hay hỏi ý nghĩa của từng chế độ đo này.
