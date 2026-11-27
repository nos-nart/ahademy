---
topicId: phys-10-ch5-momentum
subject: physics
grade: 10
chapterNumber: 5
title: Động lượng
gdpt2018Textbooks:
  - ket-noi-tri-thuc
  - chan-troi-sang-tao
  - canh-dieu
examWeight:
  thptQuocGia: medium
  hocKy: high
  dgnl: high
estimatedStudyHours: 10
prerequisites:
  - phys-10-ch2-kinematics
  - phys-10-ch3-dynamics
  - phys-10-ch4-work-energy-power
unlocks:
  - phys-11-ch1-oscillations
  - phys-12-ch2-ideal-gas
  - phys-12-ch4-nuclear-physics
---

# Chương 5: Động lượng

## 1. Bắt đầu nhẹ nhàng: Khi hai vật va chạm nhau trong nháy mắt

Khi một cây gậy đánh bóng chày đập trúng quả bóng hay hai chiếc xe va chạm trên đường, mọi chuyện diễn ra chỉ trong vài phần nghìn giây. Trong khoảnh khắc chớp nhoáng đó, lực va chạm thay đổi dữ dội từ $0$ lên hàng nghìn niutơn rồi rơi về $0$, khiến ta gần như bó tay nếu cố tính gia tốc tại từng mili giây. Đúng lúc ấy, Vật lí trao cho ta một đại lượng cực mạnh tên là **động lượng** $\vec{p} = m\vec{v}$ để nhảy qua toàn bộ diễn biến rối rắm trong lúc va chạm, nối thẳng trạng thái "ngay trước khi đụng" sang "ngay sau khi đụng".

Hãy hình dung trực quan qua hai điều rất gần với đời sống:

- **Động lượng đo "đà lao tới" xét cả khối lượng lẫn vận tốc.** Một chiếc xe tải $10$ tấn đang trôi chậm $5\text{ km/h}$ và một viên đạn $10\text{ g}$ bay $1400\text{ m/s}$ có thể sở hữu độ lớn động lượng ngang nhau, tức đều khó chặn dừng lại như nhau.
- **Tại sao túi khí ô tô và đệm nhảy cao lại cứu được người?** Khi xe đâm vào tường, người ngồi trên xe bắt buộc phải giảm vận tốc từ $v$ về $0$, nghĩa là độ biến thiên động lượng $\Delta p$ không hề đổi dù xe có túi khí hay không. Điều kỳ diệu của túi khí (hay việc em khuỵu gối khi nhảy từ trên cao xuống đất) là nó **kéo dài thời gian va chạm $\Delta t$** lên gấp nhiều lần. Theo hệ thức xung lượng $\vec{F}_{\text{tb}} \Delta t = \Delta\vec{p}$, khi $\Delta t$ tăng lên $10$ lần thì lực trung bình $F_{\text{tb}}$ đập vào người giảm xuống $10$ lần, dưới ngưỡng gây chấn thương!

Đơn vị chuẩn SI của động lượng $\vec{p} = m\vec{v}$ là $\text{kg}\cdot\text{m/s}$, và hoàn toàn tương đương với đơn vị của xung lượng lực $\vec{F}\Delta t$ là $\text{N}\cdot\text{s}$. Em có thể xem nhanh sự phân bố bài học ở 3 bộ sách giáo khoa trong mục thu gọn bên dưới.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều dạy chung định nghĩa động lượng, xung lượng lực, định luật bảo toàn động lượng cho hệ kín và bài thực hành đo động lượng va chạm trên đệm khí/xe lăn:

- **Kết nối tri thức với cuộc sống (KNTT):** Gồm $3$ bài trong Chương V là Động lượng, Định luật bảo toàn động lượng và Thực hành xác định động lượng trước và sau va chạm bằng cổng quang điện.
- **Chân trời sáng tạo (CTST):** Gồm $3$ bài trong Chương 7 gồm Động lượng và định luật bảo toàn động lượng, Các loại va chạm (tách rõ va chạm đàn hồi và va chạm mềm có tính toán định lượng), và Thực hành kiểm nghiệm bảo toàn động lượng.
- **Cánh diều (CD):** Trình bày Chủ đề 4 Bảo toàn động lượng gồm $2$ bài lớn là Động lượng và định luật bảo toàn động lượng, cùng Động lượng và năng lượng trong va chạm.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Điểm cốt lõi nhất để không bao giờ giải sai Chương Động lượng là luôn nhớ hai điều: **động lượng là vectơ** (nên phải chọn chiều dương hoặc cộng theo quy tắc hình bình hành), và **va chạm mềm luôn làm hao hụt cơ năng** (chỉ bảo toàn động lượng chứ không bảo toàn động năng). Hãy đi qua 4 dạng bài dưới đây từ dễ tới khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Động lượng và xung lượng của lực (F-t)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Vì $\vec{p} = m\vec{v}$ có hướng trùng với vận tốc, nên cộng động lượng của hai vật giống hệt cộng hai vectơ lực: cùng chiều thì cộng độ lớn, ngược chiều thì trừ độ lớn, vuông góc thì dùng Pythagore, tạo góc $\alpha$ thì dùng định lí cosin.
Đặc biệt, dạng tổng quát của định luật II Newton cho biết: **xung lượng của lực $\vec{F}_{\text{tb}}\Delta t$ bằng độ biến thiên động lượng $\Delta\vec{p} = \vec{p}_2 - \vec{p}_1$**. Khi một quả bóng đập vào tường rồi bật ngược trở lại, độ biến thiên vận tốc không phải bằng $0$ mà gấp đôi lên vì nó vừa phải hãm về $0$ vừa phải tăng tốc ngược trở ra! Nếu đề cho đồ thị lực va chạm theo thời gian $(F - t)$, tổng xung lượng $\Delta p$ chính là **diện tích hình phẳng dưới đồ thị $(F - t)$**.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một hệ gồm hai vật chuyển động thẳng đều: vật $1$ có khối lượng $m_1 = 2\text{ kg}$ chạy với tốc độ $v_1 = 3\text{ m/s}$, vật $2$ có khối lượng $m_2 = 1{,}5\text{ kg}$ chạy với tốc độ $v_2 = 4\text{ m/s}$. Tính độ lớn tổng động lượng của hệ trong ba trường hợp: hai vật đi cùng chiều, đi ngược chiều và đi theo hai hướng vuông góc nhau.

:::step-walkthrough
::step{number="1" title="Tính động lượng từng vật"}
$$p_1 = m_1 v_1 = 2 \cdot 3 = 6\text{ kg}\cdot\text{m/s}, \qquad p_2 = m_2 v_2 = 1{,}5 \cdot 4 = 6\text{ kg}\cdot\text{m/s}.$$
::
::step{number="2" title="Tổng hợp hai vectơ động lượng theo từng góc hợp"}
- Cùng chiều ($\alpha = 0^\circ$): $p = p_1 + p_2 = 6 + 6 = 12\text{ kg}\cdot\text{m/s}$.
- Ngược chiều ($\alpha = 180^\circ$): $p = |p_1 - p_2| = |6 - 6| = 0\text{ kg}\cdot\text{m/s}$.
- Vuông góc ($\alpha = 90^\circ$): $p = \sqrt{p_1^2 + p_2^2} = \sqrt{6^2 + 6^2} = 6\sqrt{2} \approx 8{,}49\text{ kg}\cdot\text{m/s}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một quả bóng đá khối lượng $m = 0{,}4\text{ kg}$ bay theo phương ngang với tốc độ $v_1 = 15\text{ m/s}$ đập vuông góc vào một bức tường cứng rồi nảy ngược trở lại đúng phương cũ với tốc độ $v_2 = 10\text{ m/s}$. Thời gian bóng tiếp xúc với tường là $\Delta t = 0{,}05\text{ s}$. Tính độ lớn độ biến thiên động lượng của bóng và lực trung bình do tường tác dụng lên bóng.

:::step-walkthrough
::step{number="1" title="Chọn chiều dương để giữ đúng dấu ngược chiều"}
Chọn chiều dương là chiều bóng bay **tới** tường. Khi đó:
- Trước va chạm: $v_1 = +15\text{ m/s} \Rightarrow p_1 = 0{,}4 \cdot 15 = +6\text{ kg}\cdot\text{m/s}$.
- Sau va chạm bật ngược lại: $v_2 = -10\text{ m/s} \Rightarrow p_2 = 0{,}4 \cdot (-10) = -4\text{ kg}\cdot\text{m/s}$.
::
::step{number="2" title="Tính độ biến thiên động lượng và lực trung bình"}
$$\Delta p = p_2 - p_1 = -4 - 6 = -10\text{ kg}\cdot\text{m/s}.$$
Độ lớn xung lượng là $|\Delta p| = 10\text{ N}\cdot\text{s}$. Lực trung bình tường đẩy ngược bóng ra:
$$F_{\text{tb}} = \frac{|\Delta p|}{\Delta t} = \frac{10}{0{,}05} = 200\text{ N}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Trong một thử nghiệm an toàn ô tô, hành khách có khối lượng $m = 60\text{ kg}$ đang ngồi trên xe chạy với tốc độ $v_0 = 20\text{ m/s}$ ($72\text{ km/h}$) khi xe đâm vào chướng ngại vật và dừng hẳn. Lực cản tác dụng lên hành khách theo thời gian $(F - t)$ có dạng một tam giác cân đỉnh nhọn (bắt đầu từ $0$, tăng tuyến tính lên $F_{\max}$, rồi giảm tuyến tính về $0$).
1. Nếu không có túi khí, thời gian va chạm chỉ kéo dài $\Delta t_1 = 0{,}04\text{ s}$. Tính lực cực đại $F_{\max 1}$ tác dụng lên hành khách.
2. Nếu có túi khí làm thời gian va chạm kéo dài thành $\Delta t_2 = 0{,}20\text{ s}$, lực cực đại $F_{\max 2}$ giảm còn bao nhiêu?

:::method-compare
::method-tab{title="Góc nhìn 1: Tính trực tiếp qua diện tích đồ thị (F-t)"}
Độ lớn độ biến thiên động lượng của hành khách trong cả hai trường hợp đều bằng nhau:
$$|\Delta p| = |0 - mv_0| = 60 \cdot 20 = 1200\text{ N}\cdot\text{s}.$$
Diện tích tam giác trên đồ thị $(F - t)$ là $S = \frac{1}{2} F_{\max} \cdot \Delta t = |\Delta p|$, suy ra $F_{\max} = \frac{2|\Delta p|}{\Delta t}$:
- Không túi khí: $F_{\max 1} = \frac{2 \cdot 1200}{0{,}04} = 60\,000\text{ N} = 60\text{ kN}$ (cực kì nguy hiểm!).
- Có túi khí: $F_{\max 2} = \frac{2 \cdot 1200}{0{,}20} = 12\,000\text{ N} = 12\text{ kN}$ (giảm $5$ lần).
::
::method-tab{title="Góc nhìn 2: Tỉ lệ nghịch từ lực trung bình"}
Với đồ thị hình tam giác đối xứng, lực trung bình luôn bằng một nửa lực cực đại: $F_{\text{tb}} = \frac{F_{\max}}{2}$.
Khi $\Delta t$ tăng từ $0{,}04\text{ s}$ lên $0{,}20\text{ s}$ (tăng $5$ lần), mà xung lượng $\Delta p$ giữ nguyên không đổi, thì cả lực trung bình lẫn lực cực đại đều giảm đi đúng $5$ lần!
Từ $F_{\text{tb}1} = \frac{1200}{0{,}04} = 30\text{ kN} \Rightarrow F_{\max 1} = 60\text{ kN}$, chia ngay cho $5$ được $F_{\max 2} = 12\text{ kN}$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Bảo toàn động lượng trong va chạm mềm và va chạm đàn hồi" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trong một hệ kín (không có ngoại lực, hoặc nội lực va chạm lớn áp đảo ngoại lực trong khoảnh khắc ngắn ngủi), tổng động lượng trước và sau va chạm luôn bằng nhau: $m_1\vec{v}_1 + m_2\vec{v}_2 = m_1\vec{v}_1' + m_2\vec{v}_2'$.
- **Va chạm mềm (hai vật dính chặt làm một):** Động lượng bảo toàn nên ra ngay vận tốc chung $V = \frac{m_1 v_1 + m_2 v_2}{m_1 + m_2}$, nhưng **một phần động năng đã biến mất thành nhiệt và tiếng nổ** ($Q = W_{\text{đ trước}} - W_{\text{đ sau}} > 0$).
- **Va chạm đàn hồi trực diện:** Không bị biến dạng vĩnh viễn hay mất nhiệt, nên bảo toàn **cả động lượng lẫn tổng động năng**. Đặc biệt, nếu hai vật có khối lượng bằng nhau ($m_1 = m_2$), sau va chạm đàn hồi trực diện chúng đơn giản **đổi vận tốc cho nhau**.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một toa tàu hỏa khối lượng $m_1 = 10\text{ tấn}$ đang chạy thẳng đều với tốc độ $v_1 = 4\text{ m/s}$ đến móc nối vào toa tàu thứ hai có khối lượng $m_2 = 10\text{ tấn}$ đang đứng yên trên đường ray ngang không ma sát. Sau va chạm hai toa dính vào nhau chuyển động cùng vận tốc. Tính tốc độ chung của hai toa sau khi móc nối và nhiệt lượng tỏa ra trong quá trình đó.

:::step-walkthrough
::step{number="1" title="Áp dụng bảo toàn động lượng tìm vận tốc chung"}
Đổi $m_1 = m_2 = 10\,000\text{ kg}$. Bảo toàn động lượng theo chiều chạy ban đầu:
$$m_1 v_1 + 0 = (m_1 + m_2)V \Rightarrow V = \frac{10\,000 \cdot 4}{10\,000 + 10\,000} = 2\text{ m/s}.$$
::
::step{number="2" title="Tính phần động năng chuyển hóa thành nhiệt và biến dạng"}
- Động năng ban đầu: $W_{\text{đ trước}} = \frac{1}{2}m_1 v_1^2 = \frac{1}{2} \cdot 10\,000 \cdot 4^2 = 80\,000\text{ J}$.
- Động năng lúc sau: $W_{\text{đ sau}} = \frac{1}{2}(m_1 + m_2)V^2 = \frac{1}{2} \cdot 20\,000 \cdot 2^2 = 40\,000\text{ J}$.
Nhiệt lượng tỏa ra: $Q = 80\,000 - 40\,000 = 40\,000\text{ J} = 40\text{ kJ}$ (một nửa năng lượng đã tiêu tán!).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong bài thực hành kiểm nghiệm định luật bảo toàn động lượng trên đệm khí nằm ngang, xe lăn $1$ khối lượng $m_1 = 0{,}4\text{ kg}$ chạy sang phải qua cổng quang điện $A$ với tốc độ $1{,}5\text{ m/s}$, đến va chạm mềm dính chặt vào xe lăn $2$ khối lượng $m_2 = 0{,}6\text{ kg}$ đang chạy sang trái qua cổng quang điện $B$ với tốc độ $0{,}5\text{ m/s}$. Xác định chiều chuyển động và tốc độ chung của hai xe ngay sau va chạm.

:::step-walkthrough
::step{number="1" title="Gắn dấu đại số rõ ràng theo chiều dương sang phải"}
Chọn chiều dương hướng sang phải: $v_1 = +1{,}5\text{ m/s}$, còn xe $2$ chạy sang trái nên $v_2 = -0{,}5\text{ m/s}$.
::
::step{number="2" title="Tính vận tốc chung và đọc hướng từ dấu kết quả"}
$$V = \frac{m_1 v_1 + m_2 v_2}{m_1 + m_2} = \frac{0{,}4 \cdot 1{,}5 + 0{,}6 \cdot (-0{,}5)}{0{,}4 + 0{,}6} = \frac{0{,}6 - 0{,}3}{1{,}0} = +0{,}3\text{ m/s}.$$
Vì $V > 0$, sau va chạm cả hai xe dính vào nhau tiếp tục chạy **sang phải** với tốc độ $0{,}3\text{ m/s}$.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một quả bi-a khối lượng $m_1 = 1\text{ kg}$ chuyển động trên mặt bàn ngang nhẵn với tốc độ $v_1 = 6\text{ m/s}$ đến va chạm đàn hồi trực diện vào quả bi thứ hai khối lượng $m_2 = 2\text{ kg}$ đang đứng yên ($v_2 = 0$). Tính vận tốc của từng quả bi ngay sau va chạm.

:::method-compare
::method-tab{title="Góc nhìn 1: Giải hệ bảo toàn động lượng và động năng"}
Chọn chiều dương theo chiều chuyển động ban đầu của $m_1$:
- Bảo toàn động lượng: $1 \cdot 6 = 1\cdot v_1' + 2\cdot v_2' \Rightarrow v_1' = 6 - 2v_2'$.
- Bảo toàn động năng: $\frac{1}{2}\cdot 1\cdot 6^2 = \frac{1}{2}\cdot 1\cdot (v_1')^2 + \frac{1}{2}\cdot 2\cdot (v_2')^2 \Rightarrow (v_1')^2 + 2(v_2')^2 = 36$.
Thay $v_1' = 6 - 2v_2'$ vào:
$$(6 - 2v_2')^2 + 2(v_2')^2 = 36 \Leftrightarrow 36 - 24v_2' + 6(v_2')^2 = 36 \Leftrightarrow 6v_2'(v_2' - 4) = 0.$$
Loại nghiệm $v_2' = 0$ (trạng thái chưa va chạm), ta được $v_2' = +4\text{ m/s}$ và $v_1' = 6 - 8 = -2\text{ m/s}$.
Vậy bi nhẹ $m_1$ bật ngược lại với tốc độ $2\text{ m/s}$, bi nặng $m_2$ tiến tới với tốc độ $4\text{ m/s}$.
::
::method-tab{title="Góc nhìn 2: Phương pháp vận tốc khối tâm trong 10 giây"}
Vận tốc khối tâm của hệ hai vật luôn không đổi trong suốt quá trình va chạm:
$$v_C = \frac{m_1 v_1 + m_2 v_2}{m_1 + m_2} = \frac{1 \cdot 6 + 2 \cdot 0}{1 + 2} = 2\text{ m/s}.$$
Trong hệ quy chiếu gắn với khối tâm, va chạm đàn hồi chỉ làm vận tốc mỗi vật **đảo dấu đối xứng qua $v_C$**, dẫn tới hai công thức tuyến tính cực gọn:
$$v_1' = 2v_C - v_1 = 2\cdot 2 - 6 = -2\text{ m/s}, \qquad v_2' = 2v_C - v_2 = 2\cdot 2 - 0 = +4\text{ m/s}.$$
Không cần khai triển bất kì phương trình bậc hai nào!
::
:::

::::

::::problem-type-tab{title="Dạng 3: Đạn nổ, chuyển động bằng phản lực và bảo toàn theo một phương" badge="3 ví dụ"}

### Hiểu gốc vấn đề

1. **Đạn nổ và tên lửa phản lực:** Khi một vật đứng yên bất ngờ nổ tách thành hai mảnh (hoặc tên lửa phụt dòng khí nóng về phía sau), tổng động lượng ban đầu bằng $\vec{0}$ nên $\vec{p}_1 + \vec{p}_2 = \vec{0}$. Hai mảnh bắt buộc bay ngược chiều nhau với $\frac{v_1}{v_2} = \frac{m_2}{m_1}$, và từ $p^2 = 2m W_{\text{đ}}$, mảnh nhẹ hơn luôn nhận nhiều động năng hơn!
2. **Bảo toàn cục bộ theo phương ngang $Ox$:** Khi một bao cát rơi thẳng đứng xuống một chiếc xe lăn đang chạy ngang không ma sát, theo phương thẳng đứng mặt đường phải tăng vọt phản lực để hãm bao cát lại nên động lượng thẳng đứng **không** bảo toàn. Nhưng theo phương ngang, chẳng có lực ngoài nào cản cả (cả bao cát và trọng lực đều thẳng đứng), nên **động lượng theo phương ngang $p_x$ vẫn bảo toàn tuyệt đối**!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một khẩu pháo có khối lượng $M = 500\text{ kg}$ đặt trên mặt đường ngang không ma sát bắn ra một viên đạn khối lượng $m = 2\text{ kg}$ theo phương ngang với tốc độ $v = 400\text{ m/s}$ so với mặt đất. Tính tốc độ giật lùi của khẩu pháo ngay sau khi bắn.

:::step-walkthrough
::step{number="1" title="Viết bảo toàn động lượng cho hệ pháo và đạn"}
Trước khi bắn cả pháo và đạn đều đứng yên ($p_{\text{trước}} = 0$). Sau khi bắn:
$$m\vec{v} + M\vec{V} = \vec{0}.$$
::
::step{number="2" title="Tính tốc độ giật lùi"}
Về độ lớn: $M V = m v \Rightarrow V = \frac{m}{M} v = \frac{2}{500} \cdot 400 = 1{,}6\text{ m/s}$ (hướng ngược chiều viên đạn bay).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một xe đẩy khối lượng $M = 8\text{ kg}$ đang chạy đều theo phương ngang không ma sát trên đường ray với tốc độ $v_0 = 5\text{ m/s}$. Người ta thả rơi thẳng đứng một bao cát khối lượng $m = 2\text{ kg}$ từ trên cao xuống dính gọn vào lòng xe. Tính tốc độ của xe ngay sau khi bao cát rơi vào xe.

:::step-walkthrough
::step{number="1" title="Kiểm tra phương bảo toàn động lượng"}
Bao cát rơi xuống mang động lượng theo phương thẳng đứng bị mặt ray triệt tiêu, nhưng theo phương ngang $Ox$, bao cát có vận tốc ngang ban đầu bằng $0$ và mặt ray không có ma sát. Do đó động lượng hệ $(M + m)$ bảo toàn theo phương ngang.
::
::step{number="2" title="Tính tốc độ mới theo phương ngang"}
$$M v_0 + m \cdot 0 = (M + m) V \Rightarrow V = \frac{8 \cdot 5}{8 + 2} = 4\text{ m/s}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một quả pháo khối lượng $2m$ đang bay theo phương ngang ở đỉnh quỹ đạo với tốc độ $v_0 = 100\text{ m/s}$ thì nổ tách thành hai mảnh có khối lượng bằng nhau (mỗi mảnh có khối lượng $m$). Ngay sau khi nổ, mảnh thứ nhất bay thẳng đứng hướng xuống dưới với tốc độ $v_1 = 100\text{ m/s}$. Bỏ qua tác dụng của trọng lực trong khoảnh khắc nổ rất ngắn. Xác định hướng và tốc độ bay của mảnh thứ hai.

:::method-compare
::method-tab{title="Góc nhìn 1: Dựng tam giác vectơ động lượng"}
Trước khi nổ, động lượng ban đầu $\vec{p}_0$ nằm ngang có độ lớn $p_0 = 2m v_0 = 200m$.
Sau khi nổ: $\vec{p}_0 = \vec{p}_1 + \vec{p}_2$, trong đó $\vec{p}_1$ thẳng đứng xuống dưới có độ lớn $p_1 = m v_1 = 100m$.
Vì $\vec{p}_1 \perp \vec{p}_0$, tam giác vectơ ghép $\vec{p}_2 = \vec{p}_0 - \vec{p}_1$ là tam giác vuông có cạnh huyền là $p_2$:
$$p_2 = \sqrt{p_0^2 + p_1^2} = \sqrt{(200m)^2 + (100m)^2} = 100\sqrt{5}m.$$
Suy ra tốc độ mảnh $2$ là $v_2 = \frac{p_2}{m} = 100\sqrt{5} \approx 223{,}6\text{ m/s}$, hướng chếch lên trên tạo với phương ngang một góc $\alpha$ thỏa $\tan\alpha = \frac{p_1}{p_0} = \frac{1}{2} \Rightarrow \alpha \approx 26{,}6^\circ$.
::
::method-tab{title="Góc nhìn 2: Chiếu tọa độ lên hai trục Ox và Oy"}
Chọn $Ox$ nằm ngang theo chiều $\vec{v}_0$, $Oy$ thẳng đứng hướng lên trên:
- Chiếu $Ox$: $2m v_0 = 0 + m v_{2x} \Rightarrow v_{2x} = 2v_0 = 200\text{ m/s}$.
- Chiếu $Oy$: $0 = -m v_1 + m v_{2y} \Rightarrow v_{2y} = +v_1 = +100\text{ m/s}$ (chứng tỏ mảnh $2$ bắt buộc bay chếch lên!).
Tốc độ mảnh $2$: $v_2 = \sqrt{v_{2x}^2 + v_{2y}^2} = \sqrt{200^2 + 100^2} = 100\sqrt{5} \approx 223{,}6\text{ m/s}$, góc chếch lên $\tan\alpha = \frac{100}{200} = 0{,}5$.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Kết hợp bảo toàn động lượng và bảo toàn cơ năng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đây là dạng bài tổng hợp kinh điển của Cơ học 10 (con lắc đạn đạo, bi va chạm rồi leo máng cong hoặc nén lò xo). Muốn không bao giờ bị lẫn lộn công thức, em hãy chia chuyển động thành **hai cảnh phim tách biệt**:
- **Cảnh 1 (Va chạm mềm tức thời):** Xảy ra trong tích tắc, chỉ dùng **Bảo toàn động lượng** (tuyệt đối không dùng bảo toàn cơ năng vì sinh nhiệt).
- **Cảnh 2 (Hệ cùng văng lên hoặc nén lò xo sau va chạm):** Không còn va chạm nữa, dây treo không sinh công và trọng lực/lò xo là lực thế, nên lúc này mới dùng **Bảo toàn cơ năng** (nhưng không dùng bảo toàn động lượng vì có trọng lực hoặc lực đàn hồi ngoài kéo).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một viên bi $m = 0{,}2\text{ kg}$ được thả không vận tốc đầu trượt dọc theo một máng cong trơn nhẵn từ độ cao $h = 0{,}8\text{ m}$ xuống mặt sàn ngang không ma sát, lấy $g = 10\text{ m/s}^2$. Tại mặt sàn ngang, bi $m$ va chạm mềm vào bi $M = 0{,}6\text{ kg}$ đang đứng yên. Tính tốc độ của bi $m$ ngay trước va chạm và tốc độ chung của hai bi ngay sau va chạm.

:::step-walkthrough
::step{number="1" title="Cảnh 1 trên máng cong: Dùng bảo toàn cơ năng"}
Trượt không ma sát từ độ cao $h = 0{,}8\text{ m}$, tốc độ của bi $m$ tại chân máng là:
$$v_0 = \sqrt{2gh} = \sqrt{2 \cdot 10 \cdot 0{,}8} = 4\text{ m/s}.$$
::
::step{number="2" title="Cảnh 2 lúc va chạm mềm: Dùng bảo toàn động lượng"}
$$m v_0 = (m + M)V \Rightarrow V = \frac{0{,}2 \cdot 4}{0{,}2 + 0{,}6} = 1\text{ m/s}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một khối gỗ khối lượng $M = 0{,}98\text{ kg}$ nằm yên trên mặt bàn ngang nhẵn, gắn với một đầu lò xo nằm ngang có độ cứng $k = 100\text{ N/m}$ (đầu kia của lò xo gắn cố định vào tường). Một viên đạn khối lượng $m = 20\text{ g}$ bay theo phương dọc trục lò xo với tốc độ $v_0 = 250\text{ m/s}$ đến găm chặt vào khối gỗ. Tính độ nén cực đại của lò xo sau va chạm.

:::step-walkthrough
::step{number="1" title="Giai đoạn 1: Đạn găm vào gỗ (Bảo toàn động lượng)"}
Đổi $m = 0{,}02\text{ kg}$. Trong khoảnh khắc đạn xuyên vào gỗ, lò xo chưa kịp nén đáng kể nên lực đàn hồi vẫn bằng $0$:
$$V = \frac{m v_0}{m + M} = \frac{0{,}02 \cdot 250}{0{,}02 + 0{,}98} = 5\text{ m/s}.$$
::
::step{number="2" title="Giai đoạn 2: Hệ (m + M) nén lò xo tới khi dừng (Bảo toàn cơ năng)"}
Toàn bộ động năng ngay sau va chạm chuyển thành thế năng đàn hồi cực đại của lò xo ($\frac{1}{2}k\Delta l_{\max}^2$):
$$\frac{1}{2}(m + M)V^2 = \frac{1}{2}k \Delta l_{\max}^2 \Rightarrow \Delta l_{\max} = V\sqrt{\frac{m + M}{k}} = 5\sqrt{\frac{1}{100}} = 0{,}5\text{ m}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một viên đạn khối lượng $m = 10\text{ g}$ bay ngang với tốc độ $v_0 = 400\text{ m/s}$ đến găm vào một khối gỗ khối lượng $M = 1{,}99\text{ kg}$ đang đứng yên, treo ở đầu sợi dây mảnh nhẹ dài $l = 1\text{ m}$. Lấy $g = 10\text{ m/s}^2$, bỏ qua sức cản không khí và kích thước khối gỗ. Tính góc lệch cực đại $\alpha_{\max}$ của dây treo so với phương thẳng đứng và phần trăm động năng ban đầu đã chuyển hóa thành nhiệt trong va chạm.

:::method-compare
::method-tab{title="Góc nhìn 1: Tách hai giai đoạn Động lượng rồi Cơ năng"}
Đổi $m = 0{,}01\text{ kg}$.
1) Giai đoạn va chạm mềm (dây vẫn thẳng đứng, bảo toàn động lượng ngang):
$$m v_0 = (m + M)V \Rightarrow V = \frac{0{,}01 \cdot 400}{0{,}01 + 1{,}99} = 2\text{ m/s}.$$
2) Giai đoạn văng lên (bảo toàn cơ năng):
$$\frac{1}{2}(m + M)V^2 = (m + M)g l (1 - \cos\alpha_{\max}) \Rightarrow 1 - \cos\alpha_{\max} = \frac{V^2}{2gl} = \frac{4}{20} = 0{,}2.$$
Suy ra $\cos\alpha_{\max} = 0{,}8 \Rightarrow \alpha_{\max} \approx 36{,}87^\circ$.
Phần trăm cơ năng mất đi chuyển thành nhiệt:
$$\frac{W_{\text{đ}0} - W_{\text{đ}1}}{W_{\text{đ}0}} = \frac{800 - 4}{800} = 99{,}5\%.$$
::
::method-tab{title="Góc nhìn 2: Dùng liên hệ $p^2 = 2m W_{\text{đ}}$ đọc ngay phần trăm nhiệt"}
Vì động lượng ngay trước và sau va chạm bằng nhau ($p_0 = p_1$) và vật $M$ ban đầu đứng yên, tỉ số động năng sau trên trước viết ra ngay trong một dòng:
$$\frac{W_{\text{đ}1}}{W_{\text{đ}0}} = \frac{p_1^2 / [2(m + M)]}{p_0^2 / (2m)} = \frac{m}{m + M} = \frac{0{,}01}{2{,}00} = 0{,}5\%.$$
Suy ra ngay $99{,}5\%$ động năng đã biến thành nhiệt mà chẳng cần tính từng giá trị $W_{\text{đ}0}$ hay $W_{\text{đ}1}$! (Kỹ thuật này dùng y hệt cho bài toán phóng xạ hạt nhân ở lớp 12.)
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương Động lượng ngắn gọn nhưng các đề thi hay gài bẫy về dấu và ranh giới bảo toàn cơ năng. Em kiểm tra nhanh 4 điểm sau để tránh mất điểm oan.

::trap-alert{title="Vướng 1: Quên dấu âm khi vật bật ngược lại lúc tính độ biến thiên động lượng"}
Quả bóng đập vào tường với tốc độ $v$ rồi bật ngược lại cũng với tốc độ $v$. Nhiều bạn lấy $mv - mv = 0$ rồi kết luận lực tác dụng bằng $0$! Nhưng khi đổi chiều ngược lại, vận tốc đã đổi dấu từ $+v$ sang $-v$, nên độ lớn độ biến thiên động lượng phải là $2mv$. **Cách tự gỡ:** Vẽ mũi tên chiều dương trước khi thay số, hễ mũi tên vận tốc quay ngược chiều dương thì viết ngay dấu trừ phía trước.
::

::trap-alert{title="Vướng 2: Bảo toàn cơ năng xuyên qua giai đoạn va chạm mềm"}
Trong bài con lắc đạn đạo, viết thẳng $\frac{1}{2}mv_0^2 = (m + M)gh$ sẽ làm kết quả sai lệch tới vài chục hoặc hàng trăm lần (vì như ở Ví dụ 3 Dạng 4, tới $99{,}5\%$ động năng bị đốt nóng thành nhiệt ngay lúc đạn xuyên vào gỗ!). **Cách tự gỡ:** Luôn tự kiểm tra xem có chữ "găm vào", "dính vào nhau" không; nếu có, tuyệt đối tách riêng bước va chạm mềm chỉ dùng bảo toàn động lượng.
::

::trap-alert{title="Vướng 3: Cộng đại số động lượng khi hai vật không chuyển động cùng đường thẳng"}
Khi hai mảnh đạn bay vuông góc hoặc hợp góc $60^\circ$, một số bạn cộng thẳng $p = p_1 + p_2$ như đại lượng vô hướng. **Cách tự gỡ:** Hãy nhớ động lượng là anh em họ với vận tốc (đều mang dấu mũi tên $\vec{p}$), nên hai hướng khác nhau bắt buộc vẽ hình bình hành hoặc chiếu lên $Ox, Oy$.
::

::trap-alert{title="Vướng 4: Hiểu nhầm vai trò túi khí ô tô và va chạm đàn hồi"}
Trong Phần II Đúng/Sai, đề hay hỏi: "Túi khí giúp giảm độ biến thiên động lượng của hành khách" (Sai, $\Delta p = 0 - mv_0$ không đổi; túi khí chỉ kéo dài $\Delta t$ để giảm lực va chạm trung bình). Tương tự, thấy hai vật tách rời nhau sau va chạm vẫn có thể là va chạm không đàn hồi; chỉ được bảo toàn động năng khi đề ghi rõ "va chạm đàn hồi". **Cách tự gỡ:** Gặp câu túi khí/đệm nhảy cao, kiểm tra lại hệ thức $F_{\text{tb}} = \frac{\Delta p}{\Delta t}$ xem tử số giữ nguyên còn mẫu số tăng lên.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này tổng hợp thiết kế tương tác, ma trận kỳ thi và các lưu ý kỹ thuật cho Chương 5 Vật lí 10 trên Ahademy:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (bảng GFM so sánh va chạm mềm và đàn hồi theo $4$ tiêu chí, `::trap-alert`, `::spoiler`, `:::step-walkthrough`, `:::method-compare`), `StemMarkdownRenderer` (`\vec{p}`, `\Delta\vec{p}`, căn thức, `cases`), `math-2d` (tam giác cộng vectơ động lượng $\vec{p}_1 + \vec{p}_2 = \vec{p}$ trong mặt phẳng 2D).
- **Khối mới cần xây dựng (`physics-motion-graph` chế độ xung lượng $(F-t)$ P1, `physics-fbd` chế độ va chạm 2 trạng thái P1, và `::experiment-lab-card` P0):**
  - `physics-motion-graph` chế độ `impulse_comparison`: vẽ hai đường cong lực va chạm theo thời gian có cùng diện tích $\Delta p$ (không túi khí nhọn hẹp vs có túi khí bè rộng).

```physics-motion-graph
{
  "mode": "impulse_comparison",
  "tDomain": [0, 0.2],
  "panels": [
    {
      "axisY": "F (kN)",
      "yDomain": [0, 25],
      "curves": [
        { "id": "hard", "label": "Không túi khí (dt = 0.02 s)", "points": [[0,0],[0.01,20],[0.02,0]], "shadeArea": true },
        { "id": "airbag", "label": "Có túi khí (dt = 0.10 s)", "points": [[0,0],[0.05,4],[0.10,0]], "shadeArea": true }
      ]
    }
  ]
}
```

- **`physics-fbd` chế độ va chạm 2 trạng thái Trước và Sau (P1):** Hiển thị hai vật trên trục $Ox$, cập nhật dấu vận tốc và thanh so sánh tổng động lượng so với tổng động năng.
- **`::experiment-lab-card` (P0):** Mô tả thí nghiệm bắt buộc đo tốc độ hai xe lăn trên đệm khí qua $2$ cổng quang điện trước và sau va chạm để kiểm chứng $p_{\text{trước}} \approx p_{\text{sau}}$ trong giới hạn sai số.

### Trình tự bài giảng gợi ý và liên kết đề thi

1. **Cách bày nội dung tối ưu:** Khung so sánh $2$ cột Va chạm mềm vs Va chạm đàn hồi; sơ đồ $3$ bước Trước $\to$ Trong $\to$ Sau kèm tam giác vectơ khép kín; gắn cờ cảnh báo ranh giới con lắc đạn đạo (Giai đoạn 1 bảo toàn $\vec{p}$, không bảo toàn $W$ $\to$ Giai đoạn 2 bảo toàn $W$, không bảo toàn $\vec{p}$); đồ thị $(F-t)$ so sánh hai đường cong cùng diện tích.

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 | Trụ cột tính toán cho phóng xạ và phản ứng hạt nhân 12 ($p^2 = 2mW_{\text{đ}}$, tam giác động lượng) và thuyết động học phân tử khí 12 | NB đến VDC | Khí lí tưởng 12, Hạt nhân 12 |
| ĐGNL HSA, V-ACT, TSA | Đọc đồ thị lực va chạm $(F-t)$, phân tích thí nghiệm xe lăn đệm khí và an toàn giao thông (túi khí, dây đai) | TH đến VDC | Cụm đọc hiểu Khoa học tự nhiên |

- **Ma trận bài tập tương tự:** Nhóm A (NB, 4 câu: định nghĩa/đơn vị, hệ kín, va chạm đàn hồi vs mềm, túi khí và phản lực); Nhóm B (TH, 5 câu: tổng hợp động lượng cùng phương/vuông góc, lực bật tường, va chạm mềm 1D và nhiệt lượng, súng giật); Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai: bảng số liệu thí nghiệm cổng quang điện và đồ thị $(F-t)$); Nhóm D (VDC, 2 câu Phần III Trả lời ngắn: con lắc đạn đạo, đạn nổ trên quỹ đạo parabol, va chạm đàn hồi nhiều bước).

### Điểm mù kỹ thuật cần lưu ý

1. **Cầu nối trực tiếp lên lớp 12:** Áp suất khí lí tưởng $p = \frac{1}{3}\mu m\overline{v^2}$ xây từ xung lượng va chạm $\Delta p = 2mv_x$, và phản ứng hạt nhân dùng lại nguyên vẹn tam giác vectơ động lượng kết hợp $p^2 = 2mW_{\text{đ}}$. Cần gắn thẻ `::formula-bridge` nối thẳng lớp 10 và lớp 12.
2. **Thí nghiệm băng đệm khí và tấm chắn sáng chữ U:** Cần mô phỏng trực quan cách đo bề rộng tấm chắn sáng $\Delta s$ chia cho thời gian chắn $\Delta t$ để ra vận tốc tức thời $v = \frac{\Delta s}{\Delta t}$, vì đây là chi tiết hay hỏi trong Phần II Đúng/Sai.
3. **Bài toán lưu lượng dòng nước hoặc băng tải cát:** Đề ĐGNL và HSG hay hỏi lực đẩy của vòi phun nước với lưu lượng $\mu = \frac{\Delta m}{\Delta t}$ ($\text{kg/s}$) đập vào tường ($F = \frac{\Delta m}{\Delta t} v$), xử lí gọn trong $2$ dòng bằng $F = \frac{\Delta p}{\Delta t}$.
4. **Trùng kí hiệu $p$ (động lượng) với $p$ (áp suất) và $P$ (trọng lực):** Luôn viết vectơ $\vec{p}$ hoặc chú thích rõ ngữ cảnh khi chuyển sang lớp 12.
5. **Tam giác vectơ không vuông ($60^\circ, 120^\circ$):** Cần dạy quy trình $2$ bước vẽ tam giác khép kín rồi dùng định lí cosin hoặc định lí sin với độ dài các cạnh là $\sqrt{2m_i W_{\text{đ}i}}$.
