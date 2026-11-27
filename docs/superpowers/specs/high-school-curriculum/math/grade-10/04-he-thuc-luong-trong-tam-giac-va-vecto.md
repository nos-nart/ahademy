---
topicId: "math-10-ch04-he-thuc-luong-trong-tam-giac-va-vecto"
subject: "math"
grade: 10
chapterNumber: 4
title: "Hệ thức lượng trong tam giác và vectơ"
gdpt2018Textbooks:
  kntt: "Toán 10, Tập 1, Chương III: Hệ thức lượng trong tam giác (Bài 5, Bài 6) và Chương IV: Vectơ (Bài 7, Bài 8, Bài 9, Bài 10, Bài 11)"
  ctst: "Toán 10, Tập 1, Chương IV: Hệ thức lượng trong tam giác (Bài 1, Bài 2, Bài 3) và Chương V: Vectơ (Bài 1, Bài 2, Bài 3, Bài 4)"
  cd: "Toán 10, Tập 1, Chương IV: Hệ thức lượng trong tam giác. Vectơ (Bài 1, Bài 2, Bài 3, Bài 4, Bài 5, Bài 6)"
examWeight:
  thptNational: "1 câu ứng dụng thực tế giải tam giác đo đạc/hàng hải hoặc tổng hợp lực vectơ (Phần I/II/III), đồng thời là nền tảng bắt buộc cho Hình học không gian lớp 11 và Tọa độ vectơ Oxyz lớp 12"
  dgnl: "1 đến 2 câu giải tam giác thực tế, tính khoảng cách không tới được và tích vô hướng trong HSA, V-ACT, TSA"
  schoolTests: "40% đến 50% đề kiểm tra cuối kỳ 1 lớp 10"
estimatedStudyHours:
  core: 18
  mastery: 28
prerequisites:
  - "Tỉ số lượng giác của góc nhọn và hệ thức lượng trong tam giác vuông (Toán 9)"
  - "Tính chất trung điểm, trọng tâm tam giác, hình bình hành ở THCS"
unlocks:
  - "math-10-ch07-phuong-phap-toa-do-trong-mat-phang-oxy"
  - "math-11-ham-so-luong-giac"
  - "math-11-quan-he-vuong-goc-trong-khong-gian"
  - "math-12-vecto-va-he-toa-do-oxyz"
  - "physics-10-tong-hop-va-phan-tich-luc"
---

# Chương 4: Hệ thức lượng trong tam giác và vectơ

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Ở lớp 9, em đã làm quen với $\sin, \cos$ và định lí Py-ta-go nhưng mọi thứ đều bị khóa chặt trong **tam giác vuông**. Sang lớp 10, Chương 4 mở khóa cho em giải **mọi tam giác bất kỳ** (kể cả góc tù từ $90^\circ$ đến $180^\circ$) và giới thiệu một công cụ cực mạnh tên là **vectơ**. Đừng lo lắng nếu thấy danh sách công thức hơi dài: thực chất cả chương chỉ đứng trên hai ý tưởng trực quan rất dễ nhớ.

- **Định lí côsin chính là Py-ta-go được "nới lỏng" cho góc bất kỳ.** Khi góc $A = 90^\circ$, $\cos 90^\circ = 0$ nên $a^2 = b^2 + c^2$. Khi góc $A$ nhọn hoặc tù, cạnh đối diện $a$ co lại hoặc giãn ra một chút, và số hạng $-2bc\cos A$ chính là phần bù trừ cho độ mở của góc $A$.
- **Vectơ là một mũi tên mang cả độ dài lẫn hướng đi.** Nếu em đi bộ $3\text{ km}$ về hướng Đông rồi đi tiếp $4\text{ km}$ về hướng Bắc, tổng quãng đường bước đi là $7\text{ km}$, nhưng vị trí thực tế chỉ dịch chuyển đúng $5\text{ km}$ theo hướng Đông Bắc. Mũi tên nối thẳng từ điểm xuất phát tới đích cuối cùng chính là tổng hai vectơ ($\overrightarrow{AB} + \overrightarrow{BC} = \overrightarrow{AC}$). Còn tích vô hướng $\vec{u}\cdot\vec{v} = |\vec{u}||\vec{v}|\cos(\vec{u}, \vec{v})$ giống như việc em kéo vali trên sàn: chỉ phần lực kéo nằm dọc theo hướng di chuyển (nhân thêm $\cos\alpha$) mới thực sự sinh công kéo vali đi tới.

Đi hết bốn dạng bài bên dưới, em sẽ biết cách chọn ngay đúng định lí để đo chiều cao ngọn núi hay khoảng cách hai con tàu, cộng trừ vectơ không cần nhìn rối mắt, và biến những bài cực trị hình học hóc búa thành phép biến đổi gọn gàng.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều dạy cùng mạch kiến thức trong Học kỳ 1, chỉ khác ở cách tách chương và vị trí phần tọa độ vectơ:

- **Kết nối tri thức (KNTT):** Tách thành Chương III (Hệ thức lượng) và Chương IV (Vectơ). Đặc biệt, KNTT dạy **Vectơ trong mặt phẳng tọa độ** ngay tại Bài 10 Chương IV (HK1), trước cả bài Tích vô hướng (Bài 11).
- **Chân trời sáng tạo (CTST):** Tách Chương IV (Hệ thức lượng) và Chương V (Vectơ), tập trung hình học thuần túy trong HK1; phần tọa độ vectơ chuyển sang HK2 (Tập 2, Chương IX).
- **Cánh diều (CD):** Gộp chung vào một chương lớn Chương IV (6 bài) trong HK1; phần tọa độ vectơ cũng đặt ở HK2 (Tập 2, Chương VII).
- **Lưu ý chung:** Công thức đường trung tuyến $m_a^2 = \frac{2(b^2 + c^2) - a^2}{4}$ không đóng khung định lí chính thức như chương trình cũ mà đưa vào bài tập vận dụng chứng minh.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi tab giải thích gốc tư duy tự nhiên trước, sau đó đi qua ba ví dụ từ khởi động đến mức độ vận dụng cao. Em hãy thử nhẩm trước khi mở lời giải chi tiết.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Giá trị lượng giác góc từ 0 đến 180 độ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi mở rộng góc $\alpha$ từ $0^\circ$ đến $180^\circ$ trên nửa đường tròn đơn vị, tung độ điểm $M$ chính là $\sin\alpha$ (luôn nằm phía trên trục hoành nên **$\sin\alpha \ge 0$** với mọi $\alpha \in [0^\circ; 180^\circ]$), còn hoành độ điểm $M$ chính là $\cos\alpha$. Khi $\alpha$ là góc tù ($90^\circ < \alpha < 180^\circ$), điểm $M$ bước sang bên trái trục tung nên **$\cos\alpha < 0$** (kéo theo $\tan\alpha < 0$ và $\cot\alpha < 0$).

Hai góc bù nhau ($\alpha$ và $180^\circ - \alpha$) đứng đối xứng nhau qua trục tung nên cùng tung độ ($\sin(180^\circ - \alpha) = \sin\alpha$) và trái dấu hoành độ ($\cos(180^\circ - \alpha) = -\cos\alpha$). Còn hai góc phụ nhau ($\alpha$ và $90^\circ - \alpha$) đổi vai trò hoành độ và tung độ cho nhau ($\sin(90^\circ - \alpha) = \cos\alpha$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho góc $\alpha$ thỏa mãn $90^\circ < \alpha < 180^\circ$ và $\sin\alpha = \frac{3}{5}$. Hãy tính $\cos\alpha$ và $\tan\alpha$.

:::step-walkthrough
::step{number="1" title="Dùng đồng nhất thức lượng giác cơ bản và chốt dấu của cos"}
Ta có $\sin^2\alpha + \cos^2\alpha = 1 \Rightarrow \cos^2\alpha = 1 - \left(\frac{3}{5}\right)^2 = \frac{16}{25} \Rightarrow \cos\alpha = \pm\frac{4}{5}$.
Vì $\alpha$ là góc tù ($90^\circ < \alpha < 180^\circ$), hoành độ trên nửa đường tròn đơn vị mang dấu âm, nên $\cos\alpha = -\frac{4}{5}$.
::
::step{number="2" title="Tính tan theo định nghĩa"}
$$\tan\alpha = \frac{\sin\alpha}{\cos\alpha} = \frac{3/5}{-4/5} = -\frac{3}{4}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho $\tan\alpha = -2$ ($0^\circ < \alpha < 180^\circ$). Tính giá trị biểu thức $P = \frac{3\sin\alpha - 2\cos\alpha}{\sin\alpha + 4\cos\alpha}$.

:::step-walkthrough
::step{number="1" title="Nhận thấy tử và mẫu đều đồng bậc nhất theo sin và cos"}
Không cần giải ra $\sin\alpha, \cos\alpha$ có căn thức cồng kềnh. Vì $\tan\alpha = -2$ tồn tại nên $\cos\alpha \neq 0$. Chia cả tử và mẫu của $P$ cho $\cos\alpha$:
$$P = \frac{3\frac{\sin\alpha}{\cos\alpha} - 2}{\frac{\sin\alpha}{\cos\alpha} + 4} = \frac{3\tan\alpha - 2}{\tan\alpha + 4}.$$
::
::step{number="2" title="Thay trực tiếp giá trị tan"}
$$P = \frac{3(-2) - 2}{-2 + 4} = \frac{-8}{2} = -4.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu biểu thức là bậc hai theo sin và cos thì chia cho gì?"}
Nếu gặp $Q = \frac{\sin^2\alpha + 2\sin\alpha\cos\alpha}{3\cos^2\alpha - \sin^2\alpha}$, chia cả tử và mẫu cho $\cos^2\alpha$ để toàn bộ biểu thức chỉ còn $\tan\alpha$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Tính giá trị hai tổng sau:
$$A = \sin^2 10^\circ + \sin^2 20^\circ + \dots + \sin^2 80^\circ, \qquad B = \cos 20^\circ + \cos 40^\circ + \dots + \cos 160^\circ.$$

:::method-compare
::method-tab{title="Góc nhìn 1: Ghép cặp góc phụ nhau ở tổng A"}
Tổng $A$ có $8$ số hạng ứng với $10^\circ, 20^\circ, \dots, 80^\circ$.
Ghép từng cặp đầu với cuối có tổng góc bằng $90^\circ$ (phụ nhau):
- $\sin^2 10^\circ + \sin^2 80^\circ = \sin^2 10^\circ + \cos^2 10^\circ = 1$.
- $\sin^2 20^\circ + \sin^2 70^\circ = 1$, $\sin^2 30^\circ + \sin^2 60^\circ = 1$, $\sin^2 40^\circ + \sin^2 50^\circ = 1$.
Có đúng $4$ cặp trọn vẹn, nên $A = 4 \cdot 1 = 4$.
::
::method-tab{title="Góc nhìn 2: Ghép cặp góc bù nhau ở tổng B"}
Tổng $B$ có $8$ số hạng ứng với $20^\circ, 40^\circ, \dots, 160^\circ$.
Ghép từng cặp đầu với cuối có tổng góc bằng $180^\circ$ (bù nhau), nhớ $\cos(180^\circ - \alpha) = -\cos\alpha$:
- $\cos 20^\circ + \cos 160^\circ = \cos 20^\circ - \cos 20^\circ = 0$.
- Tương tự cho $(40^\circ; 140^\circ)$, $(60^\circ; 120^\circ)$, $(80^\circ; 100^\circ)$.
Cả $4$ cặp đều triệt tiêu nhau về $0$, nên $B = 0$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Hệ thức lượng trong tam giác và đo đạc thực tế" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng cố đoán mò xem bài toán dùng định lí sin hay định lí côsin; hãy nhìn vào "món quà" đề bài cho sẵn:
- **Định lí côsin** ($a^2 = b^2 + c^2 - 2bc\cos A$) nối **3 cạnh và 1 góc**: nên nếu biết $3$ cạnh (tìm góc) hoặc biết $2$ cạnh cùng góc xen giữa (tìm cạnh thứ ba), định lí côsin giải quyết một nhát là xong.
- **Định lí sin** ($\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C} = 2R$) tạo cặp giữa **mỗi cạnh và góc đối diện nó**: nên khi biết một cạnh và hai góc (tức tự suy ra góc thứ ba bằng $180^\circ - \widehat{B} - \widehat{C}$), em có ngay một tỉ số hoàn chỉnh để kéo ra mọi cạnh còn lại và bán kính ngoại tiếp $R$.

Với bài toán trắc địa thực tế (đo chiều cao tháp, khoảng cách hai tàu biển), chỉ cần tách riêng hai tam giác: tam giác nằm ngang hoặc xiên chứa đoạn thẳng đã biết độ dài (dùng định lí sin hoặc côsin tìm cạnh nối), rồi thả sang tam giác vuông để lấy chiều cao.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho tam giác $ABC$ có $AB = 5$, $AC = 8$ và $\widehat{A} = 60^\circ$. Tính độ dài cạnh $BC$, diện tích $S$ và bán kính đường tròn ngoại tiếp $R$ của tam giác $ABC$.

:::step-walkthrough
::step{number="1" title="Áp dụng định lí côsin tính cạnh đối diện BC"}
$$BC^2 = AB^2 + AC^2 - 2\cdot AB\cdot AC\cdot \cos 60^\circ = 25 + 64 - 2\cdot 5\cdot 8\cdot \frac{1}{2} = 49 \Rightarrow BC = 7.$$
::
::step{number="2" title="Tính diện tích S và bán kính ngoại tiếp R"}
$$S = \frac{1}{2}\cdot AB\cdot AC\cdot \sin 60^\circ = \frac{1}{2}\cdot 5\cdot 8\cdot \frac{\sqrt{3}}{2} = 10\sqrt{3}.$$
Áp dụng định lí sin: $2R = \frac{BC}{\sin A} = \frac{7}{\sqrt{3}/2} = \frac{14}{\sqrt{3}} \Rightarrow R = \frac{7\sqrt{3}}{3}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Để đo chiều cao $CD$ của một tháp truyền hình mà không tới được chân tháp $C$, người ta chọn hai điểm $A, B$ thẳng hàng với $C$ trên mặt đất phẳng (từ $A$ đến $B$ tiến gần chân tháp, $AB = 40\text{ m}$). Tại $A$ đo được góc nâng nhìn lên đỉnh $D$ là $\widehat{DAC} = 32^\circ$, tại $B$ đo được góc nâng là $\widehat{DBC} = 48^\circ$. Tính chiều cao $CD$ của tháp (làm tròn đến hàng phần chục mét).

:::step-walkthrough
::step{number="1" title="Giải tam giác xiên ABD để lấy cạnh nối BD"}
Trong tam giác $ABD$, có cạnh đáy $AB = 40\text{ m}$ và góc ở $A$ là $\widehat{DAB} = 32^\circ$.
Vì góc $\widehat{DBC} = 48^\circ$ là góc ngoài tại $B$ của tam giác $ABD$, nên góc đối diện với cạnh $AB$ là:
$$\widehat{ADB} = 48^\circ - 32^\circ = 16^\circ.$$
Áp dụng định lí sin trong tam giác $ABD$:
$$\frac{BD}{\sin 32^\circ} = \frac{AB}{\sin 16^\circ} \Rightarrow BD = \frac{40 \sin 32^\circ}{\sin 16^\circ}.$$
::
::step{number="2" title="Chuyển sang tam giác vuông BCD tính chiều cao và lưu bộ nhớ Casio"}
Trong tam giác vuông $BCD$: $CD = BD \cdot \sin 48^\circ = \frac{40 \sin 32^\circ \sin 48^\circ}{\sin 16^\circ}$.
Để tránh sai số làm tròn trung gian, bấm một mạch trên Casio ở chế độ `D` (Degree): `40 * sin(32) * sin(48) ÷ sin(16) =` thu được $CD \approx 57{,}14\dots \approx 57{,}1\text{ m}$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao dùng một biểu thức gộp không làm tròn bước BD?"}
Nếu làm tròn sớm $BD \approx 76{,}9$, khi nhân tiếp với $\sin 48^\circ$ sẽ ra $57{,}147$; ở các bài phức tạp hơn việc làm tròn sớm rất dễ làm lệch chữ số cuối ở Phần III Trả lời ngắn. Luôn giữ kết quả trong `STO A` hoặc gộp biểu thức tính một lần.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Hai con tàu xuất phát cùng lúc từ cảng $O$. Tàu thứ nhất chạy theo hướng $N30^\circ E$ (lệch $30^\circ$ về phía Đông so với hướng Bắc) với vận tốc $20\text{ hải lí/giờ}$. Tàu thứ hai chạy theo hướng $S45^\circ E$ (lệch $45^\circ$ về phía Đông so với hướng Nam) với vận tốc $25\text{ hải lí/giờ}$. Hỏi sau $2$ giờ, hai con tàu cách nhau bao nhiêu hải lí (làm tròn đến hàng phần trăm)?

:::method-compare
::method-tab{title="Góc nhìn 1: Xác định góc xen giữa hai hướng trên la bàn"}
Sau $2$ giờ:
- Quãng đường tàu 1 đi được là $OA = 20 \cdot 2 = 40$ hải lí.
- Quãng đường tàu 2 đi được là $OB = 25 \cdot 2 = 50$ hải lí.
Trên trục Bắc - Nam thẳng đứng ($180^\circ$), hướng $N30^\circ E$ hợp với tia Bắc một góc $30^\circ$ về phía Đông, còn hướng $S45^\circ E$ hợp với tia Nam một góc $45^\circ$ cũng về phía Đông.
Do đó góc xen giữa hai hướng đi là:
$$\widehat{AOB} = 180^\circ - 30^\circ - 45^\circ = 105^\circ.$$
::
::method-tab{title="Góc nhìn 2: Áp dụng định lí côsin cho tam giác OAB"}
Áp dụng định lí côsin trong tam giác $OAB$:
$$AB^2 = OA^2 + OB^2 - 2\cdot OA\cdot OB\cdot \cos 105^\circ = 40^2 + 50^2 - 2\cdot 40\cdot 50\cdot \cos 105^\circ.$$
Chú ý $\cos 105^\circ < 0$ nên số hạng $-2\cdot 40\cdot 50\cdot \cos 105^\circ$ mang dấu cộng (góc tù làm hai tàu tách xa nhau hơn):
$$AB = \sqrt{4100 - 4000\cos 105^\circ} \approx \sqrt{4100 + 1035{,}276} \approx 71{,}66\text{ hải lí}.$$
::
:::

::::

::::problem-type-tab{title="Dạng 3: Phép toán vectơ thuần hình học và hợp lực" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng coi phép cộng vectơ là mẹo ghép chữ cái. Mọi quy tắc đều xuất phát từ ý nghĩa **nối tiếp đường đi**:
- **Quy tắc ba điểm** $\overrightarrow{AB} + \overrightarrow{BC} = \overrightarrow{AC}$: đi từ $A$ đến $B$ rồi đi tiếp từ $B$ đến $C$ thì tổng độ dịch chuyển chính là đi thẳng từ $A$ đến $C$. Đọc ngược lại, em có quyền **chèn bất kỳ điểm $M$ nào vào giữa**: $\overrightarrow{AC} = \overrightarrow{AM} + \overrightarrow{MC}$.
- **Quy tắc hiệu** $\overrightarrow{OB} - \overrightarrow{OA} = \overrightarrow{AB}$: muốn biết đi từ $A$ đến $B$ thế nào, lấy tọa độ/mũi tên đích $B$ trừ mũi tên xuất phát $A$ chung gốc $O$.
- **Quy tắc trung điểm và trọng tâm:** Nếu $I$ là trung điểm $AB$ thì hai mũi tên đi ra hai đầu cân bằng nhau ($\overrightarrow{IA} + \overrightarrow{IB} = \vec{0}$), nên từ một điểm $M$ bất kỳ luôn có $\overrightarrow{MA} + \overrightarrow{MB} = 2\overrightarrow{MI}$. Tương tự, với trọng tâm $G$ của $\triangle ABC$ thì $\overrightarrow{GA} + \overrightarrow{GB} + \overrightarrow{GC} = \vec{0}$ và $\overrightarrow{MA} + \overrightarrow{MB} + \overrightarrow{MC} = 3\overrightarrow{MG}$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho hình vuông $ABCD$ cạnh $a$. Hãy tính độ dài của hai vectơ sau: $\vec{u} = \overrightarrow{AB} + \overrightarrow{AD}$ và $\vec{v} = \overrightarrow{AB} - \overrightarrow{AD}$.

:::step-walkthrough
::step{number="1" title="Thu gọn tổng thành một vectơ duy nhất"}
Theo quy tắc hình bình hành (hình vuông $ABCD$), $\overrightarrow{AB} + \overrightarrow{AD} = \overrightarrow{AC}$.
Do $AC$ là đường chéo hình vuông cạnh $a$, nên $|\vec{u}| = AC = a\sqrt{2}$.
::
::step{number="2" title="Thu gọn hiệu theo quy tắc trừ chung gốc"}
Theo quy tắc hiệu: $\overrightarrow{AB} - \overrightarrow{AD} = \overrightarrow{DB}$.
Độ dài đường chéo $DB$ cũng bằng $a\sqrt{2}$, nên $|\vec{v}| = DB = a\sqrt{2}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho tam giác $ABC$. Gọi $M$ là trung điểm $BC$, điểm $N$ trên cạnh $AC$ sao cho $NC = 2NA$, và $K$ là điểm thỏa mãn $\overrightarrow{AK} = \frac{1}{4}\overrightarrow{AB}$. Hãy biểu thị $\overrightarrow{MN}$ và $\overrightarrow{MK}$ theo hai vectơ gốc $\overrightarrow{AB}, \overrightarrow{AC}$, từ đó xét xem ba điểm $M, N, K$ có thẳng hàng không.

:::step-walkthrough
::step{number="1" title="Đưa điểm M, N, K về cùng một điểm gốc A"}
Ta chọn cặp vectơ gốc $(\overrightarrow{AB}, \overrightarrow{AC})$. Vì $M$ là trung điểm $BC$:
$$\overrightarrow{AM} = \frac{1}{2}\overrightarrow{AB} + \frac{1}{2}\overrightarrow{AC}.$$
Vì $N$ thuộc đoạn $AC$ và $NC = 2NA$ nên $AN = \frac{1}{3}AC \Rightarrow \overrightarrow{AN} = \frac{1}{3}\overrightarrow{AC}$. Còn $\overrightarrow{AK} = \frac{1}{4}\overrightarrow{AB}$.
::
::step{number="2" title="Tính MN, MK bằng quy tắc hiệu và so sánh tỉ lệ"}
$$\overrightarrow{MN} = \overrightarrow{AN} - \overrightarrow{AM} = \frac{1}{3}\overrightarrow{AC} - \left(\frac{1}{2}\overrightarrow{AB} + \frac{1}{2}\overrightarrow{AC}\right) = -\frac{1}{2}\overrightarrow{AB} - \frac{1}{6}\overrightarrow{AC}.$$
$$\overrightarrow{MK} = \overrightarrow{AK} - \overrightarrow{AM} = \frac{1}{4}\overrightarrow{AB} - \left(\frac{1}{2}\overrightarrow{AB} + \frac{1}{2}\overrightarrow{AC}\right) = -\frac{1}{4}\overrightarrow{AB} - \frac{1}{2}\overrightarrow{AC}.$$
Kiểm tra tỉ số hệ số của $\overrightarrow{AB}$ và $\overrightarrow{AC}$: $\frac{-1/2}{-1/4} = 2$, còn $\frac{-1/6}{-1/2} = \frac{1}{3} \neq 2$. Hai vectơ $\overrightarrow{MN}$ và $\overrightarrow{MK}$ không cùng phương, nên $M, N, K$ **không** thẳng hàng.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Muốn K thẳng hàng với M, N thì AK phải bằng bao nhiêu lần AB?"}
Muốn $\overrightarrow{MK} = t\overrightarrow{MN}$, hệ số của $\overrightarrow{AC}$ ở $\overrightarrow{MK}$ là $-\frac{1}{2}$ gấp $3$ lần $-\frac{1}{6}$, nên $t = 3$. Khi đó hệ số của $\overrightarrow{AB}$ ở $\overrightarrow{MK}$ phải là $3\cdot\left(-\frac{1}{2}\right) = -\frac{3}{2}$, suy ra $\overrightarrow{AK} = \overrightarrow{AM} - \frac{3}{2}\overrightarrow{AB} = -\overrightarrow{AB} + \frac{1}{2}\overrightarrow{AC}$ (không nằm trên đường $AB$ được!). Đúng là đường thẳng $MN$ cắt đường $AB$ tại điểm đối xứng chứ không phải $K$ trên đoạn $AB$ với tỉ lệ $1/4$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một đèn tín hiệu giao thông nặng $120\text{ N}$ được treo đứng yên bởi hai dây cáp $OA$ và $OB$ gắn vào hai cột bên đường sao cho dây $OA$ hợp với phương ngang một góc $30^\circ$ và dây $OB$ hợp với phương ngang một góc $45^\circ$ về hai phía đối diện nhau. Tính lực căng $T_1$ của dây $OA$ và $T_2$ của dây $OB$ (làm tròn đến hàng phần chục Newton).

:::method-compare
::method-tab{title="Góc nhìn 1: Chiếu điều kiện cân bằng lực theo phương ngang và thẳng đứng"}
Đèn đứng yên khi hợp lực bằng không: $\vec{T}_1 + \vec{T}_2 + \vec{P} = \vec{0}$ (với trọng lực $P = 120\text{ N}$ hướng thẳng đứng xuống dưới).
Chiếu theo phương ngang (hai thành phần kéo sang trái và sang phải phải triệt tiêu nhau):
$$T_1 \cos 30^\circ = T_2 \cos 45^\circ \Rightarrow T_1 \frac{\sqrt{3}}{2} = T_2 \frac{\sqrt{2}}{2} \Rightarrow T_2 = \frac{\sqrt{3}}{\sqrt{2}}T_1.$$
Chiếu theo phương thẳng đứng (tổng hai thành phần kéo lên cân bằng trọng lực $P$):
$$T_1 \sin 30^\circ + T_2 \sin 45^\circ = 120 \Rightarrow \frac{1}{2}T_1 + \frac{\sqrt{3}}{\sqrt{2}}T_1 \cdot \frac{\sqrt{2}}{2} = 120.$$
Thu gọn: $T_1 \frac{1 + \sqrt{3}}{2} = 120 \Rightarrow T_1 = \frac{240}{1 + \sqrt{3}} \approx 87{,}8\text{ N}$, và $T_2 = \frac{\sqrt{3}}{\sqrt{2}}T_1 \approx 107{,}6\text{ N}$.
::
::method-tab{title="Góc nhìn 2: Dùng định lí sin trong tam giác lực khép kín"}
Vì $\vec{T}_1 + \vec{T}_2 + \vec{P} = \vec{0}$, ba vectơ lực xếp nối đuôi nhau tạo thành một tam giác có ba cạnh dài $T_1, T_2, P = 120$:
- Góc giữa dây $OA$ và phương thẳng đứng là $90^\circ - 30^\circ = 60^\circ$.
- Góc giữa dây $OB$ và phương thẳng đứng là $90^\circ - 45^\circ = 45^\circ$.
- Góc thứ ba đối diện cạnh $P$ là $180^\circ - 60^\circ - 45^\circ = 75^\circ$.
Áp dụng định lí sin ngay trong tam giác lực:
$$\frac{T_1}{\sin 45^\circ} = \frac{T_2}{\sin 60^\circ} = \frac{120}{\sin 75^\circ}.$$
Bấm máy một lần ra ngay $T_1 = \frac{120\sin 45^\circ}{\sin 75^\circ} \approx 87{,}8\text{ N}$ và $T_2 = \frac{120\sin 60^\circ}{\sin 75^\circ} \approx 107{,}6\text{ N}$.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Tích vô hướng và cực trị độ dài vectơ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Tích vô hướng $\vec{a}\cdot\vec{b} = |\vec{a}||\vec{b}|\cos(\vec{a}, \vec{b})$ biến câu hỏi hình học về **góc và độ vuông góc** thành phép nhân đại số y hệt phép nhân đa thức:
- Hai vectơ khác $\vec{0}$ vuông góc nhau khi và chỉ khi $\vec{a}\cdot\vec{b} = 0$ (vì $\cos 90^\circ = 0$).
- Bình phương vô hướng bằng bình phương độ dài: $\vec{a}^2 = |\vec{a}|^2$. Nhờ tính chất này, khi cần tính độ dài của một tổng hay hiệu vectơ, em cứ **bình phương nó lên** rồi nhân phân phối bình thường!
- Nếu đề chỉ cho độ dài $3$ cạnh của tam giác $ABC$ mà hỏi $\overrightarrow{AB}\cdot\overrightarrow{AC}$, ta không cần tính góc: áp dụng định lí côsin trực tiếp cho công thức nén siêu gọn:
  $$\overrightarrow{AB}\cdot\overrightarrow{AC} = \frac{AB^2 + AC^2 - BC^2}{2}.$$

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho tam giác đều $ABC$ cạnh $4$. Tính $\overrightarrow{AB}\cdot\overrightarrow{AC}$ và $\overrightarrow{AB}\cdot\overrightarrow{BC}$.

:::step-walkthrough
::step{number="1" title="Tính tích vô hướng khi hai vectơ đã chung gốc A"}
Hai vectơ $\overrightarrow{AB}$ và $\overrightarrow{AC}$ cùng xuất phát từ gốc $A$, góc giữa chúng chính là $\widehat{BAC} = 60^\circ$. Do đó:
$$\overrightarrow{AB}\cdot\overrightarrow{AC} = AB \cdot AC \cdot \cos 60^\circ = 4 \cdot 4 \cdot \frac{1}{2} = 8.$$
::
::step{number="2" title="Tịnh tiến để đưa về chung gốc cho cặp AB và BC"}
Chú ý $\overrightarrow{AB}$ có điểm cuối là $B$, trùng điểm đầu của $\overrightarrow{BC}$. Tịnh tiến $\overrightarrow{AB}$ sao cho gốc $A$ trùng với $B$ (hoặc đổi $\overrightarrow{AB} = -\overrightarrow{BA}$), góc giữa $\overrightarrow{AB}$ và $\overrightarrow{BC}$ là góc ngoài $180^\circ - 60^\circ = 120^\circ$.
Do đó:
$$\overrightarrow{AB}\cdot\overrightarrow{BC} = 4 \cdot 4 \cdot \cos 120^\circ = 16 \cdot \left(-\frac{1}{2}\right) = -8.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho tam giác $ABC$ có hai đường trung tuyến $BM$ và $CN$ vuông góc với nhau ($M$ là trung điểm $AC$, $N$ là trung điểm $AB$). Biết $AB = 3, AC = 4$, hãy tính độ dài cạnh $BC$.

:::step-walkthrough
::step{number="1" title="Biểu diễn hai đường trung tuyến qua cặp vectơ gốc AB, AC"}
$$\overrightarrow{BM} = \overrightarrow{AM} - \overrightarrow{AB} = \frac{1}{2}\overrightarrow{AC} - \overrightarrow{AB}, \qquad \overrightarrow{CN} = \overrightarrow{AN} - \overrightarrow{AC} = \frac{1}{2}\overrightarrow{AB} - \overrightarrow{AC}.$$
::
::step{number="2" title="Đặt tích vô hướng bằng 0 và thay công thức nén theo 3 cạnh"}
Vì $BM \perp CN$ nên $\overrightarrow{BM}\cdot\overrightarrow{CN} = 0$:
$$\left(\frac{1}{2}\overrightarrow{AC} - \overrightarrow{AB}\right)\left(\frac{1}{2}\overrightarrow{AB} - \overrightarrow{AC}\right) = 0 \Leftrightarrow \frac{5}{4}\overrightarrow{AB}\cdot\overrightarrow{AC} - \frac{1}{2}AB^2 - \frac{1}{2}AC^2 = 0.$$
Thay $\overrightarrow{AB}\cdot\overrightarrow{AC} = \frac{AB^2 + AC^2 - BC^2}{2}$ vào:
$$\frac{5}{8}(AB^2 + AC^2 - BC^2) - \frac{1}{2}(AB^2 + AC^2) = 0 \Leftrightarrow \frac{1}{8}(AB^2 + AC^2) = \frac{5}{8}BC^2.$$
Suy ra $5BC^2 = AB^2 + AC^2 = 9 + 16 = 25 \Rightarrow BC^2 = 5 \Rightarrow BC = \sqrt{5}$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Thử công thức trung tuyến xem có khớp không"}
Với $a = \sqrt{5}, b = 4, c = 3$, tính chất hai trung tuyến vuông góc luôn thỏa mãn $5a^2 = b^2 + c^2$. Nếu tam giác $GBC$ vuông tại $G$, có $GB^2 + GC^2 = BC^2 \Leftrightarrow \frac{4}{9}m_b^2 + \frac{4}{9}m_c^2 = a^2$, thay công thức trung tuyến vào cũng ra đúng $5a^2 = b^2 + c^2$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho tam giác $ABC$ có $AB = 4$, $AC = 6$ và $\widehat{BAC} = 60^\circ$. Gọi $M$ là điểm di động trên đường thẳng $BC$. Tìm giá trị nhỏ nhất của biểu thức $T = |2\overrightarrow{MA} + \overrightarrow{MB} + 3\overrightarrow{MC}|$ (làm tròn kết quả đến hàng phần trăm).

:::method-compare
::method-tab{title="Góc nhìn 1: Kỹ thuật tâm tỉ cự biến 3 điểm thành 1 điểm cố định I"}
Trước hết tính $BC^2 = 16 + 36 - 2\cdot 4\cdot 6\cdot \frac{1}{2} = 28 \Rightarrow BC = 2\sqrt{7}$.
Diện tích $S = \frac{1}{2}\cdot 4\cdot 6\cdot \frac{\sqrt{3}}{2} = 6\sqrt{3}$, suy ra đường cao $h_A = \frac{2S}{BC} = \frac{6\sqrt{21}}{7}$.
Chọn điểm cố định $I$ sao cho $2\overrightarrow{IA} + \overrightarrow{IB} + 3\overrightarrow{IC} = \vec{0}$. Khi đó chèn điểm $I$ vào $T$:
$$2\overrightarrow{MA} + \overrightarrow{MB} + 3\overrightarrow{MC} = 6\overrightarrow{MI} + (2\overrightarrow{IA} + \overrightarrow{IB} + 3\overrightarrow{IC}) = 6\overrightarrow{MI} \Rightarrow T = 6MI.$$
Do $M$ chạy trên đường thẳng $BC$, $MI$ nhỏ nhất khi $M$ là hình chiếu của $I$ lên $BC$.
Từ $2(\overrightarrow{BA} - \overrightarrow{BI}) - \overrightarrow{BI} + 3(\overrightarrow{BC} - \overrightarrow{BI}) = \vec{0} \Rightarrow \overrightarrow{BI} = \frac{1}{3}\overrightarrow{BA} + \frac{1}{2}\overrightarrow{BC}$.
Vì phần $\frac{1}{2}\overrightarrow{BC}$ chạy dọc theo $BC$, khoảng cách từ $I$ đến $BC$ bằng đúng $\frac{1}{3}h_A$. Vậy:
$$T_{\min} = 6\cdot \frac{1}{3}h_A = 2h_A = \frac{12\sqrt{21}}{7} \approx 7{,}86.$$
::
::method-tab{title="Góc nhìn 2: Tham số hóa theo tích vô hướng (không cần dựng điểm I)"}
Đặt $\overrightarrow{BM} = t\overrightarrow{BC}$ ($t \in \mathbb{R}$). Biểu diễn theo cặp gốc $(\overrightarrow{BA}, \overrightarrow{BC})$:
$$2\overrightarrow{MA} + \overrightarrow{MB} + 3\overrightarrow{MC} = 2(\overrightarrow{BA} - t\overrightarrow{BC}) - t\overrightarrow{BC} + 3(1 - t)\overrightarrow{BC} = 2\overrightarrow{BA} + (3 - 6t)\overrightarrow{BC}.$$
Đặt $u = 3 - 6t$. Có $\overrightarrow{BA}\cdot\overrightarrow{BC} = \frac{BA^2 + BC^2 - AC^2}{2} = \frac{16 + 28 - 36}{2} = 4$.
Bình phương hai vế:
$$T^2 = 4BA^2 + 4u(\overrightarrow{BA}\cdot\overrightarrow{BC}) + u^2 BC^2 = 28u^2 + 16u + 64.$$
Tam thức bậc hai này có $a = 28 > 0$, đạt nhỏ nhất tại $u = -\frac{16}{2\cdot 28} = -\frac{2}{7}$ (ứng với $t = \frac{23}{42} \in [0; 1]$ nên $M$ nằm ngay trên đoạn $BC$), với:
$$T_{\min}^2 = \frac{432}{7} \Rightarrow T_{\min} = \frac{12\sqrt{21}}{7} \approx 7{,}86.$$
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Rất nhiều lỗi sai ở Chương 4 không đến từ việc không thuộc công thức, mà đến từ một bước nhỏ bị lệch hướng hoặc làm tròn sớm. Em hãy kiểm tra bốn điểm sau mỗi lần làm bài:

::trap-alert{title="Vướng 1: Xác định nhầm góc giữa hai vectơ chưa chung điểm gốc"}
Trong tam giác đều $ABC$, thấy $\widehat{B} = 60^\circ$ là nhiều bạn tính ngay $(\overrightarrow{AB}, \overrightarrow{BC}) = 60^\circ$. Sai! Vì điểm cuối của $\overrightarrow{AB}$ chạm vào điểm đầu của $\overrightarrow{BC}$ (hai mũi tên nối đuôi nhau chứ không xuất phát cùng một điểm). Muốn đọc góc giữa hai vectơ, em phải trượt mũi tên sao cho **hai đuôi chạm nhau** (tức đổi về $\overrightarrow{BA}$ và $\overrightarrow{BC}$ thì mới là $60^\circ$, còn giữa $\overrightarrow{AB}$ và $\overrightarrow{BC}$ là góc kề bù $180^\circ - 60^\circ = 120^\circ$). Mẹo tự kiểm tra: đọc hai chữ cái đầu tiên của hai vectơ xem có giống nhau không; nếu khác, hãy giữ nguyên một vectơ và lật ngược hoặc tịnh tiến vectơ kia về chung gốc.
::

::trap-alert{title="Vướng 2: Quên chế độ DEG và quên kiểm tra góc tù khi dùng định lí sin"}
Trong phòng thi, nếu máy tính đang để chữ `R` (Radian) trên màn hình mà em bấm $\sin 60^\circ$, toàn bộ kết quả giải tam giác sẽ sai sạch. Ngoài ra, khi dùng định lí sin ra $\sin B = 0{,}8$, máy tính bấm `SHIFT SIN` chỉ trả về góc nhọn $\approx 53{,}13^\circ$, trong khi vẫn còn góc tù $126{,}87^\circ$ cũng có $\sin$ bằng $0{,}8$. Cách tự gỡ: (1) Liếc màn hình Casio xem chữ **`D`** có đang bật không trước mỗi bài hình học; (2) Nếu chưa biết góc $B$ nhọn hay tù, kiểm tra $b^2$ so với $a^2 + c^2$ (hoặc nhớ trong tam giác chỉ có tối đa một góc tù nằm đối diện cạnh lớn nhất).
::

::trap-alert{title="Vướng 3: Làm tròn từng bước trung gian trong bài toán đo đạc nhiều bước"}
Ở bài toán trắc địa nhiều bước (tính cạnh $BD \to$ tính góc $\to$ tính chiều cao $CD$), nếu em làm tròn $BD \approx 76{,}9$ ngay giữa chừng rồi mới nhân tiếp, đáp số cuối có thể bị lệch $0{,}02$ đến $0{,}05$ so với đáp án chuẩn Phần III Trả lời ngắn. Cách tự gỡ: giữ nguyên công thức tổng quát cho tới bước cuối cùng mới bấm máy một lượt, hoặc lưu kết quả trung gian vào bộ nhớ `STO A`, `STO B` trên máy tính.
::

::trap-alert{title="Vướng 4: Nhầm vectơ không và thiếu trường hợp khi chia tỉ số đoạn thẳng"}
Vectơ không $\vec{0}$ cùng phương và cùng hướng với **mọi** vectơ; vì thế phát biểu "Nếu $\vec{a}$ cùng phương $\vec{b}$ và $\vec{b}$ cùng phương $\vec{c}$ thì $\vec{a}$ cùng phương $\vec{c}$" là **Sai** nếu đề không ghi thêm $\vec{b} \neq \vec{0}$. Ngoài ra, nếu đề cho điểm $M$ thuộc đường thẳng $AB$ sao cho $MA = 2MB$ mà không nói $M$ nằm trong hay ngoài đoạn $AB$, phải xét cả hai trường hợp $\overrightarrow{MA} = -2\overrightarrow{MB}$ và $\overrightarrow{MA} = 2\overrightarrow{MB}$.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ đặc tả kỹ thuật cho đội ngũ biên tập và kỹ sư Ahademy:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:** `StemMarkdownRenderer` (hỗ trợ tốt `\overrightarrow{AB}`, `\vec{u}`, `\widehat{BAC}`, `^\circ`, `\sin`, `\cos`, `\tan`, `\cot`, `\triangle`, `\perp`, `\parallel`, `\angle`, `\sqrt{...}`, `\frac{...}{...}`), `ComarkMarkdownRenderer`, và `math-2d` (vẽ vectơ trên hệ trục $Oxy$).
- **Hạn chế của `math-2d` hiện tại:** Luôn ép hiển thị lưới $Oxy$, không hỗ trợ tam giác phi tọa độ, cung đánh dấu góc, ký hiệu vuông góc hay đường tròn ngoại tiếp.
- **Khối mới đề xuất (`geo-2d` fence) và Interactive Lab (`VectorParallelogramLab`, `AngleTranslationLab`):** Vẽ hình học phẳng không gắn lưới $Oxy$, hỗ trợ trượt gốc vectơ trực quan để thấy góc $180^\circ - \widehat{B}$ và cập nhật độ lớn hợp lực $|\vec{F}_1 + \vec{F}_2|$ cùng dấu tích vô hướng.
- **Nâng cấp `stem-math-tokens.ts`:** Thêm `\begin{aligned}` và sửa chiều cao `\left|` ... `\right|` khi bọc `\overrightarrow{MA}` có mũi tên trên đầu.

````markdown
```geo-2d
{
  "viewBox": [0, 0, 360, 240],
  "points": [
    { "id": "A", "x": 110, "y": 40, "label": "A", "labelPos": "top" },
    { "id": "B", "x": 50, "y": 200, "label": "B", "labelPos": "bottom-left" },
    { "id": "C", "x": 310, "y": 200, "label": "C", "labelPos": "bottom-right" },
    { "id": "H", "x": 110, "y": 200, "label": "H", "labelPos": "bottom" },
    { "id": "I", "x": 190, "y": 147, "label": "I", "labelPos": "top-right", "highlight": true }
  ],
  "segments": [
    { "from": "A", "to": "B", "label": "4" },
    { "from": "A", "to": "C", "label": "6" },
    { "from": "B", "to": "C", "label": "2\\sqrt{7}" },
    { "from": "A", "to": "H", "style": "dashed", "label": "h_A" }
  ],
  "angles": [
    { "vertex": "A", "ray1": "B", "ray2": "C", "label": "60^\\circ", "arcCount": 1 },
    { "vertex": "H", "ray1": "A", "ray2": "C", "rightAngle": true }
  ],
  "vectors": [
    { "from": "B", "to": "I", "label": "\\overrightarrow{BI}", "color": "accent" }
  ]
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Bài toán thực tế giải tam giác (đo chiều cao tháp, khoảng cách hai tàu, góc nâng hạ) và tổng hợp lực vectơ trong Phần II hoặc Phần III. | TH đến VD | Chuyển thẳng sang Vectơ trong không gian $Oxyz$ Toán 12 (quy tắc hình hộp, cân bằng lực 3D). |
| ĐGNL ĐHQG Hà Nội (HSA) | Tính góc, độ dài đường trung tuyến, bán kính $R, r$ bằng hệ thức lượng; tích vô hướng và tâm tỉ cự đơn giản. | TH đến VD | Liên kết với Hình học tọa độ $Oxy$ và bài toán lực Vật lí. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Đo đạc hàng hải, khoảng cách hai vật chuyển động trên hai tuyến đường hợp góc $\alpha$. | TH đến VD | Thường đi kèm bối cảnh thực tế nhiều dữ kiện văn bản. |
| ĐGTD ĐHBK Hà Nội (TSA) | Cực trị độ dài vectơ trên đường thẳng/đường tròn, chứng minh thẳng hàng và trắc địa nhiều tam giác ghép. | VD đến VDC | Nối sang Hình học giải tích và Cơ kỹ thuật bậc đại học. |

- **Khung sinh đề biến thể:** (1) Đo đạc hai trạm quan sát (hai điểm cùng phía hoặc khác phía chân tháp, có thêm chiều cao giác kế); (2) Hai tàu/máy bay chuyển động theo góc phương vị la bàn (nối sang cực trị hàm bậc hai Chương 3); (3) Cực trị tâm tỉ cự với bộ hệ số $(\alpha, \beta, \gamma)$ trên đường thẳng hoặc đường tròn.

### Điểm mù kỹ thuật cần lưu ý

1. **Lệch thứ tự giảng dạy "Tọa độ vectơ" giữa KNTT (HK1) với CTST và Cánh diều (HK2):** Cần gắn cờ phạm vi `includesCoordinateVectors: boolean` theo bộ sách học sinh đã chọn để đề kiểm tra HK1 không ra vượt phần chưa học.
2. **Ký hiệu góc phương vị la bàn:** Chuẩn hóa minh họa cho cả dạng "$N30^\circ E$" / "$S45^\circ E$" và dạng góc phương vị $0^\circ$ đến $360^\circ$ tính từ hướng Bắc theo chiều kim đồng hồ.
3. **Liên kết hai chiều với Vật lí 10:** Chia sẻ ngân hàng tình huống tổng hợp lực cân bằng (treo đèn, mặt phẳng nghiêng, kéo vật) giữa Toán 10 và Vật lí 10.
4. **Bước đệm sang không gian $Oxyz$ Toán 12:** Bổ sung ví dụ mở rộng nhẹ về cân bằng 3 lực đồng phẳng để chuẩn bị tư duy cho bài toán treo đèn chùm 3D ở lớp 12.
5. **Hướng dẫn lưu biến `STO A, B, C` trên Casio:** Tích hợp trong `::casio-steps` để triệt tiêu sai số làm tròn trung gian ở Phần III.
