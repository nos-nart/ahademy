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

# Chương 2: Động học

## 1. Bắt đầu nhẹ nhàng: Hai bức ảnh kể toàn bộ chuyện chuyển động

Nếu ở THCS em đã quen giải mọi bài toán chuyển động bằng một chữ $s$ cho quãng đường và một chữ $v$ cho vận tốc, sang Vật lí 10 em sẽ thấy sách chia tách rất rõ giữa **quãng đường $s$** với **độ dịch chuyển $\vec{d}$**, giữa **tốc độ** với **vận tốc $\vec{v}$**, rồi thêm ba đồ thị xếp chồng nhau. Nghe có vẻ nhiều khái niệm mới, nhưng thật ra toàn bộ Chương Động học chỉ mô tả cách một vật di chuyển qua thời gian mà chưa cần hỏi ai đã đẩy nó.

Hãy hình dung qua hai tình huống quen thuộc mỗi ngày:

- **Đồng hồ công-tơ-mét và bản đồ GPS:** Nếu em chạy đúng $1$ vòng quanh sân vận động dài $400\text{ m}$ rồi dừng ngay tại vạch xuất phát, đồng hồ thể thao báo quãng đường $s = 400\text{ m}$ (số bước chân thật đã chạy), còn định vị GPS nối điểm đầu với điểm cuối lại thấy em chẳng rời khỏi vạch xuất phát chút nào, tức độ dịch chuyển $d = 0\text{ m}$! Vì tách rõ "đi được tổng cộng bao xa" ($s$, luôn không âm) và "lệch khỏi chỗ cũ bao nhiêu theo hướng nào" ($\vec{d}$, có thể âm hoặc bằng $0$), ta mới giải thích được chuyển động có quay đầu.
- **Gia tốc không phải "chạy nhanh", mà là "đổi vận tốc nhanh cỡ nào":** Một chiếc xe chạy thẳng đều $100\text{ km/h}$ không hề đổi vận tốc nên gia tốc $a = 0$. Ngược lại, một chiếc xe đạp đang phanh nhẹ từ $15\text{ km/h}$ xuống $0$ lại có gia tốc khác $0$ và hướng ngược chiều chạy.

Các đơn vị chuẩn SI xuyên suốt chương là mét ($\text{m}$) cho $s, d$; mét trên giây ($\text{m/s}$) cho tốc độ và vận tốc (với quy đổi hay dùng $1\text{ m/s} = 3{,}6\text{ km/h}$); và $\text{m/s}^2$ cho gia tốc $a, g$. Ở cuối mục 1, em có thể mở nhanh phần đối chiếu $3$ bộ sách giáo khoa để biết thứ tự bài trên lớp của mình.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều dùng kí hiệu $d$ cho độ dịch chuyển đại số trên một trục (vẫn giữ $x$ cho phương trình tọa độ hai vật gặp nhau), chỉ khác cách chia bài:

- **Kết nối tri thức với cuộc sống (KNTT):** Triển khai chi tiết thành $8$ bài từ Độ dịch chuyển và quãng đường, Vận tốc, Đồ thị $(d-t)$, Gia tốc, Đồ thị $(v-t)$, Chuyển động biến đổi đều, Rơi tự do đến Chuyển động ném (ném ngang và giới thiệu ném xiên).
- **Chân trời sáng tạo (CTST):** Gom thành $4$ bài lớn gồm Mô tả chuyển động, Chuyển động biến đổi, Sự rơi tự do và Chuyển động ném; nhấn mạnh cách đọc độ dốc tiếp tuyến trên đồ thị $(d-t), (v-t)$ và diện tích dưới đồ thị $(v-t)$.
- **Cánh diều (CD):** Trình bày Chủ đề 1 Mô tả chuyển động ($4$ bài), tách riêng phần tổng hợp độ dịch chuyển và vận tốc trước khi sang gia tốc; bài Chuyển động ném đặt nối tiếp sang phần ứng dụng động lực học.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Động học có $5$ dạng trụ cột rất rõ ràng. Ở mỗi tab bên dưới, em hãy đọc kỹ phần **Hiểu gốc vấn đề** để thấy mọi công thức đều suy ra tự nhiên từ định nghĩa, rồi luyện dần qua $3$ ví dụ từ dễ tới khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Độ dịch chuyển, quãng đường và cộng vận tốc" badge="3 ví dụ"}

### Hiểu gốc vấn đề

1. **Quãng đường và độ dịch chuyển:** Quãng đường $s$ cộng dồn độ dài từng đoạn đường thực sự đã đi qua. Độ dịch chuyển $\vec{d}$ chỉ nối thẳng từ điểm xuất phát đầu tiên đến điểm kết thúc cuối cùng. Vì thế luôn có $d \le s$, và dấu bằng chỉ xảy ra khi vật đi một mạch thẳng không hề đổi chiều. Tương ứng, tốc độ trung bình bằng $\frac{s}{\Delta t}$, còn độ lớn vận tốc trung bình bằng $\frac{d}{\Delta t}$.
2. **Công thức cộng vận tốc $\vec{v}_{13} = \vec{v}_{12} + \vec{v}_{23}$:** Hãy nghĩ đến việc em đi bộ trên thang cuốn trong siêu thị. Nếu em bước lên với vận tốc $1\text{ m/s}$ so với bậc thang ($\vec{v}_{12}$) và bản thân thang cuốn trôi đi $0{,}5\text{ m/s}$ so với mặt sàn ($\vec{v}_{23}$), thì người đứng dưới sàn thấy em trôi đi với tổng hợp vectơ của cả hai chuyển động đó ($\vec{v}_{13}$). Chỉ cần gắn đúng chỉ số $1$ (vật), $2$ (hệ trung gian như dòng nước, thang cuốn, xe buýt), $3$ (bờ hoặc mặt đất), em sẽ tự ghép nối được mọi bài toán xuôi dòng, ngược dòng hay qua sông.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một người đi bộ từ nhà ra công viên theo hai chặng thẳng liên tiếp: đi về hướng Đông $600\text{ m}$ hết $120\text{ s}$, sau đó rẽ vuông góc đi về hướng Bắc $800\text{ m}$ hết $80\text{ s}$. Tính quãng đường đi được, độ lớn độ dịch chuyển, tốc độ trung bình và độ lớn vận tốc trung bình của người đó.

:::step-walkthrough
::step{number="1" title="Tính quãng đường và độ dịch chuyển"}
Quãng đường là tổng độ dài hai chặng: $s = 600 + 800 = 1400\text{ m}$.
Hai chặng vuông góc tạo thành hai cạnh góc vuông của một tam giác vuông, nên độ lớn độ dịch chuyển là cạnh huyền:
$$d = \sqrt{600^2 + 800^2} = 1000\text{ m}.$$
::
::step{number="2" title="Tính tốc độ trung bình và vận tốc trung bình"}
Tổng thời gian di chuyển là $\Delta t = 120 + 80 = 200\text{ s}$.
- Tốc độ trung bình: $v_{\text{tb}} = \frac{s}{\Delta t} = \frac{1400}{200} = 7\text{ m/s}$.
- Độ lớn vận tốc trung bình: $|\vec{v}_{\text{tb}}| = \frac{d}{\Delta t} = \frac{1000}{200} = 5\text{ m/s}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một dòng sông rộng $120\text{ m}$ có nước chảy đều với tốc độ $v_{\text{nb}} = 3\text{ m/s}$ song song với bờ. Một chiếc thuyền hướng mũi vuông góc với bờ bên kia và chạy với tốc độ $v_{\text{tn}} = 4\text{ m/s}$ so với nước. Tính thời gian thuyền sang tới bờ bên kia, độ lệch về phía hạ lưu và tốc độ của thuyền so với bờ.

:::step-walkthrough
::step{number="1" title="Tách hai phương độc lập để tìm thời gian qua sông"}
Chiều chuyển động của nước song song với bờ nên không hề đẩy thuyền gần hay xa bờ bên kia. Toàn bộ nhiệm vụ vượt bề rộng $120\text{ m}$ của sông do vận tốc $v_{\text{tn}} = 4\text{ m/s}$ đảm nhiệm:
$$t = \frac{120}{4} = 30\text{ s}.$$
::
::step{number="2" title="Tính độ dạt hạ lưu và vận tốc tổng hợp so với bờ"}
Trong $30\text{ s}$ đó, dòng nước cuốn thuyền trôi xuôi dòng một đoạn:
$$x = v_{\text{nb}} \cdot t = 3 \cdot 30 = 90\text{ m}.$$
Vì $\vec{v}_{\text{tn}} \perp \vec{v}_{\text{nb}}$, tốc độ của thuyền so với bờ là:
$$v_{\text{tb}} = \sqrt{v_{\text{tn}}^2 + v_{\text{nb}}^2} = \sqrt{4^2 + 3^2} = 5\text{ m/s}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Muốn thuyền đi thẳng vuông góc sang bờ đối diện thì phải lái như thế nào?"}
Phải hướng mũi thuyền chếch ngược lên phía thượng lưu một góc $\alpha$ so với đường vuông góc bờ sao cho thành phần hướng lên thượng lưu triệt tiêu vừa khít dòng nước: $v_{\text{tn}}\sin\alpha = v_{\text{nb}} \Rightarrow \sin\alpha = \frac{3}{4} = 0{,}75$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một canô chạy thẳng đều từ bến $A$ xuôi dòng tới bến $B$ hết $2\text{ giờ}$, rồi quay đầu chạy ngược dòng từ $B$ về $A$ hết $3\text{ giờ}$. Biết vận tốc của canô đối với nước có độ lớn không đổi là $v_0 = 25\text{ km/h}$ và nước chảy đều với tốc độ $u$. Tính tốc độ dòng nước $u$ và khoảng cách giữa hai bến $AB$. Nếu tắt máy để một chiếc bè trôi tự do theo dòng nước từ $A$ đến $B$ thì hết bao lâu?

:::method-compare
::method-tab{title="Góc nhìn 1: Lập phương trình quãng đường xuôi và ngược"}
Khi xuôi dòng, tốc độ so với bờ là $v_0 + u$; khi ngược dòng là $v_0 - u$. Vì cùng đi đoạn $AB$:
$$AB = (25 + u)\cdot 2 = (25 - u)\cdot 3.$$
Giải ra $50 + 2u = 75 - 3u \Rightarrow 5u = 25 \Rightarrow u = 5\text{ km/h}$.
Suy ra $AB = (25 + 5)\cdot 2 = 60\text{ km}$.
Thời gian bè gỗ trôi tự do từ $A$ đến $B$ với tốc độ $u$:
$$t_{\text{bè}} = \frac{AB}{u} = \frac{60}{5} = 12\text{ giờ}.$$
::
::method-tab{title="Góc nhìn 2: Tỉ lệ nghịch thời gian và tốc độ"}
Trên cùng quãng đường $AB$, tốc độ tỉ lệ nghịch với thời gian:
$$\frac{v_{\text{xuôi}}}{v_{\text{ngược}}} = \frac{t_{\text{ngược}}}{t_{\text{xuôi}}} = \frac{3}{2}.$$
Ta có ngay $v_{\text{xuôi}} = 3k$ và $v_{\text{ngược}} = 2k$. Khi đó:
- $v_0 = \frac{v_{\text{xuôi}} + v_{\text{ngược}}}{2} = 2{,}5k = 25 \Rightarrow k = 10\text{ km/h}$.
- $u = \frac{v_{\text{xuôi}} - v_{\text{ngược}}}{2} = 0{,}5k = 5\text{ km/h}$.
Tương tự, tính ngay $\frac{1}{t_{\text{bè}}} = \frac{1}{2}\left(\frac{1}{t_{\text{xuôi}}} - \frac{1}{t_{\text{ngược}}}\right) = \frac{1}{2}\left(\frac{1}{2} - \frac{1}{3}\right) = \frac{1}{12} \Rightarrow t_{\text{bè}} = 12\text{ giờ}$ mà chẳng cần biết $v_0$ hay $AB$!
::
:::

::::

::::problem-type-tab{title="Dạng 2: Chuyển động thẳng biến đổi đều và bài toán hãm phanh" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Chuyển động thẳng biến đổi đều chỉ xoay quanh hai ý tưởng cực kì đơn giản:
1. Vận tốc thay đổi đều theo thời gian: mỗi giây trôi qua, vận tốc cộng thêm đúng một lượng $a$, nên $v = v_0 + at$.
2. Vì vận tốc tăng giảm đều theo đường thẳng, vận tốc trung bình trong cả khoảng thời gian $t$ chính bằng trung bình cộng $\frac{v_0 + v}{2}$, suy ra ngay $d = \frac{v_0 + v}{2} \cdot t = v_0 t + \frac{1}{2}at^2$. Khử biến $t$ giữa hai phương trình trên ta có thêm $v^2 - v_0^2 = 2ad$.

Khi gặp bài toán có đủ $5$ đại lượng $(v_0, v, a, t, d)$, em chỉ cần nhìn xem đề **không nhắc và không hỏi** đại lượng nào để chọn đúng công thức khuyết đại lượng đó (ví dụ không có thời gian $t$ thì dùng ngay $v^2 - v_0^2 = 2ad$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một ô tô đang chạy với tốc độ $18\text{ km/h}$ thì tăng tốc nhanh dần đều, sau $5\text{ s}$ đạt tốc độ $54\text{ km/h}$. Tính gia tốc của ô tô và quãng đường xe đi được trong $5\text{ s}$ đó.

:::step-walkthrough
::step{number="1" title="Đổi đơn vị vận tốc sang m/s và tính gia tốc"}
$v_0 = \frac{18}{3{,}6} = 5\text{ m/s}$; $v = \frac{54}{3{,}6} = 15\text{ m/s}$.
Gia tốc là độ biến thiên vận tốc trong mỗi giây:
$$a = \frac{v - v_0}{t} = \frac{15 - 5}{5} = 2\text{ m/s}^2.$$
::
::step{number="2" title="Tính quãng đường bằng vận tốc trung bình"}
Vì xe chạy thẳng một chiều:
$$s = \frac{v_0 + v}{2}\cdot t = \frac{5 + 15}{2} \cdot 5 = 50\text{ m}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một xe máy đang chạy thẳng với tốc độ $10\text{ m/s}$ thì người lái hãm phanh chuyển động chậm dần đều với độ lớn gia tốc $2\text{ m/s}^2$.
1. Tính quãng đường xe đi được trong khoảng thời gian $8\text{ s}$ kể từ lúc bắt đầu hãm phanh.
2. Tính quãng đường xe đi được trong $1\text{ s}$ cuối cùng trước khi dừng hẳn.

:::step-walkthrough
::step{number="1" title="Kiểm tra thời điểm xe dừng hẳn trước khi thay số"}
Chọn chiều dương theo chiều chuyển động ban đầu: $v_0 = 10\text{ m/s}$, $a = -2\text{ m/s}^2$.
Thời gian từ lúc hãm phanh tới khi dừng ($v = 0$) là:
$$t_{\text{dừng}} = \frac{0 - 10}{-2} = 5\text{ s}.$$
Vì $8\text{ s} > 5\text{ s}$, sau giây thứ $5$ xe đã đứng yên hẳn chứ không chạy lùi ngược lại! Nên quãng đường sau $8\text{ s}$ bằng đúng quãng đường đi trong $5\text{ s}$ đầu:
$$s = \frac{0 - v_0^2}{2a} = \frac{-100}{2(-2)} = 25\text{ m}.$$
::
::step{number="2" title="Tính quãng đường trong 1 giây cuối trước khi dừng"}
Thay vì lấy quãng đường $5\text{ s}$ trừ quãng đường $4\text{ s}$, hãy nhìn ngược lại: quá trình chậm dần đều dừng hẳn tại $t = 5\text{ s}$ giống hệt như nếu tua ngược thời gian, xe xuất phát từ đứng yên ($v = 0$) với gia tốc $+2\text{ m/s}^2$. Do đó $1\text{ s}$ cuối đi được:
$$s_{\text{1s cuối}} = \frac{1}{2}|a| \cdot (1)^2 = \frac{1}{2} \cdot 2 \cdot 1 = 1\text{ m}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Kiểm chứng lại $s_{\text{1s cuối}}$ bằng cách lấy $s(5\text{ s}) - s(4\text{ s})$"}
Trong $4\text{ s}$ đầu: $s_4 = 10 \cdot 4 - \frac{1}{2}\cdot 2 \cdot 4^2 = 40 - 16 = 24\text{ m}$. Vậy trong giây thứ $5$ (giây cuối), xe đi được $25 - 24 = 1\text{ m}$, khớp hoàn toàn.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một đoàn tàu bắt đầu rời ga chuyển động nhanh dần đều với gia tốc $a_1 = 2\text{ m/s}^2$, sau đó chạy thẳng đều trong một khoảng thời gian và cuối cùng hãm phanh chậm dần đều với độ lớn gia tốc $a_3 = 4\text{ m/s}^2$ cho tới khi dừng hẳn ở ga kế tiếp. Tổng thời gian hành trình là $T = 20\text{ s}$ và tổng quãng đường là $S = 300\text{ m}$. Tìm tốc độ cực đại $v_{\max}$ đạt được trong giai đoạn chạy đều.

:::method-compare
::method-tab{title="Góc nhìn 1: Lập hệ phương trình động học"}
Gọi $t_1, t_2, t_3$ là thời gian ba giai đoạn. Ta có:
$$t_1 = \frac{v_{\max}}{a_1} = \frac{v_{\max}}{2}, \qquad t_3 = \frac{v_{\max}}{a_3} = \frac{v_{\max}}{4}.$$
Suy ra thời gian chạy đều: $t_2 = 20 - \frac{3}{4}v_{\max}$ (điều kiện $t_2 \ge 0 \Rightarrow v_{\max} \le \frac{80}{3}\text{ m/s}$).
Tổng quãng đường:
$$S = \frac{v_{\max}^2}{2a_1} + v_{\max} t_2 + \frac{v_{\max}^2}{2a_3} = 300.$$
Thay $t_2$ vào thu được:
$$\frac{v_{\max}^2}{4} + v_{\max}\left(20 - \frac{3}{4}v_{\max}\right) + \frac{v_{\max}^2}{8} = 300 \Leftrightarrow \frac{3}{8}v_{\max}^2 - 20 v_{\max} + 300 = 0.$$
Giải ra $v_{\max} = 20\text{ m/s}$ (nhận, ứng với $t_2 = 5\text{ s}$) và $v_{\max} = \frac{100}{3}\text{ m/s} > \frac{80}{3}\text{ m/s}$ (loại).
::
::method-tab{title="Góc nhìn 2: Diện tích hình thang trên đồ thị $(v-t)$"}
Vẽ phác đồ thị $(v-t)$ của hành trình: nó tạo thành một hình thang có chiều cao là $v_{\max}$, đáy lớn là tổng thời gian $T = 20\text{ s}$ và đáy nhỏ là $t_2 = 20 - \frac{3}{4}v_{\max}$.
Diện tích hình thang bằng tổng quãng đường $S = 300\text{ m}$:
$$S = \frac{(T + t_2)\cdot v_{\max}}{2} = \frac{\left(40 - \frac{3}{4}v_{\max}\right)v_{\max}}{2} = 300.$$
Rút gọn ra ngay $3v_{\max}^2 - 160v_{\max} + 2400 = 0 \Rightarrow v_{\max} = 20\text{ m/s}$, đồng thời nhìn thẳng trên hình vẽ biết ngay hình thang không thể có đáy nhỏ âm nên $v_{\max} \le \frac{80}{3}\text{ m/s}$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Đọc và chuyển đổi đồ thị động học (d-t), (v-t), (a-t)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng học thuộc lòng kiểu "đường chéo lên là nhanh dần đều", vì câu đó đúng trên đồ thị $(v-t)$ nhưng lại sai bét trên đồ thị $(d-t)$! Hãy nắm đúng $2$ chìa khóa hình học duy nhất:
1. **Độ dốc (hệ số góc):** Độ dốc của đồ thị $(d-t)$ chính là vận tốc $v$ (đường thẳng nghiêng đều nghĩa là $v$ không đổi, tức chuyển động thẳng đều; nằm ngang nghĩa là đứng yên). Độ dốc của đồ thị $(v-t)$ chính là gia tốc $a$.
2. **Diện tích dưới đường cong:** Trên đồ thị $(v-t)$, diện tích phần hình phẳng kẹp giữa đường biểu diễn và trục thời gian $Ot$ cho ra độ dịch chuyển $d$ (phần nằm trên $Ot$ mang dấu dương, phần nằm dưới $Ot$ mang dấu âm). Khi tính quãng đường $s$, em lấy tổng trị tuyệt đối các diện tích đó.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trên đồ thị độ dịch chuyển theo thời gian $(d-t)$ của một người đi xe đạp, đồ thị gồm $3$ đoạn thẳng liên tiếp nối các điểm: $(0\text{ s}; 0\text{ m}) \to (10\text{ s}; 40\text{ m}) \to (15\text{ s}; 40\text{ m}) \to (25\text{ s}; 10\text{ m})$. Hãy mô tả chuyển động từng giai đoạn, tính vận tốc từng đoạn và tính tổng quãng đường, độ dịch chuyển sau $25\text{ s}$.

:::step-walkthrough
::step{number="1" title="Đọc tính chất chuyển động và vận tốc từ độ dốc $(d-t)$"}
- Từ $0$ đến $10\text{ s}$: chuyển động thẳng đều theo chiều dương với $v_1 = \frac{40 - 0}{10 - 0} = 4\text{ m/s}$.
- Từ $10$ đến $15\text{ s}$: đồ thị nằm ngang (độ dốc bằng $0$), người đứng yên nghỉ $5\text{ s}$.
- Từ $15$ đến $25\text{ s}$: đồ thị dốc xuống thẳng đều, người quay đầu đi ngược chiều dương với $v_3 = \frac{10 - 40}{25 - 15} = -3\text{ m/s}$.
::
::step{number="2" title="Tính độ dịch chuyển và quãng đường tổng cộng"}
- Độ dịch chuyển sau $25\text{ s}$: $d = d_{\text{cuối}} - d_{\text{đầu}} = 10 - 0 = 10\text{ m}$.
- Quãng đường đi được: đi tới $40\text{ m}$, đứng yên, rồi quay lại $30\text{ m}$, nên $s = 40 + 0 + 30 = 70\text{ m}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một chất điểm chuyển động thẳng có đồ thị vận tốc theo thời gian $(v-t)$ là một đoạn thẳng nối từ điểm $(0\text{ s}; +12\text{ m/s})$ đi qua trục hoành tại $(6\text{ s}; 0\text{ m/s})$ xuống tới $(9\text{ s}; -6\text{ m/s})$. Tính gia tốc, quãng đường và độ dịch chuyển của chất điểm trong $9\text{ s}$ đó.

:::step-walkthrough
::step{number="1" title="Tính gia tốc từ độ dốc đường thẳng $(v-t)$"}
Trong suốt $9\text{ s}$ đồ thị là một đường thẳng duy nhất nên gia tốc không đổi:
$$a = \frac{-6 - 12}{9 - 0} = -2\text{ m/s}^2.$$
Giai đoạn $0 \to 6\text{ s}$ vật đi chậm dần đều theo chiều dương và dừng tức thời tại $t = 6\text{ s}$; giai đoạn $6 \to 9\text{ s}$ vật đổi chiều đi nhanh dần đều theo chiều âm.
::
::step{number="2" title="Tính diện tích hai tam giác trên và dưới trục thời gian"}
- Từ $0$ đến $6\text{ s}$ (tam giác trên trục $Ot$): diện tích $S_1 = \frac{1}{2} \cdot 6 \cdot 12 = 36\text{ m}$ (vật đi tiến $+36\text{ m}$).
- Từ $6$ đến $9\text{ s}$ (tam giác dưới trục $Ot$): độ lớn diện tích $S_2 = \frac{1}{2} \cdot (9 - 6) \cdot 6 = 9\text{ m}$ (vật đi lùi $-9\text{ m}$).
Do đó:
- Quãng đường: $s = S_1 + S_2 = 36 + 9 = 45\text{ m}$.
- Độ dịch chuyển: $d = S_1 - S_2 = 36 - 9 = 27\text{ m}$.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai từ đồ thị).** Một thang máy bắt đầu đi lên từ trạng thái nghỉ ở tầng trệt. Đồ thị gia tốc theo thời gian $(a-t)$ của thang máy (chọn chiều dương hướng lên) gồm $3$ giai đoạn:
- $0 \to 2\text{ s}$: $a_1 = +2\text{ m/s}^2$.
- $2 \to 8\text{ s}$: $a_2 = 0$.
- $8 \to 10\text{ s}$: $a_3 = -2\text{ m/s}^2$.

Xét tính đúng sai của bốn nhận định sau:
- a) Tốc độ lớn nhất của thang máy trong hành trình là $4\text{ m/s}$.
- b) Trong khoảng $2\text{ s}$ đến $8\text{ s}$, thang máy đứng yên.
- c) Thang máy dừng lại ở giây thứ $10$ tại độ cao $32\text{ m}$.
- d) Nếu vẽ đồ thị $(d-t)$ thì đoạn từ $0$ đến $2\text{ s}$ là một nhánh parabol bề lõm hướng lên trên.

:::method-compare
::method-tab{title="Góc nhìn 1: Chuyển từ đồ thị (a-t) sang đồ thị (v-t)"}
Diện tích dưới đồ thị $(a-t)$ chính là độ biến thiên vận tốc $\Delta v$:
- Tại $t = 2\text{ s}$: $v_2 = 0 + 2 \cdot 2 = 4\text{ m/s}$.
- Từ $2 \to 8\text{ s}$: $a = 0$ nên vận tốc giữ nguyên $4\text{ m/s}$ (chuyển động thẳng đều, nên ý b **Sai** và ý a **Đúng**).
- Từ $8 \to 10\text{ s}$: $\Delta v = (-2) \cdot 2 = -4\text{ m/s}$, nên tại $t = 10\text{ s}$ thang máy dừng ($v_{10} = 0$).
Lúc này đồ thị $(v-t)$ là hình thang cân có đáy lớn $10\text{ s}$, đáy nhỏ $6\text{ s}$, chiều cao $4\text{ m/s}$:
$$d = \frac{(10 + 6)\cdot 4}{2} = 32\text{ m}.$$
Vậy ý c **Đúng**. Ở đoạn $0 \to 2\text{ s}$, $d = t^2$ nên đồ thị $(d-t)$ là nhánh parabol hướng lên (ý d **Đúng**).
::
::method-tab{title="Góc nhìn 2: Kiểm tra đối xứng từng đoạn"}
Vì $a_1 = +2\text{ m/s}^2$ trong $2\text{ s}$ và $a_3 = -2\text{ m/s}^2$ trong $2\text{ s}$ hoàn toàn đối xứng nhau, vận tốc tăng lên $4\text{ m/s}$ rồi giảm về đúng $0$.
Quãng đường giai đoạn đầu và cuối đều bằng $\frac{1}{2}\cdot 2 \cdot 2^2 = 4\text{ m}$; giai đoạn giữa đi đều $4 \cdot 6 = 24\text{ m}$. Tổng độ cao $4 + 24 + 4 = 32\text{ m}$, xác nhận ngay kết quả chỉ trong $15$ giây.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Sự rơi tự do và ném thẳng đứng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi bỏ qua sức cản không khí, mọi vật gần mặt đất đều chỉ chịu một tác dụng kéo xuống như nhau nên có chung một gia tốc rơi tự do $g$ hướng thẳng đứng xuống dưới. Dù em thả nhẹ từ trên cao xuống hay ném thẳng đứng từ dưới lên, trong suốt thời gian bay trên không trung vectơ gia tốc $\vec{g}$ không bao giờ đổi chiều hay bằng $0$ (ngay tại đỉnh cao nhất lúc vật dừng tích tắc để quay đầu, $v = 0$ nhưng gia tốc vẫn bằng $g$ hướng xuống!).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Thả một hòn sỏi không vận tốc đầu từ độ cao $45\text{ m}$ xuống mặt đất. Lấy $g = 10\text{ m/s}^2$, bỏ qua sức cản không khí. Tính thời gian rơi và tốc độ của hòn sỏi ngay trước khi chạm đất.

:::step-walkthrough
::step{number="1" title="Áp dụng công thức quãng đường rơi tự do"}
Từ $h = \frac{1}{2}gt^2$, suy ra:
$$t = \sqrt{\frac{2h}{g}} = \sqrt{\frac{2 \cdot 45}{10}} = 3\text{ s}.$$
::
::step{number="2" title="Tính tốc độ chạm đất"}
$$v = g \cdot t = 10 \cdot 3 = 30\text{ m/s}.$$
(Hoặc kiểm tra lại bằng $v = \sqrt{2gh} = \sqrt{2 \cdot 10 \cdot 45} = 30\text{ m/s}$.)
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một giọt nước rơi tự do từ mái nhà. Trong $2\text{ s}$ cuối cùng trước khi chạm đất, giọt nước rơi được quãng đường $60\text{ m}$. Lấy $g = 10\text{ m/s}^2$. Tìm tổng thời gian rơi và độ cao mái nhà.

:::step-walkthrough
::step{number="1" title="Biểu diễn quãng đường trong 2 giây cuối"}
Gọi $t$ ($\text{s}$, $t > 2$) là tổng thời gian rơi từ mái nhà xuống đất. Quãng đường đi trong $2\text{ s}$ cuối bằng tổng độ cao trừ đi quãng đường đã rơi trong $(t - 2)$ giây đầu:
$$\Delta h = \frac{1}{2}gt^2 - \frac{1}{2}g(t - 2)^2 = 60.$$
::
::step{number="2" title="Giải tìm tổng thời gian rơi và độ cao"}
Thay $g = 10\text{ m/s}^2$ vào:
$$5\left[t^2 - (t^2 - 4t + 4)\right] = 60 \Leftrightarrow 5(4t - 4) = 60 \Leftrightarrow 4t - 4 = 12 \Rightarrow t = 4\text{ s}.$$
Độ cao mái nhà là:
$$h = \frac{1}{2}gt^2 = 5 \cdot 4^2 = 80\text{ m}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tính nhẩm tốc độ trung bình trong 2 giây cuối"}
Trong $2\text{ s}$ rơi được $60\text{ m}$, suy ra vận tốc trung bình trong khoảng $2\text{ s}$ cuối là $\frac{60}{2} = 30\text{ m/s}$. Mà trong chuyển động biến đổi đều, vận tốc trung bình chính là vận tốc tức thời ở đúng giữa khoảng thời gian đó, tức tại thời điểm $t - 1$. Vậy $g(t - 1) = 30 \Rightarrow t - 1 = 3 \Rightarrow t = 4\text{ s}$!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cùng một lúc, từ độ cao $h = 45\text{ m}$ người ta thả rơi tự do vật $1$, và từ mặt đất ngay phía dưới người ta ném thẳng đứng lên trên vật $2$ với tốc độ ban đầu $v_0 = 30\text{ m/s}$. Lấy $g = 10\text{ m/s}^2$. Hỏi sau bao lâu hai vật gặp nhau, gặp ở độ cao nào và vận tốc của mỗi vật khi gặp là bao nhiêu?

:::method-compare
::method-tab{title="Góc nhìn 1: Phương trình tọa độ trong hệ quy chiếu mặt đất"}
Chọn trục $Oy$ thẳng đứng hướng lên, gốc $O$ tại mặt đất, gốc thời gian lúc xuất phát:
- Vật $1$: $y_1 = 45 - \frac{1}{2}gt^2 = 45 - 5t^2$.
- Vật $2$: $y_2 = 30t - \frac{1}{2}gt^2 = 30t - 5t^2$.
Hai vật gặp nhau khi $y_1 = y_2$:
$$45 - 5t^2 = 30t - 5t^2 \Rightarrow 30t = 45 \Rightarrow t = 1{,}5\text{ s}.$$
Thay vào tìm vị trí: $y = 45 - 5(1{,}5)^2 = 33{,}75\text{ m}$.
Vận tốc lúc gặp: $v_1 = -gt = -15\text{ m/s}$ (đang đi xuống $15\text{ m/s}$); $v_2 = 30 - gt = +15\text{ m/s}$ (vẫn đang đi lên $15\text{ m/s}$).
::
::method-tab{title="Góc nhìn 2: Chuyển hệ quy chiếu gắn với vật 1"}
Vì cả hai vật cùng chịu chung gia tốc rơi tự do $\vec{g}$ nên trong hệ quy chiếu gắn với vật $1$, gia tốc tương đối của vật $2$ so với vật $1$ bằng $\vec{g} - \vec{g} = \vec{0}$.
Tức là nhìn từ vật $1$, vật $2$ chạy thẳng đều tiến lại gần mình với tốc độ không đổi đúng bằng $v_0 = 30\text{ m/s}$.
Khoảng cách ban đầu là $45\text{ m}$, nên thời gian gặp nhau ra trong một phép chia:
$$t = \frac{h}{v_0} = \frac{45}{30} = 1{,}5\text{ s}.$$
(Chú ý: cách này dùng rất nhanh khi cả hai vật đều đang bay trong không trung, chưa vật nào chạm đất trước $1{,}5\text{ s}$.)
::
:::

::::

::::problem-type-tab{title="Dạng 5: Chuyển động ném ngang và ném xiên" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Một quả bóng bay theo đường parabol trông khá phức tạp, nhưng thiên nhiên cho ta một món quà cực lớn: **hai phương ngang và thẳng đứng hoàn toàn độc lập với nhau**.
- Theo phương ngang $Ox$: không có lực nào kéo hay đẩy (khi bỏ qua sức cản không khí), nên $a_x = 0$ và thành phần $v_x = v_0\cos\alpha$ giữ nguyên không đổi suốt từ lúc ném tới lúc chạm đất.
- Theo phương thẳng đứng $Oy$: chỉ có trọng lực kéo xuống, nên vật chuyển động biến đổi đều với gia tốc $g$ hệt như một bài rơi tự do hoặc ném thẳng đứng!

Hai chuyển động đơn giản đó chỉ móc nối với nhau qua đúng một cây cầu chung duy nhất là **thời gian $t$**.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Từ mép bàn cao $h = 1{,}25\text{ m}$ so với mặt sàn, một viên bi lăn ra và bay ngang với tốc độ $v_0 = 4\text{ m/s}$. Lấy $g = 10\text{ m/s}^2$. Tính thời gian bay trong không khí, tầm ném xa $L$ và tốc độ của bi ngay khi chạm sàn.

:::step-walkthrough
::step{number="1" title="Tìm thời gian bay từ phương thẳng đứng và tầm xa từ phương ngang"}
Theo phương đứng, viên bi bắt đầu với $v_{0y} = 0$, rơi xuống đoạn $h$:
$$t = \sqrt{\frac{2h}{g}} = \sqrt{\frac{2 \cdot 1{,}25}{10}} = \sqrt{0{,}25} = 0{,}5\text{ s}.$$
Trong thời gian $0{,}5\text{ s}$ đó, viên bi đi ngang được đoạn:
$$L = v_0 \cdot t = 4 \cdot 0{,}5 = 2{,}0\text{ m}.$$
::
::step{number="2" title="Tổng hợp hai thành phần vận tốc vuông góc khi chạm sàn"}
Tại lúc chạm sàn, thành phần ngang vẫn là $v_x = 4\text{ m/s}$, còn thành phần đứng đạt $v_y = gt = 10 \cdot 0{,}5 = 5\text{ m/s}$.
Tốc độ chạm sàn là:
$$v = \sqrt{v_x^2 + v_y^2} = \sqrt{4^2 + 5^2} = \sqrt{41} \approx 6{,}40\text{ m/s}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một quả bóng được đá lên từ mặt đất với tốc độ ban đầu $v_0 = 20\text{ m/s}$ theo phương xiên góc $\alpha = 30^\circ$ so với mặt đất ngang. Lấy $g = 10\text{ m/s}^2$, bỏ qua sức cản không khí. Tính độ cao cực đại $H$ bóng đạt được, tầm ném xa $L$ khi chạm đất và tốc độ của bóng tại đỉnh quỹ đạo.

:::step-walkthrough
::step{number="1" title="Tách vận tốc ban đầu lên hai trục"}
$$v_{0x} = v_0\cos 30^\circ = 20 \cdot \frac{\sqrt{3}}{2} = 10\sqrt{3}\text{ m/s}, \qquad v_{0y} = v_0\sin 30^\circ = 20 \cdot 0{,}5 = 10\text{ m/s}.$$
::
::step{number="2" title="Tính độ cao cực đại, tầm xa và tốc độ tại đỉnh"}
- Tại đỉnh quỹ đạo, thành phần đứng tạm bằng $0$ ($v_y = 0$), nhưng thành phần ngang vẫn còn nguyên nên tốc độ tại đỉnh là $v_{\text{đỉnh}} = v_{0x} = 10\sqrt{3}\text{ m/s}$ (không phải $0$!).
- Thời gian lên tới đỉnh: $t_1 = \frac{v_{0y}}{g} = \frac{10}{10} = 1\text{ s}$.
- Độ cao cực đại: $H = \frac{v_{0y}^2}{2g} = \frac{10^2}{20} = 5\text{ m}$.
- Quỹ đạo đối xứng trên mặt đất ngang nên tổng thời gian bay là $T = 2t_1 = 2\text{ s}$, suy ra tầm xa:
  $$L = v_{0x} \cdot T = 10\sqrt{3} \cdot 2 = 20\sqrt{3} \approx 34{,}6\text{ m}.$$
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Từ đỉnh $O$ của một con dốc phẳng nghiêng góc $\alpha = 30^\circ$ so với phương ngang, người ta ném một hòn đá theo phương ngang (hướng ra phía dốc xuống) với tốc độ ban đầu $v_0 = 15\text{ m/s}$. Lấy $g = 10\text{ m/s}^2$. Tìm khoảng cách từ điểm ném $O$ tới điểm hòn đá rơi trúng mặt dốc và thời gian bay của hòn đá.

:::method-compare
::method-tab{title="Góc nhìn 1: Dùng tọa độ (x, y) theo thời gian t"}
Chọn gốc $O$ tại đỉnh dốc, $Ox$ nằm ngang hướng ra phía dốc, $Oy$ thẳng đứng hướng xuống dưới. Tại thời điểm $t$ hòn đá chạm mặt dốc tại $(x; y)$:
$$x = v_0 t, \qquad y = \frac{1}{2}gt^2.$$
Vì điểm chạm nằm trên mặt dốc nghiêng góc $\alpha$ so với phương ngang, ta có $\tan\alpha = \frac{y}{x}$:
$$\tan 30^\circ = \frac{\frac{1}{2}gt^2}{v_0 t} = \frac{gt}{2v_0} \Rightarrow t = \frac{2v_0 \tan 30^\circ}{g} = \frac{2 \cdot 15 \cdot \frac{1}{\sqrt{3}}}{10} = \sqrt{3} \approx 1{,}73\text{ s}.$$
Khoảng cách dọc theo mặt dốc:
$$d = \frac{x}{\cos 30^\circ} = \frac{15\sqrt{3}}{\sqrt{3}/2} = 30\text{ m}.$$
::
::method-tab{title="Góc nhìn 2: Khử thời gian bằng phương trình quỹ đạo"}
Từ $x = v_0 t$ và $y = \frac{1}{2}gt^2$, phương trình quỹ đạo parabol của hòn đá là $y = \frac{g}{2v_0^2}x^2$.
Phương trình đường thẳng mặt dốc là $y = x\tan 30^\circ$.
Giao điểm khác $O$ thỏa mãn:
$$\frac{g}{2v_0^2}x^2 = x\tan 30^\circ \Rightarrow x = \frac{2v_0^2 \tan 30^\circ}{g} = \frac{2 \cdot 225 \cdot \frac{1}{\sqrt{3}}}{10} = 15\sqrt{3}\text{ m}.$$
Từ $x = 15\sqrt{3}\text{ m}$, tính ngay $d = \frac{x}{\cos 30^\circ} = 30\text{ m}$ và $t = \frac{x}{v_0} = \sqrt{3}\text{ s}$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương Động học không khó về công thức, nhưng rất dễ mất điểm do vội vàng đọc sai đồ thị hoặc thay thẳng thời gian vào phương trình mà quên kiểm tra vật đã dừng chưa.

::trap-alert{title="Vướng 1: Thay thời gian $t$ vượt quá thời điểm dừng hẳn"}
Xe chạy $10\text{ m/s}$, hãm phanh $a = -2\text{ m/s}^2$, đề hỏi quãng đường đi sau $8\text{ s}$. Nếu thay thẳng $t = 8$ vào $d = 10t - t^2$ sẽ ra $16\text{ m}$ vì công thức tưởng xe chạy tới $t = 5\text{ s}$ ($25\text{ m}$) rồi tự động chạy lùi mất $9\text{ m}$! **Cách tự gỡ:** Cứ thấy từ "hãm phanh", "chậm dần đều cho tới khi dừng", bước đầu tiên luôn tính nhẩm $t_{\text{dừng}} = \frac{v_0}{|a|}$ để xem thời gian đề hỏi có vượt quá $t_{\text{dừng}}$ không.
::

::trap-alert{title="Vướng 2: Mặc định $a < 0$ là chậm dần đều"}
Dấu âm của gia tốc $a$ chỉ cho biết vectơ gia tốc hướng ngược chiều dương đã chọn, chứ không nói xe đang nhanh lên hay chậm đi. Nếu một vật đang đi theo chiều âm ($v < 0$) và chạy ngày càng nhanh hơn theo chiều âm, thì $a < 0$ vẫn là **nhanh dần đều**. **Cách tự gỡ:** Kiểm tra tích $a \cdot v$: cùng dấu ($a \cdot v > 0$) là nhanh dần đều, trái dấu ($a \cdot v < 0$) là chậm dần đều.
::

::trap-alert{title="Vướng 3: Nhầm tốc độ trung bình với trung bình cộng hai tốc độ"}
Nếu vật đi nửa quãng đường đầu với $v_1 = 40\text{ km/h}$ và nửa quãng đường sau với $v_2 = 60\text{ km/h}$, tốc độ trung bình là $\frac{2v_1 v_2}{v_1 + v_2} = 48\text{ km/h}$, không phải $50\text{ km/h}$ (vì nửa đầu đi chậm nên tốn nhiều thời gian hơn nửa sau!). Công thức trung bình cộng $\frac{v_1 + v_2}{2}$ chỉ đúng khi bằng nhau về **thời gian** hoặc trong chuyển động thẳng biến đổi đều một chiều. **Cách tự gỡ:** Luôn viết quay về định nghĩa $v_{\text{tb}} = \frac{s_1 + s_2}{t_1 + t_2}$ mất đúng $5$ giây, không bao giờ sai.
::

::trap-alert{title="Vướng 4: Nhầm đọc đồ thị $(d-t)$ sang kiểu của đồ thị $(v-t)$ và thiếu $v_x$ khi ném ngang"}
Trên đồ thị $(d-t)$, đường thẳng nghiêng lên là chuyển động thẳng đều (không phải nhanh dần đều!), còn đường nằm ngang là đứng yên (không phải chuyển động đều!). Ngoài ra, khi vật ném ngang chạm đất, vận tốc chạm đất là tổng hợp hai thành phần vuông góc $v = \sqrt{v_0^2 + (gt)^2}$ chứ không chỉ có $gt$. **Cách tự gỡ:** Đọc tên trục tung đầu tiên trước khi nhìn hình dạng đường đồ thị.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này dành cho đội ngũ biên tập và kỹ sư Ahademy khi dựng đồ thị tương tác, sinh ngân hàng câu hỏi và kiểm soát chuẩn GDPT 2018 cho Chương 2 Vật lí 10:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (bảng GFM so sánh $4$ công thức biến đổi đều theo biến khuyết và $2$ trục chuyển động ném, `::trap-alert`, `::spoiler`, `:::step-walkthrough`, `:::method-compare`), `StemMarkdownRenderer` (vectơ `\vec{v}_{13}`, `\overrightarrow{AB}`, căn thức, phân số), `math-2d` (parabol quỹ đạo ném ngang tĩnh và cộng vectơ 2D), `ParameterSandboxManipulative` (quan hệ tuyến tính $d = v \cdot t$).
- **Khối mới cần xây dựng (`physics-motion-graph` P0 và nâng cấp `ParameterSandboxManipulative` P1):**
  - `physics-motion-graph` hỗ trợ đồ thị từng đoạn (piecewise), tô màu diện tích dưới đường $(v-t)$ phân biệt dấu âm dương và đồng bộ con trỏ thời gian dọc giữa nhiều đồ thị xếp chồng $(d-t)$, $(v-t)$, $(a-t)$.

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

- **Ví dụ cấu trúc `::method-compare` cũ cần quy chuẩn theo Comark mới (`:::method-compare` + `::method-tab`):**

````markdown
:::method-compare
::method-tab{title="Đại số chuẩn"}
Lập 3 phương trình $t_1, t_2, t_3$ và giải phương trình bậc hai theo $v_{\max}$.
::
::method-tab{title="Đồ thị v-t"}
Tính trực tiếp diện tích hình thang $S = \frac{(T + t_2)v_{\max}}{2}$ và chặn $t_2 \ge 0$.
::
:::
````

- **Nâng cấp `ParameterSandboxManipulative` (P1):** Hỗ trợ đa tham số phi tuyến cho độ cao $h$, vận tốc đầu $v_0$ và góc ném $\alpha$ để cập nhật quỹ đạo parabol, tầm xa $L$ và vectơ vận tốc tiếp tuyến theo thời gian thực.

### Trình tự bài giảng gợi ý và liên kết đề thi

1. **Cách bày nội dung tối ưu:** Đặt cặp Quãng đường bên cạnh Độ dịch chuyển trong cùng ví dụ quay đầu; xếp thẳng cột $3$ đồ thị $(d-t) \leftrightarrow (v-t) \leftrightarrow (a-t)$ theo cùng trục $t$; lập bảng $5$ biến $(v_0, v, a, t, d)$ gạch đại lượng khuyết để chọn công thức; phân rã $2$ cột $Ox, Oy$ trong chuyển động ném; lồng số liệu thực tế Việt Nam (cao tốc $120\text{ km/h}$, khoảng cách an toàn $100\text{ m}$, thời gian phản xạ $0{,}7\text{ s}$).

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 | Nền tảng đồ thị và phân rã hai trục cho chuyển động hạt mang điện trong điện trường đều và câu hỏi liên lớp | NB đến VD | Động lực học 10, Điện trường 11 |
| ĐGNL HSA, V-ACT, TSA | Tần suất rất cao (2 đến 3 câu): đọc đồ thị vận tốc thực tế (thang máy, tàu điện, phanh ô tô) và vận tốc tương đối | TH đến VDC | Cụm bài đọc Khoa học tự nhiên |

- **Ma trận bài tập tương tự:** Nhóm A (NB, 4 câu: $s$ vs $d$, nhận dạng đồ thị, hướng $\vec{g}$); Nhóm B (TH, 5 câu: cộng vận tốc, hãm phanh, ném ngang cơ bản, diện tích $(v-t)$ một chiều); Nhóm C (VD, 3 câu gồm Phần II Đúng/Sai: đồ thị $(v-t)$ cắt $Ot$ và bài toán hai xe đuổi kịp); Nhóm D (VDC, 2 câu Phần III Trả lời ngắn: chuyển động $3$ giai đoạn, ném xiên qua vật cản, rơi tự do kết hợp thời gian âm thanh vọng lên từ đáy giếng).

### Điểm mù kỹ thuật cần lưu ý

1. **Lệch nhịp với Toán 10 đầu học kì I:** Vật lí 10 dùng tổng hợp vectơ và $\sin, \cos$ ngay tháng 9 trong khi Toán 10 có thể chưa học tới chương Vectơ và Hệ thức lượng. Cần gắn thẻ nhắc nhanh `::formula-bridge` trước bài cộng vận tốc.
2. **Sức cản không khí trong thí nghiệm thực tế (Phần II Đúng/Sai):** Cần mục đối sánh giữa quỹ đạo parabol chân không và quỹ đạo thực có lực cản không khí (tầm xa ngắn hơn, nhánh xuống dốc hơn nhánh lên).
3. **Kí hiệu khác nhau giữa tài liệu mới và đề cũ:** KNTT/CTST dùng $d$ cho độ dịch chuyển đại số trong khi đề cũ dùng $s, x, \Delta x$. Cần chú thích rõ quy ước ở đầu chương.
4. **Đọc đồ thị lưới nhỏ trên màn hình 375px:** `physics-motion-graph` cần hỗ trợ chạm phóng to và hiển thị nhãn tọa độ tại các điểm gãy khúc.
5. **Chế độ cổng quang điện trên đồng hồ đo thời gian hiện số:** Học sinh tự học hay bỏ qua ý nghĩa của các chế độ `MODE A`, `MODE B`, `MODE A+B`, `MODE A<->B` rất hay xuất hiện trong đề thi học kì và Phần II Đúng/Sai.
