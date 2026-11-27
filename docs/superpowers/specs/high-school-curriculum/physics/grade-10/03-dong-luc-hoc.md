---
topicId: phys-10-ch3-dynamics
subject: physics
grade: 10
chapterNumber: 3
title: Động lực học
gdpt2018Textbooks:
  - ket-noi-tri-thuc
  - chan-troi-sang-tao
  - canh-dieu
examWeight:
  thptQuocGia: medium
  hocKy: high
  dgnl: high
estimatedStudyHours: 18
prerequisites:
  - phys-10-ch2-kinematics
  - math-10-vectors-trigonometry
unlocks:
  - phys-10-ch4-work-energy-power
  - phys-10-ch5-momentum
  - phys-10-ch6-circular-motion-deformation
  - phys-11-ch1-oscillations
  - phys-11-ch3-electric-field
  - phys-12-ch3-magnetic-field-induction
---

# Động lực học

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản

Nếu động học mô tả chuyển động diễn ra ra sao, động lực học giải thích vì sao chuyển động đó thay đổi. Trái tim của toàn bộ cơ học cổ điển nằm ở nhận thức phản trực giác của Newton: lực không cần thiết để duy trì vận tốc, lực chỉ cần thiết để làm thay đổi vận tốc (tạo ra gia tốc). Khi mọi lực tác dụng lên vật cân bằng nhau, vật giữ nguyên trạng thái đứng yên hoặc chuyển động thẳng đều.

Giải thích dễ hiểu: khi bạn đẩy một thùng gỗ trượt đều trên sàn nhà, bạn vẫn phải đẩy liên tục không phải vì chuyển động cần lực, mà vì lực đẩy của bạn đang triệt tiêu vừa khít lực ma sát của mặt sàn để hợp lực bằng không. Ngoài vũ trụ không có ma sát, một cái đẩy nhẹ duy nhất đủ khiến vệ tinh trôi thẳng đều mãi mãi. Mở rộng cho vật rắn có kích thước, lực tác dụng lệch khỏi trục quay còn tạo ra tác dụng làm quay đo bằng moment lực $M = F \cdot d$.

### Móc nối thực tế

Hệ thống phanh chống bó cứng ABS trên ô tô giữ cho bánh xe không trượt lết để tận dụng lực ma sát nghỉ cực đại (luôn lớn hơn ma sát trượt), rút ngắn quãng đường dừng xe. Các cầu treo dây văng và cần cẩu xây dựng được thiết kế dựa trên quy tắc cân bằng lực và cân bằng moment lực để chống lật. Trong hàng hải và thủy lực, lực đẩy Archimedes và áp suất chất lỏng quyết định mức mớn nước an toàn của tàu chở hàng.

### Khác biệt giữa ba bộ sách giáo khoa GDPT 2018

- **Kết nối tri thức với cuộc sống (KNTT).** Tách thành 10 bài chi tiết từ Tổng hợp và phân tích lực, Ba định luật Newton, Trọng lực và lực căng, Lực ma sát, Lực cản và lực nâng (trong chất lưu), Thực hành tổng hợp lực, đến Moment lực và cân bằng của vật rắn. Lực đẩy Archimedes và áp suất chất lưu được đặt trong bài Lực cản và lực nâng (và phần mở rộng).
- **Chân trời sáng tạo (CTST).** Gom thành 6 bài trong Chủ đề Động lực học (Tổng hợp lực, Ba định luật Newton, Một số lực trong thực tiễn, Moment lực và điều kiện cân bằng, Áp suất chất lỏng và lực đẩy Archimedes đặt lồng ghép trong bài Một số lực). Sách nhấn mạnh rõ phân biệt trọng lượng với trọng lực và thí nghiệm cân bằng lực đồng quy bằng lực kế.
- **Cánh diều (CD).** Trình bày Chủ đề 2 Lực và chuyển động gồm 7 bài, trong đó đưa bài Chuyển động của vật bị ném vào ngay sau Ba định luật Newton để nhấn mạnh bản chất động lực học (vật chỉ chịu trọng lực), đồng thời có bài riêng về Áp suất chất lỏng và khối lượng riêng.

### Hệ đơn vị SI và quy chuẩn kí hiệu

- Lực $F$, trọng lực $P$, phản lực $N$, lực căng $T$, lực ma sát $F_{\text{ms}}$, lực đẩy Archimedes $F_A$: niutơn ($\text{N}$, với $1\text{ N} = 1\text{ kg}\cdot\text{m/s}^2$).
- Hệ số ma sát $\mu$ ($\mu_t$ cho ma sát trượt, $\mu_n$ cho ma sát nghỉ): không thứ nguyên.
- Moment lực $M$: niutơn mét ($\text{N}\cdot\text{m}$), cánh tay đòn $d$: mét ($\text{m}$).
- Khối lượng riêng $\rho$: $\text{kg/m}^3$; áp suất $p$: pascan ($\text{Pa} = \text{N/m}^2$).

### Mục tiêu năng lực cần đạt

1. Vẽ đúng và đủ sơ đồ phân tích lực (Free-Body Diagram) cho vật trên mặt ngang, mặt phẳng nghiêng, vật treo dây và hệ hai vật nối qua ròng rọc.
2. Giải thích bản chất quán tính, định luật II Newton $\vec{a} = \frac{\vec{F}_{\text{hl}}}{m}$ và cặp lực trực đối của định luật III Newton (đặt lên hai vật khác nhau, không triệt tiêu nhau).
3. Tính chính xác lực ma sát trượt, lực ma sát nghỉ (không áp dụng nhầm công thức $\mu N$ cho mọi trường hợp ma sát nghỉ), lực căng dây, lực cản chất lưu và lực đẩy Archimedes.
4. Vận dụng quy tắc tổng hợp lực song song, moment lực và hai điều kiện cân bằng tổng quát của vật rắn ($\sum \vec{F} = \vec{0}$ và $\sum M_{\text{thuận}} = \sum M_{\text{ngược}}$).

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Tổng hợp, phân tích lực và cân bằng chất điểm

- **Dạng 1.1. Tổng hợp hai lực đồng quy và tìm góc hợp bởi hai lực (Mức độ NB, TH).** Dấu hiệu nhận biết: biết độ lớn $F_1, F_2$ và góc $\alpha$, hoặc biết hợp lực $F$ thỏa bất đẳng thức $|F_1 - F_2| \le F \le F_1 + F_2$.
- **Dạng 1.2. Cân bằng vật chịu ba lực không song song (Mức độ TH, VD).** Dấu hiệu nhận biết: đèn treo bằng hai dây tạo góc khác nhau với trần nhà, quả cầu tựa vào tường thẳng đứng và dây treo, vật nằm yên trên mặt phẳng nghiêng nhờ dây giữ.

### Dạng 2. Bài toán định luật II Newton cho một vật

- **Dạng 2.1. Chuyển động trên mặt phẳng ngang có lực kéo ngang hoặc kéo xiên (Mức độ NB, TH, VD).** Dấu hiệu nhận biết: lực kéo hợp với phương ngang góc $\alpha$ làm thay đổi phản lực $N = P - F\sin\alpha$ (kéo chếch lên) hoặc $N = P + F\sin\alpha$ (đẩy chếch xuống), kéo theo thay đổi lực ma sát trượt.
- **Dạng 2.2. Chuyển động trên mặt phẳng nghiêng góc $\alpha$ (Mức độ TH, VD).** Dấu hiệu nhận biết: vật trượt xuống dốc không ma sát hoặc có ma sát, hoặc kéo vật lên dốc với lực song song mặt phẳng nghiêng hoặc nằm ngang.
- **Dạng 2.3. Chuyển động trong thang máy và trạng thái tăng trọng, giảm trọng (Mức độ VD).** Dấu hiệu nhận biết: người đứng trên cân lò xo đặt trong thang máy đi lên nhanh dần đều, chậm dần đều, hoặc đứt cáp rơi tự do.
- **Dạng 2.4. Phân biệt ma sát nghỉ và ma sát trượt khi tăng dần lực kéo (Mức độ VD).** Dấu hiệu nhận biết: đề cho lực kéo $F$ tăng dần theo thời gian hoặc cho nhiều giá trị $F$ khác nhau và hỏi lực ma sát tác dụng lên vật (nếu $F \le \mu_n N$ thì $F_{\text{ms}} = F$, vật chưa trượt).

### Dạng 3. Bài toán hệ nhiều vật nối dây và chồng lên nhau

- **Dạng 3.1. Hệ hai vật kéo trên mặt ngang hoặc qua ròng rọc cố định (Mức độ VD).** Dấu hiệu nhận biết: máy Atwood hai vật treo hai bên ròng rọc, một vật trên bàn nối dây qua ròng rọc với vật treo thẳng đứng, hỏi gia tốc hệ, lực căng dây $T$ và áp lực lên trục ròng rọc.
- **Dạng 3.2. Hệ hai vật chồng lên nhau có ma sát ở mặt tiếp xúc (Mức độ VDC).** Dấu hiệu nhận biết: vật $m_1$ đặt trên tấm ván $m_2$, kéo $m_1$ hoặc $m_2$, hỏi lực kéo cực đại để hai vật không trượt lên nhau hoặc gia tốc riêng của từng vật khi đã trượt.
- **Dạng 3.3. Hệ vật trên mặt phẳng nghiêng nối qua ròng rọc hoặc ròng rọc động (Mức độ VDC).** Dấu hiệu nhận biết: hai vật đặt trên hai mặt dốc hoặc dây vắt qua ròng rọc động khiến quan hệ gia tốc $a_1 = 2a_2$.

### Dạng 4. Lực cản chất lưu, áp suất thủy tĩnh và lực đẩy Archimedes

- **Dạng 4.1. Chuyển động rơi trong chất lưu có lực cản và vận tốc giới hạn (Mức độ TH, VD).** Dấu hiệu nhận biết: vận động viên nhảy dù hoặc viên bi rơi trong dầu, lực cản tăng theo vận tốc cho tới khi cân bằng trọng lực tạo vận tốc giới hạn không đổi.
- **Dạng 4.2. Áp suất chất lỏng, bình thông nhau và lực đẩy Archimedes (Mức độ TH, VD).** Dấu hiệu nhận biết: tính áp suất tại độ sâu $h$ theo $p = p_0 + \rho g h$, bài toán khối gỗ nổi ở mặt phân cách hai chất lỏng không hòa tan, hoặc đo khối lượng riêng vật rắn bằng lực kế trong không khí và trong nước.

### Dạng 5. Moment lực, ngẫu lực và cân bằng vật rắn

- **Dạng 5.1. Tính moment lực, hợp lực song song và quy tắc thanh đòn (Mức độ NB, TH).** Dấu hiệu nhận biết: đòn gánh mang hai thúng hàng, thanh đồng chất tựa lên hai gối đỡ, tìm vị trí điểm đặt hợp lực và áp lực lên mỗi gối tựa.
- **Dạng 5.2. Cân bằng vật rắn tựa tường hoặc treo dây có trục quay chọn tự do (Mức độ VD, VDC).** Dấu hiệu nhận biết: thang tựa vào tường nhẵn và sàn có ma sát, thanh gỗ gắn bản lề ở tường và giữ ngang bằng dây nghiêng, điều kiện để thang không trượt hoặc thanh không bị lật.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu mức VD đến VDC:** Một chiếc thang đồng chất khối lượng $m = 20\text{ kg}$, chiều dài $L = 4\text{ m}$ tựa vào một bức tường thẳng đứng nhẵn (không ma sát) và chân thang đặt trên sàn ngang có hệ số ma sát nghỉ $\mu$. Lấy $g = 10\text{ m/s}^2$. Tìm góc nghiêng nhỏ nhất $\alpha_{\min}$ giữa thang và sàn để thang đứng yên mà không bị trượt, biết $\mu = 0,5$.

### Cách 1. Phương pháp cân bằng chuẩn chọn trục quay tại chân thang

- **Các bước thực hiện:** Phân tích 4 lực tác dụng lên thang: trọng lực $\vec{P}$ đặt tại trung điểm, phản lực pháp tuyến $\vec{N}_1$ và lực ma sát nghỉ $\vec{F}_{\text{ms}}$ tại chân thang $A$, phản lực ngang $\vec{N}_2$ từ tường tại đầu thang $B$.
  Điều kiện cân bằng lực theo hai trục ngang và dọc cho $N_1 = P = mg$ và $N_2 = F_{\text{ms}}$.
  Chọn trục quay đi qua chân thang $A$ để triệt tiêu ngay moment của hai ẩn lực $\vec{N}_1$ và $\vec{F}_{\text{ms}}$:
$$M_P = M_{N_2} \Rightarrow P \cdot \frac{L}{2}\cos\alpha = N_2 \cdot L\sin\alpha \Rightarrow N_2 = \frac{P}{2\tan\alpha}$$
  Để thang không trượt, cần $F_{\text{ms}} = N_2 \le \mu N_1 = \mu P$, suy ra $\frac{1}{2\tan\alpha} \le \mu \Rightarrow \tan\alpha \ge \frac{1}{2\mu} = 1 \Rightarrow \alpha_{\min} = 45^\circ$.
- **Khi nào dùng:** Mọi bài toán cân bằng vật rắn có điểm tập trung nhiều ẩn lực chưa biết (chân thang, bản lề, khớp nối).
- **Ưu điểm:** Giảm tối đa số ẩn trong phương trình moment, tính toán gọn và tường minh.
- **Giới hạn dễ sai:** Học sinh thường lấy nhầm cánh tay đòn $\sin\alpha$ thay cho $\cos\alpha$ khi hạ đường vuông góc từ trục quay xuống giá của lực.

### Cách 2. Phương pháp đồng quy của ba lực (gộp phản lực toàn phần tại sàn)

- **Các bước thực hiện:** Gộp $\vec{N}_1$ và $\vec{F}_{\text{ms}}$ tại chân thang thành một phản lực toàn phần duy nhất $\vec{R}_1$ nghiêng với phương thẳng đứng một góc $\varphi$ thỏa $\tan\varphi = \frac{F_{\text{ms}}}{N_1} \le \mu$. Khi đó thang chỉ còn chịu 3 lực không song song là $\vec{P}$, $\vec{N}_2$ và $\vec{R}_1$. Ba lực này bắt buộc đồng quy tại một điểm $I$ (giao của đường thẳng đứng qua trung điểm $G$ và đường ngang qua đầu thang $B$). Xét tam giác vuông hình học tạo bởi $A, I$ và hình chiếu của $I$ trên sàn: cạnh đứng dài $L\sin\alpha$, cạnh ngang dài $\frac{L}{2}\cos\alpha$. Do đó $\tan\varphi = \frac{\frac{L}{2}\cos\alpha}{L\sin\alpha} = \frac{1}{2\tan\alpha} \le \mu \Rightarrow \tan\alpha \ge \frac{1}{2\mu}$.
- **Khi nào dùng:** Khi cần hiểu sâu hình học cân bằng hoặc khi đề cho hình vẽ yêu cầu xác định phương của phản lực bản lề mà không cần tính độ lớn từng thành phần.
- **Ưu điểm:** Không cần viết phương trình moment dài dòng, thấy ngay bản chất nón ma sát.
- **Giới hạn dễ sai:** Chỉ áp dụng được khi quy hệ lực về đúng 3 lực đồng phẳng. Nếu có thêm người trèo lên thang làm phát sinh lực thứ tư không cùng giá với $\vec{P}$, phải quay lại Cách 1.

### Cách 3. Phương pháp hệ quy chiếu gắn với vật và xét hệ (minh họa cho bài hệ hai vật nối dây)

- **Ý tưởng cốt lõi:** Với hệ hai vật $m_1, m_2$ nối bằng dây không giãn qua ròng rọc lí tưởng, thay vì giải hệ 2 phương trình tách rời để tìm $a$ và $T$, bước 1 "duỗi thẳng" hệ làm một vật chung khối lượng $m_1 + m_2$ chịu ngoại lực kéo dọc dây để viết trong 1 dòng $a = \frac{\sum F_{\text{kéo}} - \sum F_{\text{cản}}}{m_1 + m_2}$ (vì hai lực căng dây $T$ là nội lực triệt tiêu nhau). Bước 2 mới tách riêng vật đơn giản hơn để tính $T$.
- **Khi nào dùng:** Mọi hệ vật chuyển động cùng độ lớn gia tốc nối bằng dây không giãn hoặc đẩy sát nhau.
- **Ưu điểm:** Tốc độ giải nhanh gấp đôi và tránh nhầm dấu khi khử $T$.
- **Giới hạn dễ sai:** Nếu có ròng rọc động làm $a_1 \ne a_2$ hoặc dây bị chùng ($T < 0$), không được duỗi hệ theo cách cộng khối lượng trực tiếp mà phải tách từng vật.

## 4. Các bẫy đề thi kinh điển

1. **Nhầm cặp lực cân bằng với cặp lực tương tác (Định luật III Newton).** Trọng lực $\vec{P}$ (Trái Đất hút quyển sách) và phản lực $\vec{N}$ (mặt bàn đẩy quyển sách) cùng đặt lên quyển sách nên là cặp lực cân bằng, không phải cặp lực và phản lực. Phản lực của $\vec{P}$ là lực quyển sách hút ngược lại Trái Đất.
2. **Mặc định phản lực luôn bằng trọng lượng $N = mg$.** Khi kéo vật chếch lên góc $\alpha$, $N = mg - F\sin\alpha < mg$. Khi đặt vật trên mặt phẳng nghiêng, $N = mg\cos\alpha$. Sai $N$ kéo theo sai luôn lực ma sát trượt $F_{\text{ms}} = \mu N$.
3. **Áp dụng bừa công thức $F_{\text{ms}} = \mu N$ cho vật đang đứng yên.** Nếu vật khối lượng $2\text{ kg}$ đặt trên sàn có $\mu = 0,4$ (tức $F_{\text{ms max}} = 8\text{ N}$) nhưng lực kéo ngang chỉ $5\text{ N}$, lực ma sát nghỉ bằng đúng $5\text{ N}$, không phải $8\text{ N}$.
4. **Chiếu sai hai thành phần trọng lực trên mặt phẳng nghiêng.** Học sinh rất hay viết nhầm $P_x = P\cos\alpha$ và $P_y = P\sin\alpha$. Cần kiểm tra giới hạn nhanh: khi góc dốc $\alpha \to 0^\circ$ (mặt ngang), thành phần kéo trượt $P_x$ phải tiến về $0$, nên chắc chắn $P_x = P\sin\alpha$ và $P_y = P\cos\alpha$.
5. **Bẫy cánh tay đòn của moment lực.** Cánh tay đòn $d$ là khoảng cách vuông góc từ trục quay đến giá của lực, không phải khoảng cách từ trục quay đến điểm đặt của lực.
6. **Quên chiều lực ma sát khi vật trượt lên dốc so với trượt xuống dốc.** Khi vật được ném trượt lên dốc, trọng lực thành phần $P_x$ và lực ma sát $F_{\text{ms}}$ cùng hướng xuống dốc nên gia tốc có độ lớn $g(\sin\alpha + \mu\cos\alpha)$. Khi vật trượt xuống dốc, ma sát hướng lên dốc nên gia tốc giảm còn $g(\sin\alpha - \mu\cos\alpha)$.
7. **Bẫy Phần II Đúng/Sai về định luật I và II Newton.** Các mệnh đề gài ngôn ngữ như "Hợp lực luôn cùng chiều với vận tốc" (Sai, hợp lực cùng chiều với gia tốc $\vec{a}$, không nhất thiết cùng chiều $\vec{v}$) hoặc "Vật đang chuyển động chắc chắn đang chịu lực đẩy hướng theo chiều chuyển động" (Sai, vi phạm định luật I Newton).

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Quy trình 4 bước giải mọi bài động lực học đóng khung cố định.** Bước 1 chọn vật khảo sát và vẽ sơ đồ lực tách biệt (FBD), bước 2 chọn hệ trục $Oxy$ sao cho $Ox$ trùng phương gia tốc, bước 3 chiếu phương trình vectơ $\sum \vec{F} = m\vec{a}$ lên hai trục, bước 4 giải ẩn và kiểm tra nghiệm giới hạn ($\alpha = 0$, $\mu = 0$).
2. **Sơ đồ lực có màu mã hóa nhất quán toàn khóa học.** Dùng một bảng màu chuẩn xuyên suốt lớp 10 đến 12: trọng lực một màu, phản lực và lực căng một màu, lực ma sát một màu, vectơ gia tốc $\vec{a}$ vẽ tách bên cạnh vật bằng mũi tên nét đôi để học sinh không bao giờ vẽ nhầm $m\vec{a}$ thành một lực tác dụng lên vật.
3. **Thẻ kiểm tra nhanh ranh giới ma sát nghỉ và ma sát trượt.** Vẽ đồ thị độ lớn $F_{\text{ms}}$ theo lực kéo $F_{\text{kéo}}$ (đoạn nghiêng $45^\circ$ ứng với ma sát nghỉ, đỉnh cực đại $F_{\text{msn max}}$, sau đó hạ nhẹ sang đoạn nằm ngang ma sát trượt).
4. **Đặt bài tập kiểm tra góc giới hạn ngay sau mỗi công thức.** Luôn đặt một câu hỏi nhanh kiểu "Nếu góc nghiêng $\alpha = 0^\circ$ thì công thức em vừa rút ra có khớp với mặt phẳng ngang không?" để rèn thói quen tự soát lỗi đại số.

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer`: danh sách các bước quy trình 4 bước, bảng GFM tổng hợp đặc điểm 5 loại lực cơ học (điểm đặt, phương, chiều, công thức độ lớn), alerts cảnh báo bẫy $N \ne P$.
- `StemMarkdownRenderer`: hỗ trợ vectơ lực `\vec{P}`, `\vec{N}`, `\vec{F}_{\text{ms}}`, tổng sigma `\sum \vec{F}` và hệ phương trình `cases`.
- `BalanceScaleManipulative`: hỗ trợ tốt cho phần mở đầu trực quan về cân bằng moment lực trên đòn bẩy đơn giản.
- `LogicTileSorterManipulative`: dùng để phân loại cặp lực cân bằng so với cặp lực trực đối (định luật III Newton).

### Khối cần xây mới hoặc nâng cấp

1. **Khối fence mới `physics-fbd` (P0, ưu tiên cao nhất cho toàn bộ Cơ học 10).** `math-2d` chỉ vẽ vectơ trên trục tọa độ chung, không biểu diễn được hình khối vật đặt trên mặt phẳng nghiêng, ròng rọc, dây căng, ký hiệu góc vuông cánh tay đòn và chế độ bật tắt phân tích thành phần $P_x, P_y$.

```physics-fbd
{
  "scene": "inclined_plane",
  "angleDeg": 30,
  "body": { "label": "m", "shape": "box" },
  "axes": { "origin": "center", "xDir": "down_slope", "yDir": "normal_up" },
  "forces": [
    { "id": "P", "label": "\\vec{P}", "dirDeg": -90, "length": 1.0, "decompose": ["Px", "Py"] },
    { "id": "N", "label": "\\vec{N}", "dirDeg": 60, "length": 0.866 },
    { "id": "Fms", "label": "\\vec{F}_{ms}", "dirDeg": 150, "length": 0.3 }
  ],
  "acceleration": { "label": "\\vec{a}", "dirDeg": -30, "placedOutsideBody": true }
}
```

2. **Khối fence mới `physics-fbd` chế độ vật rắn có trục quay (P1).** Mở rộng `physics-fbd` thêm `scene: "rigid_bar_ladder"` có hiển thị trục quay $O$, đường nét đứt kéo dài giá của lực và ký hiệu vuông góc cho cánh tay đòn $d$.
3. **Khối MDC mới `::step-walkthrough` (P0).** Cho phép học sinh tự vẽ FBD ra giấy rồi bấm mở từng bước (Bước 1 kiểm tra đủ lực, Bước 2 chiếu trục $Ox$, Bước 3 chiếu trục $Oy$, Bước 4 rút công thức gia tốc).
4. **Nâng cấp `ParameterSandboxManipulative` (P1).** Cho phép kéo góc nghiêng $\alpha$ từ $0^\circ$ đến $60^\circ$ và hệ số ma sát $\mu$ để quan sát trực tiếp khi nào $P\sin\alpha$ thắng được $\mu P\cos\alpha$ làm vật bắt đầu trượt.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận bài tập tương tự cần sinh

- **Nhóm A (NB, 4 câu).** Ý nghĩa quán tính, phân biệt cặp lực cân bằng và lực tương tác, điều kiện cân bằng lực và moment, công thức áp suất thủy tĩnh.
- **Nhóm B (TH, 5 câu).** Tổng hợp 2 lực đồng quy, tính gia tốc vật kéo ngang có ma sát, tính phản lực trên mặt phẳng nghiêng, tính lực đẩy Archimedes khi vật nhúng chìm hoàn toàn hoặc nổi một phần, tính moment lực của thanh nhẹ.
- **Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai).** Kéo vật bằng lực xiên góc $\alpha$ kèm 4 nhận định (chiếu $N$, kiểm tra vật đã trượt chưa, tính gia tốc, tính quãng đường đi trong 3 giây); bài toán thang máy hoặc hai vật nối qua ròng rọc.
- **Nhóm D (VDC, 2 câu Phần III Trả lời ngắn).** Tìm góc kéo tối ưu $\alpha$ để lực kéo nhỏ nhất giúp vật trượt đều trên sàn có ma sát ($\tan\alpha = \mu$), bài toán hai vật chồng lên nhau trượt tương đối hoặc thang tựa tường tìm $\alpha_{\min}$.

### Liên kết các kỳ thi trọng điểm

- **THPT Quốc gia.** Trực tiếp là nền tảng bắt buộc cho Vật lí 11 (lực điện trường kết hợp cân bằng con lắc đơn) và Vật lí 12 (cân bằng thanh dẫn mang dòng điện trong từ trường đặt trên hai ray nghiêng, lực ép của chất khí lên pít-tông có ma sát hoặc có lò xo).
- **ĐGNL HSA, V-ACT và TSA.** Rất chuộng các câu hỏi phân tích lực trong thực tế (người đi xe đạp vào cua, thùng hàng trên xe tải phanh gấp, thuyền chở hàng đi từ sông ra biển thay đổi mức chìm).

## 8. Những điểm có thể đang bỏ sót

1. **Vật lí 12 cần lại kỹ năng cân bằng lực của lớp 10 rất nhiều.** Các bài khó của chương Khí lí tưởng (pít-tông chuyển động có khối lượng đặt thẳng đứng hoặc nghiêng) và chương Từ trường (đoạn dây dẫn cân bằng trên hai thanh ray nghiêng trong từ trường) thực chất là bài Động lực học lớp 10 gắn thêm lực khí áp hoặc lực từ. Cần gắn thẻ `unlocks` rõ ràng để khi học sinh lớp 12 làm sai bước chiếu lực có thể mở ngay thẻ ôn lại FBD lớp 10.
2. **Nhầm lẫn ngôn ngữ "trọng lượng" và "trọng lực" trong SGK mới.** GDPT 2018 định nghĩa trọng lượng là độ lớn của trọng lực tác dụng lên vật, nhưng trong thang máy tăng tốc lại xuất hiện khái niệm trọng lượng biểu kiến (số chỉ của cân hay lực căng dây treo). Bài học cần giải thích rõ hai thuật ngữ này để tránh học sinh tranh cãi khi làm đề tham khảo.
3. **Bỏ qua vai trò của thí nghiệm lực đẩy Archimedes và áp suất khí quyển.** Dù áp suất chất lỏng nằm ở lớp 10, chương Khí lí tưởng lớp 12 dùng lại trực tiếp công thức $p = p_0 + \rho g h$ (cột thủy ngân trong ống Torricelli, ống chữ U). Nên đặt sẵn một mục nhỏ chuyên về đơn vị $\text{mmHg}$ và đổi áp suất cột chất lỏng sang $\text{Pa}$ ngay cuối chương này.
4. **Trình diễn mũi tên vectơ trên màn hình nhỏ dễ bị chồng chữ.** Trên màn hình điện thoại, khi vẽ đồng thời $\vec{P}, \vec{P}_x, \vec{P}_y, \vec{N}, \vec{F}_{\text{ms}}$ lên cùng một khối hộp, các nhãn rất dễ đè lên nhau. Khối `physics-fbd` cần có nút bật tắt lớp "Chỉ hiện lực thật" và "Hiện thêm thành phần chiếu" để học sinh nhìn thoáng mắt.
5. **Tác dụng làm quay và điều kiện không bị lật.** Nhiều tài liệu chỉ tập trung vào thanh gỗ có trục quay cố định mà quên dạng bài thực tế rất hay thi ĐGNL là đẩy một tủ lạnh hoặc khối hộp chữ nhật đặt trên sàn xem vật bị trượt trước hay bị lật quanh cạnh đáy trước.
