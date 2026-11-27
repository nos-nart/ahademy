---
topicId: phys-10-ch4-work-energy-power
subject: physics
grade: 10
chapterNumber: 4
title: Công, năng lượng và công suất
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
  - phys-10-ch2-kinematics
  - phys-10-ch3-dynamics
unlocks:
  - phys-10-ch5-momentum
  - phys-10-ch6-circular-motion-deformation
  - phys-11-ch1-oscillations
  - phys-11-ch3-electric-field
  - phys-12-ch1-thermal-physics
  - phys-12-ch4-nuclear-physics
---

# Công, năng lượng và công suất

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản

Nếu định luật II Newton theo dõi chuyển động ở từng khoảnh khắc bằng vectơ lực và gia tốc, năng lượng là quyển sổ kế toán của tự nhiên. Công cơ học không phải một dạng năng lượng tồn tại trong vật mà là quá trình chuyển hóa năng lượng giữa các vật thông qua lực tác dụng khi vật dịch chuyển. Khi một lực sinh công dương lên vật, nó đang nạp năng lượng vào vật; khi sinh công âm, nó đang rút năng lượng ra khỏi vật.

Giải thích dễ hiểu: hãy coi động năng và thế năng như hai ngăn trong cùng một chiếc ví tiền (cơ năng). Khi một quả bóng lăn xuống đồi không ma sát, tiền từ ngăn thế năng chảy sang ngăn động năng nhưng tổng tiền trong ví không đổi. Khi có lực ma sát, lực cản giống như thuế giao dịch rút bớt tiền ra khỏi ví và biến phần hụt đó thành nhiệt lượng làm ấm mặt đường. Công suất cho biết tốc độ tiêu tiền hay nạp tiền nhanh cỡ nào trong mỗi giây, chứ không phải tổng số tiền lớn hay nhỏ.

### Móc nối thực tế

Xe điện sử dụng phanh tái sinh (regenerative braking) biến động năng của xe đang chạy ngược về năng lượng điện nạp lại vào pin, thay vì tiêu tán toàn bộ thành nhiệt ở má phanh. Nhà máy thủy điện tích năng bơm nước lên hồ cao vào giờ thấp điểm để tích trữ thế năng trọng trường, rồi xả nước xuống làm quay tua-bin vào giờ cao điểm. Hiệu suất động cơ nhiệt và pin mặt trời là chỉ số cốt lõi khi đánh giá lãng phí năng lượng trong kỹ thuật.

### Khác biệt giữa ba bộ sách giáo khoa GDPT 2018

- **Kết nối tri thức với cuộc sống (KNTT).** Tách thành 5 bài trong Chương IV gồm Năng lượng và công cơ học, Công suất, Động năng và thế năng cùng sự chuyển hóa năng lượng, Cơ năng và định luật bảo toàn cơ năng, Hiệu suất. Định lí động năng được trình bày rõ ngay trong bài Động năng và gắn liền với công của hợp lực.
- **Chân trời sáng tạo (CTST).** Trình bày trong Chương 6 Công và năng lượng gồm 3 bài lớn (Công cơ học và năng lượng, Bảo toàn và chuyển hóa năng lượng, Công suất và hiệu suất). Sách đưa góc nhìn chuyển hóa đa dạng năng lượng (cơ, nhiệt, điện, quang) gắn với bối cảnh năng lượng tái tạo ngay từ đầu chương.
- **Cánh diều (CD).** Gom trong Chủ đề 3 Công, năng lượng và công suất gồm 4 bài (Công cơ học, Cơ năng, Bảo toàn cơ năng và Định luật bảo toàn năng lượng, Công suất và hiệu suất), nhấn mạnh mối liên hệ giữa công của lực không đổi với công suất tức thời $P = F \cdot v \cos\alpha$.

### Hệ đơn vị SI và quy chuẩn kí hiệu

- Công $A$, động năng $W_{\text{đ}}$, thế năng $W_{\text{t}}$, cơ năng $W$: jun ($\text{J}$, với $1\text{ J} = 1\text{ N}\cdot\text{m} = 1\text{ kg}\cdot\text{m}^2/\text{s}^2$). Đơn vị điện năng thường gặp $1\text{ kWh} = 3,6 \cdot 10^6\text{ J}$.
- Công suất $\mathcal{P}$ (viết rõ $\mathcal{P}$ hoặc $P_{\text{cs}}$ để tránh nhầm với trọng lực $P$ và áp suất $p$): oát ($\text{W} = \text{J/s}$), cùng đơn vị mã lực $1\text{ HP} \approx 746\text{ W}$ (hoặc $736\text{ W}$ theo chuẩn CV nếu đề nêu rõ).
- Hiệu suất $H$: không thứ nguyên, viết dưới dạng số thập phân $0 < H \le 1$ hoặc phần trăm $H\%$.

### Mục tiêu năng lực cần đạt

1. Tính chính xác công của lực không đổi $A = F \cdot s \cdot \cos\alpha$ và công của lực biến đổi tuyến tính theo diện tích dưới đồ thị $(F-s)$.
2. Phân biệt công phát động ($0 \le \alpha < 90^\circ$), công cản ($90^\circ < \alpha \le 180^\circ$) và lực không sinh công ($\alpha = 90^\circ$).
3. Vận dụng linh hoạt định lí động năng $W_{\text{đ}2} - W_{\text{đ}1} = A_{\text{hl}}$ và định luật bảo toàn cơ năng (hoặc biến thiên cơ năng khi có lực không thế như ma sát, lực cản, lực kéo ngoài).
4. Tính công suất trung bình, công suất tức thời $\mathcal{P} = \vec{F}\cdot\vec{v}$ và hiệu suất trong các hệ cơ khí, máy bơm nước, thang cuốn và động cơ ô tô.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Công cơ học của lực không đổi và lực biến đổi

- **Dạng 1.1. Tính công của từng lực thành phần (trọng lực, lực kéo, ma sát, phản lực) (Mức độ NB, TH).** Dấu hiệu nhận biết: vật trượt trên mặt ngang hoặc mặt phẳng nghiêng một đoạn $s$, yêu cầu tính công riêng của từng lực và công tổng cộng.
- **Dạng 1.2. Tính công từ đồ thị lực theo độ dịch chuyển $(F-s)$ (Mức độ TH, VD).** Dấu hiệu nhận biết: lực kéo không đều hoặc lực đàn hồi lò xo $F = kx$, bài cho đồ thị $(F-s)$ dạng tam giác hoặc hình thang.

### Dạng 2. Công suất và hiệu suất cơ học

- **Dạng 2.1. Công suất trung bình và công suất tức thời (Mức độ NB, TH).** Dấu hiệu nhận biết: cần cẩu nâng vật lên đều, ô tô chạy đều trên đường ngang hoặc lên dốc với vận tốc $v$ biết lực cản $F_c$, hỏi công suất động cơ $\mathcal{P} = F \cdot v$.
- **Dạng 2.2. Bài toán công suất không đổi khi xe tăng tốc và tìm vận tốc cực đại (Mức độ VD).** Dấu hiệu nhận biết: động cơ hoạt động ở công suất định mức $\mathcal{P}$ không đổi, lực kéo giảm dần khi vận tốc tăng $F = \frac{\mathcal{P}}{v}$ cho tới khi $F = F_c$ tại $v_{\max}$.
- **Dạng 2.3. Hiệu suất máy cơ đơn giản, mặt phẳng nghiêng và máy bơm nước (Mức độ TH, VD).** Dấu hiệu nhận biết: kéo vật lên mặt phẳng nghiêng có ma sát, hoặc máy bơm đưa khối lượng nước $m$ lên độ cao $h$ với vận tốc phun $v$ tại đầu vòi.

### Dạng 3. Định lí động năng và độ biến thiên cơ năng

- **Dạng 3.1. Áp dụng định lí động năng cho bài toán phanh xe, đạn xuyên gỗ (Mức độ TH, VD).** Dấu hiệu nhận biết: biết vận tốc đầu, vận tốc cuối và quãng đường đi qua môi trường có lực cản trung bình không đổi (viên đạn xuyên tấm ván, ô tô tắt máy trượt trên dốc).
- **Dạng 3.2. Bảo toàn cơ năng trong trường trọng lực (Mức độ NB, TH, VD).** Dấu hiệu nhận biết: thả trượt trên máng cong trơn không ma sát, ném vật xiên hoặc thẳng đứng tìm độ cao cực đại và vị trí $W_{\text{đ}} = n W_{\text{t}}$, con lắc đơn dao động góc lớn.
- **Dạng 3.3. Biến thiên cơ năng khi có lực ma sát hoặc lực cản (Mức độ VD, VDC).** Dấu hiệu nhận biết: vật trượt từ đỉnh máng cong trơn xuống rồi đi tiếp vào đoạn mặt ngang có ma sát trước khi dừng lại, hoặc con lắc dao động chịu lực cản không đổi trên mỗi nửa chu kì.
- **Dạng 3.4. Bảo toàn cơ năng kết hợp lực hướng tâm trên vòng xiếc hoặc con lắc đơn (Mức độ VDC).** Dấu hiệu nhận biết: vật trượt từ độ cao $h$ vào vòng xiếc bán kính $R$ (tìm $h_{\min}$ để không rơi khỏi đỉnh vòng xiếc), con lắc đơn vướng đinh, hoặc tính lực căng dây cực đại để dây không đứt.

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu mức VD đến VDC:** Một vật nhỏ khối lượng $m = 0,5\text{ kg}$ trượt không vận tốc đầu từ đỉnh $A$ của một mặt phẳng nghiêng cao $h = 2\text{ m}$, góc nghiêng $\alpha = 30^\circ$ so với phương ngang. Khi xuống tới chân dốc $B$, vật tiếp tục trượt trên mặt phẳng ngang $BC$ rồi dừng lại tại $C$. Biết hệ số ma sát trượt trên cả hai mặt là $\mu = 0,2$, lấy $g = 10\text{ m/s}^2$, bỏ qua sự mất mát năng lượng khi qua góc gãy $B$. Tìm quãng đường $BC$.

### Cách 1. Phương pháp động lực học kết hợp động học (Định luật II Newton)

- **Các bước thực hiện:**
  Trên dốc $AB$ dài $L = \frac{h}{\sin 30^\circ} = 4\text{ m}$, chiếu định luật II Newton thu được $a_1 = g(\sin\alpha - \mu\cos\alpha) = 10(0,5 - 0,2 \cdot \frac{\sqrt{3}}{2}) = 5 - \sqrt{3}\text{ m/s}^2$.
  Vận tốc tại chân dốc $B$ thỏa $v_B^2 = 2 a_1 L = 8(5 - \sqrt{3})$.
  Trên mặt ngang $BC$, gia tốc hãm là $a_2 = -\mu g = -2\text{ m/s}^2$.
  Quãng đường đi đến khi dừng tại $C$ là $BC = \frac{0 - v_B^2}{2a_2} = \frac{8(5 - \sqrt{3})}{4} = 10 - 2\sqrt{3} \approx 6,54\text{ m}$.
- **Khi nào dùng:** Khi đề hỏi thêm thời gian trượt trên từng đoạn hoặc vận tốc tức thời tại chân dốc $B$.
- **Ưu điểm:** Cho đầy đủ thông tin trung gian ($a_1, v_B, t_1, t_2$).
- **Giới hạn dễ sai:** Phải tách làm hai giai đoạn độc lập, dễ sai số làm tròn trung gian nếu bấm $v_B$ làm tròn sớm trước khi bình phương lại.

### Cách 2. Phương pháp định lí biến thiên cơ năng (hoặc định lí động năng toàn hành trình)

- **Các bước thực hiện:** Xét thẳng điểm đầu $A$ ($v_A = 0, z_A = h$) và điểm cuối $C$ ($v_C = 0, z_C = 0$). Không cần quan tâm tốc độ tại $B$. Độ biến thiên cơ năng toàn hành trình bằng tổng công của lực ma sát trên hai đoạn:
$$W_C - W_A = A_{\text{ms}(AB)} + A_{\text{ms}(BC)}$$
$$0 - mgh = -\mu mg\cos\alpha \cdot \frac{h}{\sin\alpha} - \mu mg \cdot BC$$
  Rút gọn ngay $mg$ hai vế:
$$h = \mu (h\cot\alpha + BC) = \mu \cdot x_{AC} \Rightarrow BC = \frac{h}{\mu} - h\cot\alpha = \frac{2}{0,2} - 2\sqrt{3} = 10 - 2\sqrt{3} \approx 6,54\text{ m}$$
- **Khi nào dùng:** Mọi bài toán chỉ liên quan vị trí đầu, vị trí cuối, độ cao và quãng đường mà không hỏi thời gian.
- **Ưu điểm:** Giải trong 3 dòng, phát hiện ngay tính chất bất biến cực mạnh là hình chiếu ngang tổng cộng $x_{AC} = h\cot\alpha + BC = \frac{h}{\mu}$ không phụ thuộc vào hình dạng cong hay gãy khúc của máng trượt (miễn là $\mu$ như nhau và vật không bay tách khỏi mặt trượt).
- **Giới hạn dễ sai:** Nếu dốc có chỗ cong lồi hoặc lõm làm phản lực $N$ khác $mg\cos\alpha$ do có thành phần hướng tâm $\frac{mv^2}{R}$, công thức gộp $x_{AC} = \frac{h}{\mu}$ không còn đúng nữa.

### Cách 3. Kiểm chứng nhanh bằng phân tích giới hạn và năng lượng

- **Các bước thực hiện:** Kiểm tra thứ nguyên $\frac{h}{\mu} - h\cot\alpha$ đều có đơn vị mét. Kiểm tra trường hợp biên: nếu $\mu \to \tan 30^\circ = \frac{1}{\sqrt{3}}$, vật vừa đủ trượt đều hoặc không trượt được, lúc này $BC = h\sqrt{3} - h\sqrt{3} = 0$, khớp hoàn toàn với vật lí thực tế.
- **Khi nào dùng:** Kiểm tra lại đáp số trắc nghiệm hoặc biểu thức tổng quát trước khi chọn phương án.
- **Ưu điểm:** Bắt lỗi nhầm $\tan\alpha$ với $\cot\alpha$ trong 5 giây.
- **Giới hạn dễ sai:** Chỉ xác nhận tính hợp lí về mặt cấu trúc công thức, không thay thế kiểm tra lỗi nhân chia hằng số.

## 4. Các bẫy đề thi kinh điển

1. **Nhầm góc $\alpha$ trong công thức công $A = F s \cos\alpha$.** Học sinh hay lấy luôn góc nghiêng $\alpha$ của mặt phẳng nghiêng thay vì góc giữa vectơ lực và vectơ độ dịch chuyển. Ví dụ trọng lực thẳng đứng xuống dưới, vật trượt xuống dốc nghiêng $30^\circ$ so với phương ngang thì góc giữa $\vec{P}$ và $\vec{d}$ là $60^\circ$, nên $A_P = P \cdot s \cdot \cos 60^\circ = mgh$.
2. **Nhầm dấu công của trọng lực khi vật đi lên so với đi xuống.** Trọng lực sinh công dương ($+mgh$) khi vật đi xuống và sinh công âm ($-mgh$) khi vật đi lên, không phụ thuộc hình dạng đường đi.
3. **Bẫy chọn mốc thế năng.** Thế năng tại một điểm có thể âm, dương hoặc bằng 0 tùy gốc tọa độ chọn, nhưng hiệu thế năng $\Delta W_{\text{t}}$ và vận tốc tìm từ bảo toàn cơ năng hoàn toàn không phụ thuộc mốc thế năng. Đề Phần II Đúng/Sai rất hay gài câu "Cơ năng của vật luôn có giá trị dương" (Sai, nếu chọn gốc thế năng ở trần nhà thì vật ở dưới sàn có thể có cơ năng âm).
4. **Dùng bảo toàn cơ năng khi có lực ma sát hoặc va chạm mềm.** Trong bài toán viên đạn găm vào khối gỗ treo dây (con lắc đạn đạo), cơ năng không bảo toàn trong giai đoạn va chạm mềm mà chỉ bảo toàn sau khi va chạm kết thúc và hệ bắt đầu nâng lên.
5. **Bẫy hiệu suất trong máy bơm nước bỏ quên động năng dòng nước.** Nhiều bài nâng cao cho nước phun ra khỏi ống với vận tốc $v$ khác 0 tại độ cao $h$. Năng lượng có ích của mỗi kilôgam nước là $mgh + \frac{1}{2}mv^2$, nếu chỉ tính $mgh$ sẽ ra hiệu suất nhỏ hơn thực tế.
6. **Nhầm công suất tức thời và công suất trung bình khi vật tăng tốc.** Nếu ô tô tăng tốc đều từ $0$ đến $v$, công suất trung bình bằng $\frac{1}{2} F v$, chỉ bằng một nửa công suất tức thời cực đại tại cuối chặng $\mathcal{P}_{\max} = F v$.
7. **Nhầm kí hiệu giữa $P$ (trọng lực), $p$ (áp suất hoặc động lượng) và $\mathcal{P}$ (công suất).** Trong bài kiểm tra tổng hợp, học sinh viết cùng một chữ $P$ rồi rút gọn nhầm giữa các bước.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Sơ đồ thanh năng lượng (Energy Bar Chart) tại 3 trạng thái.** Với mỗi bài toán trượt dốc hay con lắc, đặt biểu đồ cột $W_{\text{đ}}$, $W_{\text{t}}$ và $Q_{\text{hao phí}}$ ở đầu, giữa và cuối hành trình giúp học sinh nhìn thấy sự chuyển hóa mà không phải đoán dấu phương trình.
2. **Bảng quyết định chọn công cụ giải cơ học.** Một bảng 3 dòng chỉ rõ: hỏi thời gian hoặc lực căng tại từng thời điểm thì dùng Định luật II Newton; hỏi tốc độ và quãng đường nối hai vị trí không hỏi thời gian thì dùng Định lí động năng hoặc Cơ năng; có va chạm thì kết hợp Bảo toàn động lượng.
3. **Chuẩn hóa cách viết định lí biến thiên cơ năng một công thức duy nhất.** Thay vì dạy học sinh nhớ 4 dạng khác nhau, thống nhất đúng một phương trình: $W_2 - W_1 = A_{\text{ngoại lực không thế}}$ (trong đó công lực ma sát luôn mang dấu âm $-F_{\text{ms}} \cdot s$).
4. **Hộp phân biệt kí hiệu chuẩn ngay đầu bài Công suất.** Gắn nhắc trực quan $\mathcal{P}$ (công suất, $\text{W}$), $P$ (trọng lực, $\text{N}$), $p$ (động lượng $\text{kg}\cdot\text{m/s}$ hoặc áp suất $\text{Pa}$).

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `ComarkMarkdownRenderer`: bảng GFM phân biệt các dạng năng lượng và điều kiện áp dụng định lí, hộp cảnh báo `warning` nhấn mạnh công của lực ma sát luôn âm.
- `StemMarkdownRenderer`: hỗ trợ đầy đủ `\mathcal{P}`? Lưu ý kiểm tra: `stem-math-tokens.ts` hiện chưa hỗ trợ `\mathcal{...}`! Cần lưu ý ghi thẳng ở mục nâng cấp bên dưới; hiện tại renderer hỗ trợ tốt `W_{\text{đ}}`, `W_{\text{t}}`, `\Delta W`, `\frac{1}{2}mv^2`, `\cos\alpha`.
- `BarModelManipulative`: có thể tận dụng một phần cho tỉ lệ phần trăm năng lượng có ích và hao phí trong bài hiệu suất $H$.

### Khối cần xây mới hoặc nâng cấp

1. **Nâng cấp parser LaTeX (`StemMarkdownRenderer.tsx`).** Bổ sung `\mathcal{P}`, `\mathcal{E}` (dùng xuyên suốt từ Công suất lớp 10 đến Suất điện động lớp 11 và 12) vì hiện tại `StemMarkdownRenderer.tsx` chưa phân tích lệnh `\mathcal{...}`.
2. **Khối fence mới `physics-motion-graph` chế độ biểu đồ lực và công $(F-s)$ kèm thanh năng lượng (P1).** Vẽ đồ thị lực biến đổi theo độ dịch chuyển, tô vùng diện tích công $A$ và liên kết thanh bar $W_{\text{đ}} + W_{\text{t}} + E_{\text{nhiệt}} = \text{const}$ theo vị trí vật.

```physics-motion-graph
{
  "mode": "work_energy_bar",
  "sDomain": [0, 10.54],
  "panels": [
    {
      "axisY": "F_ms (N)",
      "segments": [
        { "t0": 0, "t1": 4, "expr": "-0.866", "shadeArea": true, "areaLabel": "A_ms1 = -3.46 J" },
        { "t0": 4, "t1": 10.54, "expr": "-1.0", "shadeArea": true, "areaLabel": "A_ms2 = -6.54 J" }
      ]
    }
  ],
  "energyStates": [
    { "label": "Tại A", "Ek": 0, "Ep": 10, "Etherm": 0 },
    { "label": "Tại B", "Ek": 6.54, "Ep": 0, "Etherm": 3.46 },
    { "label": "Tại C", "Ek": 0, "Ep": 0, "Etherm": 10 }
  ]
}
```

3. **Khối MDC mới `::method-compare` (P0).** So sánh trực tiếp Định luật II Newton và Biến thiên cơ năng trên cùng bài trượt máng có ma sát.
4. **Khối MDC mới `::trap-alert` (P1).** Chuyên cảnh báo bẫy chọn mốc thế năng, bẫy góc $\alpha$ của công trọng lực và bẫy va chạm mềm không bảo toàn cơ năng.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Ma trận bài tập tương tự cần sinh

- **Nhóm A (NB, 4 câu).** Điều kiện sinh công, phân biệt công phát động và công cản, ý nghĩa vật lí của công suất và hiệu suất, điều kiện bảo toàn cơ năng.
- **Nhóm B (TH, 5 câu).** Tính công kéo vật trên mặt ngang và dốc, tính công suất động cơ chạy đều, tìm độ cao cực đại và tốc độ chạm đất khi ném vật không ma sát, tính hiệu suất máy bơm đơn giản.
- **Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai).** Tình huống tàu lượn siêu tốc hoặc vận động viên trượt tuyết trên đường dốc có ma sát (4 mệnh đề kiểm tra mốc thế năng, công trọng lực, độ hao hụt cơ năng và tốc độ tại chân dốc); bài toán xe điện dùng phanh tái sinh tính tỉ lệ năng lượng thu hồi.
- **Nhóm D (VDC, 2 câu Phần III Trả lời ngắn).** Bài toán vật trượt dốc rồi dừng trên mặt ngang tìm $BC$ hoặc $\mu$, bài toán đạn xuyên tấm ván tìm số tấm ván tối đa xuyên qua, bài toán công suất động cơ không đổi tìm gia tốc tại một vận tốc cho trước.

### Liên kết các kỳ thi trọng điểm

- **THPT Quốc gia.** Khái niệm công, năng lượng, công suất và hiệu suất được kế thừa trực tiếp sang Vật lí 11 (công lực điện $A = qEd$, cơ năng dao động điều hòa, công suất điện) và Vật lí 12 (nguyên lí I nhiệt động lực học $\Delta U = A + Q$, hiệu suất đun nóng, năng lượng tỏa ra trong phản ứng hạt nhân).
- **ĐGNL HSA, V-ACT và TSA.** Rất ưa chuộng bài đọc liên môn về hiệu suất nhà máy thủy điện, năng lượng gió (tính công suất dòng khí qua cánh quạt tua-bin $\mathcal{P} \propto \rho A v^3$) và bài toán bảo toàn cơ năng có đồ thị $(F-s)$.

## 8. Những điểm có thể đang bỏ sót

1. **Chuyển hóa năng lượng sang nội năng là cầu nối thẳng lên lớp 12.** Học sinh lớp 10 chỉ nghe chung chung "cơ năng biến thành nhiệt năng" mà ít bài tập nối tiếp tính độ tăng nhiệt độ $\Delta T = \frac{|A_{\text{ms}}|}{mc}$. Bổ sung 1 đến 2 bài tập mở rộng tính độ nóng lên của đĩa phanh hoặc viên đạn chì khi dừng lại sẽ tạo cầu nối tự nhiên sang Chương 1 Vật lí 12.
2. **Công của lực đàn hồi và thế năng đàn hồi bị phân tán.** Trong GDPT 2018, định luật Hooke chuyển sang cuối lớp 10 (biến dạng vật rắn) và thế năng đàn hồi lại nằm rải rác giữa lớp 10 (giới thiệu khái niệm) và lớp 11 (con lắc lò xo). Giáo trình trên Ahademy cần ghi chú rõ chỗ nào dùng công lực biến đổi $A = \frac{1}{2}k(\Delta l)^2$ để không bị hổng khi học sinh lên lớp 11.
3. **Đơn vị năng lượng ngoài SI thường xuất hiện trong đề thực tế.** Ngoài $\text{J}$, đề ĐGNL và Vật lí 12 dùng dày đặc $\text{kWh}$, $\text{cal}$, $\text{kcal}$, $\text{eV}$, $\text{MeV}$ và $\text{BTU}$. Cần có bảng đổi nhanh đơn vị năng lượng gắn ở cuối chương.
4. **Cảnh báo về tính tương đối của động năng và công.** Động năng phụ thuộc vào hệ quy chiếu (vận tốc khác nhau trong hai hệ quy chiếu khác nhau), dẫn đến công của lực cũng phụ thuộc hệ quy chiếu, nhưng định lí động năng vẫn luôn đúng trong mọi hệ quy chiếu quán tính. Đây là câu hỏi lý thuyết phân loại cao trong đề thi học sinh giỏi và TSA.
5. **Kí hiệu $\mathcal{P}$ dễ gây lỗi font trên mobile nếu không chuẩn hóa.** Nếu dùng chung chữ $P$ in nghiêng cho cả trọng lực và công suất, học sinh mới học rất dễ nhầm khi đọc nhanh trên điện thoại. Nên thống nhất một kí hiệu riêng biệt (như $\mathcal{P}$ kèm chú thích hoặc $P_{\text{cs}}$) trong toàn hệ thống bài học Ahademy.
