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

# Chương 4: Công, năng lượng và công suất

## 1. Bắt đầu nhẹ nhàng: Năng lượng là quyển sổ kế toán của tự nhiên

Ở Chương 3, mỗi khi cần tìm tốc độ của một vật trượt qua nhiều đoạn dốc cong hay gấp khúc, em phải tách từng đoạn ra tính gia tốc rồi lại tính vận tốc trung gian rất dễ nhầm. Bước sang Chương 4, Vật lí trao cho em một góc nhìn nhẹ nhàng hơn hẳn: thay vì bám sát từng giây chuyển động bằng vectơ lực, ta chỉ cần **so sánh điểm đầu và điểm cuối qua con số vô hướng gọi là năng lượng**.

Hãy hình dung toàn bộ chương này qua hình ảnh một chiếc ví tiền có hai ngăn:

- **Động năng và thế năng là hai ngăn trong cùng một chiếc ví (cơ năng).** Khi một quả bóng lăn từ đỉnh đồi trơn nhẵn xuống chân đồi, tiền từ ngăn "thế năng" chảy sang ngăn "động năng" làm bóng chạy nhanh dần lên, nhưng tổng số tiền trong ví không hề thay đổi. Khi có lực ma sát, mặt đường giống như một khoản "phí giao dịch" rút bớt tiền trong ví và biến phần hụt đó thành nhiệt làm ấm mặt đường.
- **Công cơ học là quá trình nạp hoặc rút tiền, còn công suất là tốc độ tiêu tiền.** Nếu lực đẩy cùng chiều đi ($0 \le \alpha < 90^\circ$), lực sinh **công dương** (công phát động) để nạp thêm động năng. Nếu lực kéo ngược chiều đi ($90^\circ < \alpha \le 180^\circ$), lực sinh **công âm** (công cản) để rút bớt năng lượng. Còn **công suất** cho biết trong mỗi giây ta truyền đi được bao nhiêu jun năng lượng, chứ không phải tổng năng lượng lớn hay nhỏ.

Các đơn vị chuẩn SI cần quen thuộc gồm jun ($\text{J}$, với $1\text{ J} = 1\text{ N}\cdot\text{m}$ và $1\text{ kWh} = 3{,}6 \cdot 10^6\text{ J}$) cho công $A$, động năng $W_{\text{đ}}$, thế năng $W_{\text{t}}$, cơ năng $W$; oát ($\text{W} = \text{J/s}$, cùng mã lực $1\text{ HP} \approx 746\text{ W}$) cho công suất $\mathcal{P}$ (kí hiệu $\mathcal{P}$ hoặc $P_{\text{cs}}$ để tránh nhầm với trọng lực $P$ và áp suất $p$); và hiệu suất $H$ không có đơn vị ($0 < H \le 1$ hoặc viết theo phần trăm). Em có thể mở nhanh phần đối chiếu 3 bộ sách bên dưới trước khi luyện các dạng bài.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều đi theo trục Công $\to$ Công suất & Hiệu suất $\to$ Động năng, Thế năng & Bảo toàn cơ năng, chỉ khác nhẹ ở cách gom bài:

- **Kết nối tri thức với cuộc sống (KNTT):** Tách thành $5$ bài trong Chương IV gồm Năng lượng và công cơ học, Công suất, Động năng và thế năng cùng sự chuyển hóa năng lượng, Cơ năng và định luật bảo toàn cơ năng, Hiệu suất; trình bày rõ định lí động năng ngay trong bài Động năng.
- **Chân trời sáng tạo (CTST):** Gồm $3$ bài lớn trong Chương 6 Công và năng lượng (Công cơ học và năng lượng, Bảo toàn và chuyển hóa năng lượng, Công suất và hiệu suất), gắn chặt với bối cảnh năng lượng tái tạo.
- **Cánh diều (CD):** Gom trong Chủ đề 3 gồm $4$ bài (Công cơ học, Cơ năng, Bảo toàn cơ năng và định luật bảo toàn năng lượng, Công suất và hiệu suất), nhấn mạnh liên hệ $\mathcal{P} = F v \cos\alpha$.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Cái hay của chương này là chỉ từ một phương trình trung tâm $W_2 - W_1 = A_{\text{ngoại lực không thế}}$, em xử lí được cả những bài toán trượt dốc, đạn xuyên gỗ hay con lắc vòng xiếc mà không cần quan tâm vật mất bao nhiêu giây. Hãy đi qua 4 dạng bài bên dưới từ dễ đến khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Công cơ học của lực không đổi và lực biến đổi" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tại sao công thức công lại có thêm $\cos\alpha$ trong $A = F \cdot s \cdot \cos\alpha$? Vì chỉ có phần lực nằm **dọc theo phương chuyển động** mới thật sự đẩy vật chạy nhanh lên hay kéo vật chậm lại. Phần lực vuông góc với đường đi (như phản lực mặt đường hay trọng lực khi xe chạy ngang) chỉ đỡ hoặc ép bề mặt mà chẳng giúp vật đi tới thêm chút nào nên sinh công bằng $0$. Còn nếu lực thay đổi độ lớn theo quãng đường đi được (như khi kéo giãn lò xo $F = kx$), ta cộng dồn các phần công nhỏ bằng cách tính **diện tích hình phẳng dưới đồ thị $(F - s)$**.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một người kéo thùng hàng khối lượng $m = 20\text{ kg}$ trượt thẳng đều đi được quãng đường $s = 5\text{ m}$ trên sàn ngang bằng một sợi dây kéo hợp với phương ngang một góc $\alpha = 60^\circ$. Biết lực kéo không đổi $F = 80\text{ N}$, lấy $g = 10\text{ m/s}^2$. Tính công của lực kéo, công của trọng lực và công của lực ma sát trong quá trình này.

:::step-walkthrough
::step{number="1" title="Tính công của lực kéo và trọng lực"}
Góc giữa $\vec{F}$ và độ dịch chuyển ngang $\vec{d}$ là $60^\circ$:
$$A_F = F \cdot s \cdot \cos 60^\circ = 80 \cdot 5 \cdot 0{,}5 = 200\text{ J}.$$
Trọng lực $\vec{P}$ hướng thẳng đứng xuống dưới, vuông góc với mặt sàn ngang ($\alpha_P = 90^\circ$), nên $A_P = 0\text{ J}$ (tương tự phản lực $\vec{N}$ cũng có $A_N = 0\text{ J}$).
::
::step{number="2" title="Suy ra công của lực ma sát khi vật trượt đều"}
Vì thùng trượt đều (gia tốc bằng $0$), thành phần kéo ngang cân bằng khít với lực ma sát: $F_{\text{ms}} = F\cos 60^\circ = 40\text{ N}$.
Lực ma sát hướng ngược chiều chuyển động ($\alpha_{\text{ms}} = 180^\circ$):
$$A_{\text{ms}} = F_{\text{ms}} \cdot s \cdot \cos 180^\circ = -40 \cdot 5 = -200\text{ J}.$$
(Tổng công của mọi lực bằng $200 + 0 + 0 - 200 = 0\text{ J}$, khớp hoàn toàn với việc vận tốc không đổi!)
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Kéo một chiếc xe đẩy đồ chơi dọc theo trục $Ox$ từ vị trí $x = 0$ đến $x = 8\text{ m}$. Độ lớn lực kéo theo phương chuyển động tăng đều từ $0$ lên $30\text{ N}$ trong $4\text{ m}$ đầu tiên, rồi giữ nguyên $30\text{ N}$ trong $4\text{ m}$ tiếp theo.
1. Tính tổng công của lực kéo trên cả đoạn đường $8\text{ m}$.
2. Nếu thay bằng việc thả vật nặng $2\text{ kg}$ trượt xuống một mặt dốc dài $4\text{ m}$ nghiêng $30^\circ$ so với phương ngang ($g = 10\text{ m/s}^2$), tính công của trọng lực trên mặt dốc đó.

:::step-walkthrough
::step{number="1" title="Tính công lực biến đổi bằng diện tích đồ thị $(F-s)$"}
Đồ thị $(F - s)$ gồm một tam giác vuông từ $0 \to 4\text{ m}$ (đáy $4$, cao $30$) và một hình chữ nhật từ $4 \to 8\text{ m}$ (rộng $4$, cao $30$):
$$A = \frac{1}{2} \cdot 4 \cdot 30 + 4 \cdot 30 = 60 + 120 = 180\text{ J}.$$
::
::step{number="2" title="Tính đúng góc của trọng lực trên mặt phẳng nghiêng"}
Trọng lực hướng thẳng đứng xuống, còn độ dịch chuyển hướng dọc xuống dốc nghiêng $30^\circ$ so với phương ngang. Do đó góc giữa $\vec{P}$ và $\vec{d}$ là $90^\circ - 30^\circ = 60^\circ$ (hoặc dùng thẳng độ cao $h = L\sin 30^\circ = 2\text{ m}$):
$$A_P = P \cdot L \cdot \cos 60^\circ = mgh = 2 \cdot 10 \cdot 2 = 40\text{ J}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai tổng hợp).** Kéo đều một kiện hàng khối lượng $m = 50\text{ kg}$ lên hết một mặt phẳng nghiêng dài $L = 10\text{ m}$, cao $h = 5\text{ m}$ bằng lực kéo $F = 350\text{ N}$ song song với mặt dốc. Lấy $g = 10\text{ m/s}^2$. Xét tính đúng sai của bốn phát biểu:
- a) Công của trọng lực khi kéo kiện hàng lên đỉnh dốc là $+2500\text{ J}$.
- b) Công của phản lực mặt dốc lên kiện hàng bằng $0\text{ J}$.
- c) Công do lực ma sát thực hiện có độ lớn bằng $1000\text{ J}$.
- d) Hiệu suất của mặt phẳng nghiêng là khoảng $71{,}4\%$.

:::method-compare
::method-tab{title="Góc nhìn 1: Tính trực tiếp công từng lực"}
- Ý a) **Sai**. Kiện hàng đi lên độ cao $h = 5\text{ m}$, trọng lực kéo xuống ngược chiều lên cao nên sinh công **âm**: $A_P = -mgh = -50 \cdot 10 \cdot 5 = -2500\text{ J}$.
- Ý b) **Đúng**, vì $\vec{N}$ luôn vuông góc với mặt dốc tại mọi điểm.
- Ý c) **Đúng**. Kiện hàng đi đều nên tổng công bằng $0$: $A_F + A_P + A_{\text{ms}} = 0$. Mà $A_F = F \cdot L = 350 \cdot 10 = 3500\text{ J}$, suy ra $A_{\text{ms}} = -3500 + 2500 = -1000\text{ J}$ (độ lớn $1000\text{ J}$).
- Ý d) **Đúng**. Công có ích để nâng vật lên độ cao $h$ là $A_{\text{ích}} = mgh = 2500\text{ J}$; công toàn phần là $A_F = 3500\text{ J}$, nên $H = \frac{2500}{3500} \approx 71{,}4\%$.
::
::method-tab{title="Góc nhìn 2: Phân tích cân bằng lực dọc mặt dốc"}
Trên dốc có $\sin\alpha = \frac{h}{L} = \frac{5}{10} = 0{,}5$, nên $P_x = mg\sin\alpha = 500 \cdot 0{,}5 = 250\text{ N}$.
Vì kéo đều với $F = 350\text{ N}$, lực ma sát phải là $F_{\text{ms}} = F - P_x = 350 - 250 = 100\text{ N}$.
Nhân nhanh với quãng đường $L = 10\text{ m}$ ra ngay độ lớn công ma sát $1000\text{ J}$ và hiệu suất $\frac{P_x}{F} = \frac{250}{350} \approx 71{,}4\%$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Công suất và hiệu suất cơ học" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Công suất $\mathcal{P} = \frac{A}{t}$ cho biết tốc độ thực hiện công trong $1\text{ giây}$. Khi một lực $\vec{F}$ đẩy vật đang di chuyển với vận tốc tức thời $\vec{v}$ (cùng hướng với lực), trong $1\text{ giây}$ vật đi được đoạn $v$ nên công sinh ra trong $1\text{ giây}$ chính là $\mathcal{P} = F \cdot v$.
Điều thú vị là khi động cơ chạy ở **công suất định mức $\mathcal{P}$ không đổi**, lúc mới khởi hành tốc độ $v$ nhỏ thì lực kéo $F = \frac{\mathcal{P}}{v}$ cực lớn (đó là lí do xe dùng số thấp khi leo dốc); khi xe chạy nhanh dần lên thì $F$ giảm dần cho tới khi bằng đúng lực cản $F_c$, lúc đó xe không tăng tốc thêm được nữa và đạt $v_{\max} = \frac{\mathcal{P}}{F_c}$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một cần cẩu nâng đều một khối bê tông nặng $m = 500\text{ kg}$ lên độ cao $12\text{ m}$ trong thời gian $10\text{ s}$ (lấy $g = 10\text{ m/s}^2$). Sau đó, xét một ô tô chạy đều trên đường ngang với tốc độ $72\text{ km/h}$, biết lực cản tổng cộng tác dụng lên ô tô là $500\text{ N}$. Tính công suất của cần cẩu và công suất của động cơ ô tô.

:::step-walkthrough
::step{number="1" title="Tính công suất trung bình của cần cẩu"}
Lực nâng đều cân bằng trọng lực: $F = P = mg = 500 \cdot 10 = 5000\text{ N}$.
Công nâng: $A = F \cdot h = 5000 \cdot 12 = 60\,000\text{ J}$.
Công suất cần cẩu: $\mathcal{P}_1 = \frac{A}{t} = \frac{60\,000}{10} = 6000\text{ W} = 6\text{ kW}$.
::
::step{number="2" title="Tính công suất tức thời của động cơ ô tô"}
Đổi tốc độ $v = \frac{72}{3{,}6} = 20\text{ m/s}$. Vì xe chạy đều, lực kéo của động cơ bằng lực cản: $F_{\text{kéo}} = 500\text{ N}$.
$$\mathcal{P}_2 = F_{\text{kéo}} \cdot v = 500 \cdot 20 = 10\,000\text{ W} = 10\text{ kW}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một máy bơm nước đưa $600\text{ lít}$ nước mỗi phút từ giếng sâu lên bể cao $h = 10\text{ m}$ (khối lượng riêng nước $1000\text{ kg/m}^3$, lấy $g = 10\text{ m/s}^2$). Nước phun ra tại đầu ống với tốc độ $v = 4\text{ m/s}$. Biết hiệu suất của máy bơm là $H = 80\%$. Tính công suất tiêu thụ điện của máy bơm.

:::step-walkthrough
::step{number="1" title="Tính đầy đủ năng lượng có ích truyền cho nước trong 1 phút"}
Khối lượng nước bơm được trong $t = 60\text{ s}$ là $m = 600\text{ kg}$.
Máy bơm không chỉ đưa nước lên cao $h$ (tăng thế năng $mgh$) mà còn đẩy nước vọt ra khỏi vòi với tốc độ $v$ (tạo động năng $\frac{1}{2}mv^2$):
$$A_{\text{ích}} = mgh + \frac{1}{2}mv^2 = 600 \cdot 10 \cdot 10 + \frac{1}{2} \cdot 600 \cdot 4^2 = 60\,000 + 4800 = 64\,800\text{ J}.$$
::
::step{number="2" title="Tính công suất có ích và công suất toàn phần"}
Công suất có ích: $\mathcal{P}_{\text{ích}} = \frac{64\,800}{60} = 1080\text{ W}$.
Từ $H = \frac{\mathcal{P}_{\text{ích}}}{\mathcal{P}_{\text{tp}}} = 0{,}8$, suy ra công suất tiêu thụ của máy bơm:
$$\mathcal{P}_{\text{tp}} = \frac{1080}{0{,}8} = 1350\text{ W} = 1{,}35\text{ kW}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu bỏ quên động năng dòng nước $\frac{1}{2}mv^2$ thì kết quả lệch bao nhiêu?"}
Nếu chỉ tính $mgh$ thì $\mathcal{P}_{\text{ích}} = 1000\text{ W}$ và $\mathcal{P}_{\text{tp}} = 1250\text{ W}$, bị thiếu mất $100\text{ W}$ (tức sai gần $7{,}4\%$ so với thực tế).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một ô tô khối lượng $m = 1{,}2\text{ tấn}$ chuyển động trên đường ngang chịu lực cản tổng cộng không đổi $F_c = 1000\text{ N}$.
1. Nếu động cơ hoạt động ở công suất không đổi $\mathcal{P} = 40\text{ kW}$, tính tốc độ cực đại của xe và gia tốc của xe tại thời điểm tốc độ đạt $20\text{ m/s}$.
2. Nếu xe bắt đầu từ nghỉ tăng tốc nhanh dần đều đạt tốc độ $20\text{ m/s}$ sau $10\text{ s}$, so sánh công suất trung bình trong $10\text{ s}$ đó với công suất tức thời của lực kéo tại giây thứ $10$.

:::method-compare
::method-tab{title="Góc nhìn 1: Liên hệ $\mathcal{P} = F \cdot v$ tại từng thời điểm"}
1) Đổi $m = 1200\text{ kg}$, $\mathcal{P} = 40\,000\text{ W}$.
Khi đạt tốc độ cực đại, gia tốc bằng $0$ nên $F_{\text{kéo}} = F_c = 1000\text{ N}$:
$$v_{\max} = \frac{\mathcal{P}}{F_c} = \frac{40\,000}{1000} = 40\text{ m/s}.$$
Tại thời điểm $v = 20\text{ m/s}$, lực kéo tức thời là $F = \frac{\mathcal{P}}{v} = \frac{40\,000}{20} = 2000\text{ N}$.
Áp dụng định luật II Newton:
$$a = \frac{F - F_c}{m} = \frac{2000 - 1000}{1200} = \frac{5}{6} \approx 0{,}83\text{ m/s}^2.$$
::
::method-tab{title="Góc nhìn 2: Phân biệt công suất trung bình và tức thời khi tăng tốc đều"}
2) Khi tăng tốc đều từ $0$ lên $20\text{ m/s}$ trong $10\text{ s}$, gia tốc không đổi $a = \frac{20}{10} = 2\text{ m/s}^2$, nên lực kéo cũng không đổi:
$$F_{\text{kéo}} = F_c + ma = 1000 + 1200 \cdot 2 = 3400\text{ N}.$$
- Tại giây thứ $10$, công suất tức thời đạt cực đại: $\mathcal{P}_{\text{max}} = F_{\text{kéo}} \cdot 20 = 68\,000\text{ W}$.
- Trong cả $10\text{ s}$, vận tốc trung bình chỉ bằng $\frac{0 + 20}{2} = 10\text{ m/s}$, nên công suất trung bình là $\mathcal{P}_{\text{tb}} = F_{\text{kéo}} \cdot 10 = 34\,000\text{ W}$ (đúng bằng một nửa công suất tức thời cuối chặng!).
::
:::

::::

::::problem-type-tab{title="Dạng 3: Định lí động năng và bảo toàn cơ năng (không ma sát)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi vật chỉ chuyển động dưới tác dụng của trọng lực (hoặc thêm phản lực từ một đường trượt trơn nhẵn luôn vuông góc với hướng đi nên không sinh công), tổng động năng và thế năng gọi là **cơ năng** $W = \frac{1}{2}mv^2 + mgz$ được giữ nguyên không đổi.
Chú ý một điểm tinh tế hay bị hỏi trong đề Đúng/Sai: giá trị thế năng $mgz$ phụ thuộc vào nơi em chọn làm mốc $z = 0$ (có thể dương, bằng $0$ hoặc âm nếu vật đứng thấp hơn mốc), nhưng **độ biến thiên thế năng** giữa hai điểm và **tốc độ** tìm được thì hoàn toàn độc lập với mốc chọn!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Từ mặt đất (chọn làm mốc thế năng), ném thẳng đứng lên trên một viên bi với tốc độ ban đầu $v_0 = 10\text{ m/s}$, lấy $g = 10\text{ m/s}^2$ và bỏ qua sức cản không khí. Tìm độ cao cực đại viên bi lên tới và độ cao tại vị trí động năng bằng thế năng.

:::step-walkthrough
::step{number="1" title="Tìm độ cao cực đại bằng bảo toàn cơ năng"}
Tại mặt đất ($z_0 = 0$): $W_0 = \frac{1}{2}mv_0^2$. Tại độ cao cực đại ($v = 0$): $W_{\max} = mgh_{\max}$.
Bảo toàn cơ năng $W_{\max} = W_0$:
$$mgh_{\max} = \frac{1}{2}mv_0^2 \Rightarrow h_{\max} = \frac{v_0^2}{2g} = \frac{100}{20} = 5\text{ m}.$$
::
::step{number="2" title="Tìm vị trí động năng bằng thế năng"}
Khi $W_{\text{đ}} = W_{\text{t}}$, cơ năng chia đều cho hai ngăn nên $W = W_{\text{đ}} + W_{\text{t}} = 2W_{\text{t}}$:
$$2mgz = mgh_{\max} \Rightarrow z = \frac{h_{\max}}{2} = 2{,}5\text{ m}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một con lắc đơn gồm vật nhỏ khối lượng $m = 0{,}2\text{ kg}$ treo vào đầu sợi dây mảnh nhẹ không giãn dài $l = 1\text{ m}$. Kéo con lắc sao cho dây hợp với phương thẳng đứng góc $\alpha_0 = 60^\circ$ rồi thả nhẹ. Lấy $g = 10\text{ m/s}^2$, bỏ qua lực cản. Tính tốc độ của vật và lực căng dây treo khi vật đi qua vị trí thấp nhất (cân bằng) và khi qua vị trí dây hợp phương đứng góc $\alpha = 30^\circ$.

:::step-walkthrough
::step{number="1" title="Chọn mốc thế năng tại vị trí thấp nhất và tìm tốc độ"}
Gọi vị trí thấp nhất là $O$ ($z_O = 0$). Độ cao tại góc lệch $\alpha$ bất kì so với $O$ là $z = l(1 - \cos\alpha)$.
- Tại vị trí thấp nhất ($\alpha = 0^\circ$): $\frac{1}{2}mv_{\max}^2 = mgl(1 - \cos 60^\circ) \Rightarrow v_{\max} = \sqrt{2 \cdot 10 \cdot 1 \cdot (1 - 0{,}5)} = \sqrt{10} \approx 3{,}16\text{ m/s}$.
- Tại góc $\alpha = 30^\circ$: $\frac{1}{2}mv^2 + mgl(1 - \cos 30^\circ) = mgl(1 - \cos 60^\circ)$, rút gọn ra:
  $$v^2 = 2gl(\cos 30^\circ - \cos 60^\circ) = 20\left(\frac{\sqrt{3}}{2} - 0{,}5\right) \approx 7{,}32\text{ m}^2/\text{s}^2 \Rightarrow v \approx 2{,}71\text{ m/s}.$$
::
::step{number="2" title="Kết hợp lực hướng tâm tìm lực căng dây"}
Tại góc $\alpha$, chiếu lên phương dây hướng vào tâm treo: $T - mg\cos\alpha = m\frac{v^2}{l} = 2mg(\cos\alpha - \cos\alpha_0)$, suy ra:
$$T = mg(3\cos\alpha - 2\cos\alpha_0).$$
- Tại vị trí thấp nhất ($\alpha = 0^\circ$): $T_{\max} = 0{,}2 \cdot 10 \cdot (3\cdot 1 - 2 \cdot 0{,}5) = 4\text{ N}$.
- Tại $\alpha = 30^\circ$: $T = 2\left(3\cdot\frac{\sqrt{3}}{2} - 1\right) \approx 3{,}20\text{ N}$.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một viên bi nhỏ trượt không vận tốc đầu từ độ cao $h$ theo một máng nghiêng trơn nhẵn nối liền vào một vòng xiếc tròn thẳng đứng bán kính $R = 0{,}5\text{ m}$ (như đường tàu lượn siêu tốc). Lấy $g = 10\text{ m/s}^2$, bỏ qua mọi ma sát. Tìm độ cao tối thiểu $h_{\min}$ để viên bi chạy qua được điểm cao nhất của vòng xiếc mà không bị rơi tách khỏi đường ray.

:::method-compare
::method-tab{title="Góc nhìn 1: Bảo toàn cơ năng kết hợp điều kiện lực ép tại đỉnh"}
Tại đỉnh vòng xiếc (độ cao $2R$ so với đáy), trọng lực $\vec{P}$ và phản lực đường ray $\vec{N}$ cùng hướng thẳng đứng xuống tâm vòng tròn:
$$P + N = m\frac{v_{\text{đỉnh}}^2}{R}.$$
Để bi chưa bị rơi khỏi ray, đường ray vẫn còn ép giữ nhẹ lên bi (hoặc vừa chạm giới hạn $N = 0$), tức $N \ge 0 \Rightarrow v_{\text{đỉnh}}^2 \ge gR$.
Bảo toàn cơ năng giữa điểm thả độ cao $h$ và đỉnh vòng xiếc độ cao $2R$:
$$mgh = mg(2R) + \frac{1}{2}mv_{\text{đỉnh}}^2 \ge 2mgR + \frac{1}{2}mgR = 2{,}5\,mgR.$$
Vậy $h_{\min} = 2{,}5 R = 2{,}5 \cdot 0{,}5 = 1{,}25\text{ m}$.
::
::method-tab{title="Góc nhìn 2: Phân tích nhanh vì sao h = 2R không đủ"}
Nhiều bạn tưởng chỉ cần thả ở $h = 2R$ là bi leo tới độ cao $2R$ của đỉnh vòng xiếc. Nhưng nếu $h = 2R$, khi tới đỉnh tốc độ của bi sẽ giảm về $0$ ($v_{\text{đỉnh}} = 0$), lúc đó trọng lực kéo thẳng đứng xuống làm bi rơi tự do tụt xuống ngay từ đỉnh (hoặc thậm chí rơi sớm trước khi lên tới đỉnh).
Viên bi bắt buộc phải còn dư một động năng tối thiểu ứng với $v_{\text{đỉnh}}^2 = gR$, tương ứng thêm một độ cao dự trữ $\frac{v_{\text{đỉnh}}^2}{2g} = \frac{R}{2} = 0{,}5R$. Cộng thêm $2R$ ra ngay $h_{\min} = 2{,}5R = 1{,}25\text{ m}$.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Định lí biến thiên cơ năng khi có ma sát, lực cản" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trong đời thực hầu như lúc nào cũng có ma sát hoặc lực cản. Khi đó cơ năng không giữ nguyên nữa mà **bị hao hụt đúng bằng công của lực cản hoặc lực ma sát** (công âm!):
$$W_{\text{cuối}} - W_{\text{đầu}} = A_{\text{ms}} = -F_{\text{ms}} \cdot s$$
(hoặc viết theo định lí động năng: $W_{\text{đ cuối}} - W_{\text{đ đầu}} = \sum A_{\text{mọi lực}}$).
Cái lợi lớn nhất của định lí này là em nối thẳng trạng thái đầu và trạng thái cuối qua một phương trình duy nhất, bỏ qua hết những chỗ ngoặt hay giai đoạn trung gian không cần thiết.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một ô tô khối lượng $m = 1000\text{ kg}$ đang chạy trên đường ngang với tốc độ $v_0 = 20\text{ m/s}$ thì tắt máy và hãm phanh, xe trượt thẳng thêm $s = 40\text{ m}$ rồi dừng hẳn. Dùng định lí động năng tính độ lớn lực hãm trung bình tác dụng lên xe.

:::step-walkthrough
::step{number="1" title="Viết biến thiên động năng giữa lúc hãm và lúc dừng"}
Động năng ban đầu: $W_{\text{đ}1} = \frac{1}{2}mv_0^2 = \frac{1}{2} \cdot 1000 \cdot 20^2 = 200\,000\text{ J}$.
Động năng lúc dừng: $W_{\text{đ}2} = 0\text{ J}$.
Trọng lực và phản lực vuông góc đường đi nên không sinh công, chỉ có lực hãm sinh công âm $-F_{\text{hãm}} \cdot s$.
::
::step{number="2" title="Giải tìm độ lớn lực hãm"}
$$W_{\text{đ}2} - W_{\text{đ}1} = -F_{\text{hãm}} \cdot s \Rightarrow 0 - 200\,000 = -F_{\text{hãm}} \cdot 40 \Rightarrow F_{\text{hãm}} = 5000\text{ N}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một viên đạn khối lượng $m = 20\text{ g}$ bay theo phương ngang với tốc độ $v_1 = 300\text{ m/s}$ xuyên vuông góc qua một tấm gỗ dày $d = 5\text{ cm}$. Khi vừa ra khỏi tấm gỗ, tốc độ viên đạn còn $v_2 = 100\text{ m/s}$.
1. Tính lực cản trung bình của tấm gỗ tác dụng lên viên đạn.
2. Nếu ghép liên tiếp nhiều tấm gỗ giống hệt nhau sát cạnh nhau thì viên đạn xuyên qua được tối đa bao nhiêu tấm gỗ nguyên vẹn?

:::step-walkthrough
::step{number="1" title="Tính lực cản trung bình qua một tấm gỗ"}
Đổi $m = 0{,}02\text{ kg}$, $d = 0{,}05\text{ m}$. Theo định lí động năng:
$$\frac{1}{2}mv_2^2 - \frac{1}{2}mv_1^2 = -F_c \cdot d \Rightarrow \frac{1}{2}\cdot 0{,}02(100^2 - 300^2) = -F_c \cdot 0{,}05.$$
Tính được $-800 = -0{,}05 F_c \Rightarrow F_c = 16\,000\text{ N}$.
::
::step{number="2" title="Tính quãng đường đâm xuyên tối đa để tìm số tấm gỗ"}
Giả sử lực cản $F_c$ không đổi, quãng đường tối đa $S_{\max}$ cho tới khi đạn dừng hẳn ($v = 0$) thỏa mãn:
$$0 - \frac{1}{2}mv_1^2 = -F_c \cdot S_{\max} \Rightarrow S_{\max} = \frac{0{,}01 \cdot 90\,000}{16\,000} = 0{,}05625\text{ m} = 5{,}625\text{ cm}.$$
Tỉ số $\frac{S_{\max}}{d} = \frac{5{,}625}{5} = 1{,}125$. Đạn xuyên thủng hoàn toàn $1$ tấm gỗ và găm kẹt ở đầu tấm thứ $2$. Vậy số tấm gỗ xuyên qua được tối đa là $1$ tấm.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một vật nhỏ khối lượng $m = 0{,}5\text{ kg}$ trượt không vận tốc đầu từ đỉnh $A$ của một mặt phẳng nghiêng cao $h = 2\text{ m}$, góc nghiêng $\alpha = 30^\circ$ so với phương ngang. Khi xuống tới chân dốc $B$, vật tiếp tục trượt trên mặt phẳng ngang $BC$ rồi dừng lại tại $C$. Biết hệ số ma sát trượt trên cả hai mặt đều là $\mu = 0{,}2$, lấy $g = 10\text{ m/s}^2$, bỏ qua mất mát năng lượng khi qua góc gãy $B$. Tìm quãng đường $BC$.

:::method-compare
::method-tab{title="Góc nhìn 1: Biến thiên cơ năng nối thẳng A với C"}
Chọn mốc thế năng tại mặt ngang $BC$. Tại $A$, $v_A = 0$ và $z_A = h$, nên $W_A = mgh$. Tại $C$, $v_C = 0$ và $z_C = 0$, nên $W_C = 0$.
Độ dài dốc là $AB = \frac{h}{\sin\alpha}$. Độ biến thiên cơ năng toàn hành trình bằng tổng công ma sát trên $AB$ và $BC$:
$$W_C - W_A = A_{\text{ms}(AB)} + A_{\text{ms}(BC)}$$
$$0 - mgh = -\mu mg\cos\alpha \cdot \frac{h}{\sin\alpha} - \mu mg \cdot BC.$$
Chia cả hai vế cho $-mg$:
$$h = \mu (h\cot\alpha + BC) \Rightarrow BC = \frac{h}{\mu} - h\cot\alpha = \frac{2}{0{,}2} - 2\sqrt{3} = 10 - 2\sqrt{3} \approx 6{,}54\text{ m}.$$
Ta thấy kết quả không hề phụ thuộc khối lượng $m$ của vật!
::
::method-tab{title="Góc nhìn 2: Định luật II Newton tách từng giai đoạn"}
- Trên dốc $AB$ dài $L = \frac{2}{\sin 30^\circ} = 4\text{ m}$, gia tốc trượt là:
  $$a_1 = g(\sin 30^\circ - \mu\cos 30^\circ) = 10\left(0{,}5 - 0{,}2\cdot\frac{\sqrt{3}}{2}\right) = 5 - \sqrt{3}\text{ m/s}^2.$$
  Bình phương vận tốc tại chân dốc $B$: $v_B^2 = 2a_1 L = 8(5 - \sqrt{3})$.
- Trên mặt ngang $BC$, gia tốc hãm là $a_2 = -\mu g = -2\text{ m/s}^2$. Quãng đường tới khi dừng:
  $$BC = \frac{0 - v_B^2}{2a_2} = \frac{8(5 - \sqrt{3})}{4} = 10 - 2\sqrt{3} \approx 6{,}54\text{ m}.$$
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Học sinh thường làm rất nhanh phần bảo toàn cơ năng cơ bản, nhưng hay mất điểm đáng tiếc ở $5$ chi tiết nhỏ dưới đây.

::trap-alert{title="Vướng 1: Lấy nhầm góc nghiêng dốc thay cho góc trong $A = Fs\cos\alpha$"}
Khi vật trượt xuống dốc nghiêng $30^\circ$ so với phương ngang, nhiều bạn thay thẳng $\cos 30^\circ$ vào công thức công trọng lực $A_P = P \cdot L \cdot \cos\alpha$. Nhưng trọng lực hướng thẳng đứng xuống dưới, tạo với mặt dốc góc $60^\circ$ chứ không phải $30^\circ$! **Cách tự gỡ:** Với công trọng lực, đừng dùng $\cos\alpha$ cho mệt, hãy dùng luôn độ chênh độ cao: đi xuống $A_P = +mgh$, đi lên $A_P = -mgh$, bất kể đường dốc cong hay nghiêng góc nào.
::

::trap-alert{title="Vướng 2: Hiểu nhầm rằng thế năng và cơ năng luôn phải dương"}
Trong đề Đúng/Sai rất hay xuất hiện câu: "Cơ năng của một vật luôn có giá trị không âm". Câu này **Sai**, vì thế năng $W_{\text{t}} = mgz$ phụ thuộc vào mốc $z = 0$ em chọn. Nếu chọn mốc thế năng ở trần nhà thì một quả bóng đứng yên trên sàn nhà có $z < 0$, nên cả thế năng và cơ năng của nó đều âm! **Cách tự gỡ:** Nhớ rằng chỉ có **động năng** ($\frac{1}{2}mv^2 \ge 0$) là luôn không âm; thế năng và cơ năng có thể mang dấu âm tùy mốc chọn.
::

::trap-alert{title="Vướng 3: Dùng bảo toàn cơ năng xuyên qua va chạm mềm hoặc ma sát"}
Khi viên đạn bay tới găm vào một bao cát treo dây rồi hệ cùng văng lên, rất nhiều bạn viết thẳng $\frac{1}{2}mv_0^2 = (m + M)gh$. Thực tế hơn $90\%$ động năng của đạn đã biến mất thành nhiệt ngay trong khoảnh khắc xuyên vào cát. **Cách tự gỡ:** Thấy có chữ "ma sát", "lực cản" hay "dính vào nhau", hãy bật ngay chuông báo động: không bảo toàn cơ năng qua đoạn đó được!
::

::trap-alert{title="Vướng 4: Quên động năng dòng nước khi tính hiệu suất máy bơm"}
Nhiều bài nâng cao nêu rõ nước phun ra khỏi vòi trên cao $h$ với tốc độ $v$. Nếu chỉ tính năng lượng có ích bằng $mgh$, em sẽ cho ra hiệu suất nhỏ hơn thực tế. **Cách tự gỡ:** Tự hỏi xem khối nước ở đầu ra vừa ở trên cao vừa đang bay nhanh hay đứng yên; nếu có vận tốc $v$, phải cộng thêm $\frac{1}{2}mv^2$ vào phần có ích.
::

::trap-alert{title="Vướng 5: Nhầm lẫn chữ P giữa trọng lực, áp suất, động lượng và công suất"}
Trong bài tập tổng hợp, viết chung chữ $P$ cho cả trọng lực và công suất dẫn đến rút gọn nhầm giữa các dòng. Ngoài ra, công suất trung bình khi xe tăng tốc đều từ $0$ lên $v$ chỉ bằng $\frac{1}{2}Fv$, bằng một nửa công suất tức thời cực đại ở cuối chặng! **Cách tự gỡ:** Luôn viết rõ $\mathcal{P}$ (hoặc $P_{\text{cs}}$) cho công suất kèm đơn vị $\text{W}$ ngay bên cạnh.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này tổng hợp yêu cầu hiển thị tương tác, ma trận kỳ thi và các lưu ý kỹ thuật cho Chương 4 Vật lí 10 trên hệ thống Ahademy:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (bảng GFM phân biệt các dạng năng lượng và điều kiện áp dụng định lí, `::trap-alert`, `::spoiler`, `:::step-walkthrough`, `:::method-compare`), `StemMarkdownRenderer` (hỗ trợ `W_{\text{đ}}`, `W_{\text{t}}`, `\Delta W`, `\frac{1}{2}mv^2`, `\cos\alpha`), `BarModelManipulative` (minh họa tỉ lệ phần trăm năng lượng có ích và hao phí cho bài hiệu suất $H$).
- **Nâng cấp parser LaTeX (`StemMarkdownRenderer.tsx`):** Cần bổ sung hỗ trợ `\mathcal{P}` (công suất) và `\mathcal{E}` (suất điện động ở lớp 11, 12) vì `stem-math-tokens.ts` hiện chưa phân tích nhóm lệnh `\mathcal{...}`.
- **Khối mới cần xây dựng (`physics-motion-graph` chế độ biểu đồ lực, công $(F-s)$ và thanh năng lượng P1):** Vẽ đồ thị lực biến đổi theo độ dịch chuyển, tô vùng diện tích công $A$ và liên kết thanh bar $W_{\text{đ}} + W_{\text{t}} + E_{\text{nhiệt}} = \text{const}$ theo vị trí vật.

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

### Trình tự bài giảng gợi ý và liên kết đề thi

1. **Cách bày nội dung tối ưu:** Sơ đồ thanh năng lượng (Energy Bar Chart) tại $3$ trạng thái (đầu, giữa, cuối); bảng $3$ dòng hướng dẫn chọn công cụ giải cơ học (hỏi thời gian/lực căng $\to$ Định luật II Newton; hỏi tốc độ/quãng đường không hỏi thời gian $\to$ Định lí động năng hoặc Cơ năng; có va chạm $\to$ Bảo toàn động lượng); thống nhất một phương trình $W_2 - W_1 = A_{\text{ngoại lực không thế}}$; hộp phân biệt kí hiệu $\mathcal{P}, P, p$ ngay đầu bài Công suất.

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 | Nền trực tiếp cho công lực điện $A = qEd$, cơ năng dao động điều hòa 11, nguyên lí I nhiệt động lực học $\Delta U = A + Q$ và năng lượng hạt nhân 12 | NB đến VDC | Điện trường 11, Vật lí nhiệt 12, Hạt nhân 12 |
| ĐGNL HSA, V-ACT, TSA | Bài đọc liên môn hiệu suất nhà máy thủy điện, năng lượng gió ($\mathcal{P} \propto \rho A v^3$) và bảo toàn cơ năng có đồ thị $(F-s)$ | TH đến VDC | Cụm đọc hiểu Khoa học tự nhiên |

- **Ma trận bài tập tương tự:** Nhóm A (NB, 4 câu: điều kiện sinh công, công phát động/cản, ý nghĩa công suất/hiệu suất, điều kiện bảo toàn cơ năng); Nhóm B (TH, 5 câu: công kéo vật trên sàn/dốc, công suất chạy đều, ném vật bảo toàn cơ năng, hiệu suất máy bơm); Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai: trượt tuyết/tàu lượn có ma sát và phanh tái sinh xe điện); Nhóm D (VDC, 2 câu Phần III Trả lời ngắn: trượt dốc xuống mặt ngang tìm $BC$ hoặc $\mu$, đạn xuyên ván, công suất không đổi tìm gia tốc).

### Điểm mù kỹ thuật cần lưu ý

1. **Cầu nối cơ năng $\to$ nội năng lên Vật lí 12:** Nên bổ sung $1$ đến $2$ bài mở rộng tính độ tăng nhiệt độ $\Delta T = \frac{|A_{\text{ms}}|}{mc}$ của đĩa phanh hoặc viên đạn khi dừng lại để nối thẳng sang Chương 1 Vật lí 12.
2. **Sự phân tán của công lực đàn hồi và thế năng đàn hồi:** Trong GDPT 2018, định luật Hooke nằm ở cuối lớp 10 còn thế năng đàn hồi trải giữa lớp 10 và lớp 11; cần ghi chú rõ chỗ nào dùng công lực biến đổi $A = \frac{1}{2}k(\Delta l)^2$.
3. **Đơn vị năng lượng ngoài SI:** Cần đặt bảng quy đổi nhanh cuối chương cho $\text{kWh}$, $\text{cal}$, $\text{kcal}$, $\text{eV}$, $\text{MeV}$, $\text{BTU}$ hay gặp trong đề ĐGNL và Vật lí 12.
4. **Tính tương đối của động năng và công:** Động năng và công phụ thuộc vào hệ quy chiếu chọn (vì vận tốc phụ thuộc hệ quy chiếu), nhưng định lí động năng vẫn đúng trong mọi hệ quy chiếu quán tính; đây là câu lí thuyết phân loại cao hay ra ở TSA và HSG.
5. **Chuẩn hóa hiển thị $\mathcal{P}$ trên mobile:** Tránh dùng chữ $P$ in nghiêng chung cho cả trọng lực và công suất; cần chuẩn hóa font hoặc dùng $\mathcal{P}$ kèm chú thích rõ trên màn hình nhỏ.
