---
topicId: bio-12-04
subject: biology
grade: 12
chapterNumber: 4
title: "Di truyền quần thể và di truyền người"
gdpt2018Textbooks:
  - "Kết nối tri thức với cuộc sống (KNTT)"
  - "Chân trời sáng tạo (CTST)"
  - "Cánh diều (CD)"
examWeight:
  thptQuocGia2025: "15% đến 20% (Phần I từ 2 đến 3 câu, Phần II thường có 1 câu 4 ý phả hệ 1 đến 2 bệnh hoặc kết hợp quần thể cân bằng, Phần III từ 1 đến 2 câu)"
  dgnl: "Rất cao (HSA, V-ACT và TSA thường xuyên khai thác bài toán phả hệ thực tế, nhóm máu ABO trong quần thể và tư vấn di truyền y học)"
estimatedStudyHours: 14
prerequisites:
  - bio-12-01
  - bio-12-02
  - bio-12-03
unlocks:
  - bio-12-05
---

# Chương 4: Di truyền quần thể và di truyền người

## 1. Bắt đầu nhẹ nhàng: Từ một gia đình mở ống kính ra cả một thành phố

Ở chương trước, em chỉ theo dõi một cặp bố mẹ sinh vài người con. Sang Chương 4, chúng ta mở rộng ống kính ra cả một cánh đồng lúa hay cả một thành phố hàng triệu người. Thay vì đếm từng cá thể, nhà di truyền học gom toàn bộ giao tử của cả quần thể vào một "bể chung" gọi là **vốn gene** (gene pool), rồi đếm xem trong bể đó allele $A$ chiếm tỷ lệ $p$ là bao nhiêu và allele $a$ chiếm tỷ lệ $q$ là bao nhiêu ($p + q = 1$).

Sự khác biệt giữa hai kiểu quần thể thực ra nằm ở đúng cách các giao tử tìm đến nhau:
- **Trong quần thể tự thụ phấn hoặc giao phối gần**, mỗi gia đình tự khép cửa lại. Cá thể đồng hợp ($AA$ hoặc $aa$) chỉ sinh ra con đồng hợp giống mình; chỉ có cá thể dị hợp ($Aa$) mới tách ra tạo $\frac{1}{4}AA : \frac{2}{4}Aa : \frac{1}{4}aa$, nghĩa là cứ qua mỗi thế hệ, **tỷ lệ dị hợp giảm đi một nửa**. Tổng số allele $A$ và $a$ trong bể chung không hề thay đổi, nhưng quần thể dần phân hóa thành các dòng thuần (làm bộc lộ các allele lặn gây hại, giải thích hiện tượng thoái hóa giống và lý do cấm kết hôn cận huyết).
- **Trong quần thể ngẫu phối lớn** (không có chọn lọc, đột biến, di nhập hay yếu tố ngẫu nhiên), giao tử đực và cái gặp nhau hoàn toàn tự do như rút thăm độc lập hai lần từ cùng một bể vốn gene. Ngay sau $1$ thế hệ ngẫu phối (hoặc $2$ thế hệ nếu hai giới ban đầu lệch tần số), tỷ lệ kiểu gene tự động khóa cứng ở trạng thái cân bằng **Hardy-Weinberg**: $p^2 AA : 2pq Aa : q^2 aa$, giữ nguyên mãi mãi qua mọi thế hệ.
- **Sang di truyền người**, vì không thể ép người làm thí nghiệm lai tạo hay sinh hàng nghìn con như đậu Hà Lan, chúng ta kết hợp hai công cụ cực kỳ thực tế: **cây phả hệ** (lần ngược dấu vết gia đình qua 3 đến 4 thế hệ) và **xác suất quần thể** (dùng Hardy-Weinberg ước lượng nguy cơ người ngoài kết hôn vào gia đình có mang allele lặn gây bệnh hay không, như trong sàng lọc Thalassemia hay bệnh PKU).

Chỉ cần giữ đúng hình ảnh chiếc "bể giao tử" này, em sẽ thấy cả công thức tự thụ phấn, Hardy-Weinberg lẫn bài toán phả hệ đều chảy ra rất tự nhiên.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách GDPT 2018 đều nối liền Di truyền quần thể với Di truyền học người:

- **Kết nối tri thức (KNTT):** Tách thành 2 bài riêng là Di truyền học quần thể và Di truyền học người (phân tích phả hệ, y học tư vấn, liệu pháp gene dùng vector virus đưa gene lành vào tế bào soma ví dụ bệnh suy giảm miễn dịch SCID cùng đạo đức sinh học); chuẩn hóa công thức tự thụ phấn, Hardy-Weinberg 2 allele, 3 allele (ABO) và mở rộng gene trên NST X.
- **Chân trời sáng tạo (CTST):** Gắn ứng dụng định luật Hardy-Weinberg trực tiếp với ước tính tỷ lệ người lành mang gene bệnh trong cộng đồng và phả hệ 1 bệnh; bổ sung bài tập quần thể có chọn lọc loại bỏ kiểu hình lặn hoặc chưa cân bằng ở $P$, cùng các kỹ thuật sàng lọc trước sinh (chọc dò dịch ối, sinh thiết tua nhau thai, xét nghiệm DNA tự do NIPT).
- **Cánh diều (CD):** Bổ sung tính tần số allele từ số liệu điều tra nhóm máu ABO, liên hệ quy định Luật Hôn nhân và Gia đình cấm kết hôn cận huyết trong phạm vi 3 đời, phân loại rõ bệnh phân tử và hội chứng NST kèm các biện pháp bảo vệ vốn gene loài người.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Hãy đi tuần tự qua 4 thẻ dạng bài từ quần thể đơn giản đến bài toán phả hệ kết hợp điện di DNA và xác suất điều kiện Bayes (dạng câu 1,0 điểm phân loại rất hay gặp trong đề THPT từ 2025).

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Quần thể tự thụ phấn và giao phối gần" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Giả sử thế hệ xuất phát $P$ của một quần thể thực vật tự thụ phấn nghiêm ngặt có cấu trúc $x\,AA + y\,Aa + z\,aa = 1$ ($x + y + z = 1$).
Trước hết, để tính tần số allele trong bể vốn gene, cứ đếm tổng số allele $A$ chia cho tổng số allele (mỗi cá thể đồng hợp $AA$ có $2$ allele $A$, dị hợp $Aa$ có $1$ allele $A$ và $1$ allele $a$):
$$p(A) = x + \frac{y}{2}, \qquad q(a) = z + \frac{y}{2}.$$

Khi tự thụ phấn qua $n$ thế hệ (không có chọn lọc), phần $x\,AA$ sinh $100\%\,AA$, phần $z\,aa$ sinh $100\%\,aa$, chỉ có phần $y\,Aa$ bị chia đôi qua mỗi thế hệ nên ở $F_n$ chỉ còn lại $Aa_n = \frac{y}{2^n}$. Lượng dị hợp biến mất đi ($\Delta = y - \frac{y}{2^n}$) được chia đều làm đôi đắp thêm vào $AA$ và $aa$:
$$AA_n = x + \frac{y\left(1 - \frac{1}{2^n}\right)}{2}, \qquad aa_n = z + \frac{y\left(1 - \frac{1}{2^n}\right)}{2}.$$

Còn nếu đề bài có thêm **áp lực chọn lọc** (ví dụ "các cá thể $aa$ bị chết ở giai đoạn hạt hoặc không có khả năng sinh sản"), em tuyệt đối đừng áp dụng thẳng công thức trên cho nhiều thế hệ liên tiếp! Sau mỗi thế hệ, những cây $aa$ biến mất làm tổng tỷ lệ cây trưởng thành còn sống nhỏ hơn $1$, nên ta phải **chia chuẩn hóa tỷ lệ các cây sống về $1$** trước khi cho chúng bước sang thế hệ tự thụ phấn kế tiếp.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một quần thể đậu Hà Lan ở thế hệ xuất phát $P$ có thành phần kiểu gene là $0{,}2\,AA + 0{,}6\,Aa + 0{,}2\,aa = 1$. Cho quần thể tự thụ phấn bắt buộc qua $3$ thế hệ liên tiếp ($F_3$), biết mọi hạt đều nảy mầm và sinh trưởng bình thường.
1. Tính tần số allele $A$ và $a$ ở thế hệ $P$ và ở thế hệ $F_3$.
2. Xác định thành phần kiểu gene và tỷ lệ kiểu hình trội (biết $A$ trội hoàn toàn so với $a$) ở thế hệ $F_3$.

:::step-walkthrough
::step{number="1" title="Tính tần số allele ở P và kiểm tra tính bảo toàn"}
Ở $P$: $p(A) = 0{,}2 + \frac{0{,}6}{2} = 0{,}5$; $q(a) = 0{,}2 + \frac{0{,}6}{2} = 0{,}5$.
Vì không có chọn lọc hay đột biến, tần số allele qua các thế hệ tự thụ phấn không đổi, nên ở $F_3$ vẫn có $p(A) = 0{,}5$ và $q(a) = 0{,}5$.
::
::step{number="2" title="Tính thành phần kiểu gene và kiểu hình ở F3"}
Áp dụng quy tắc chia đôi dị hợp sau $n = 3$ thế hệ:
- $Aa_3 = \frac{0{,}6}{2^3} = \frac{0{,}6}{8} = 0{,}075$.
- Lượng dị hợp đã phân li thành đồng hợp là $0{,}6 - 0{,}075 = 0{,}525$, chia đôi là $0{,}2625$.
- $AA_3 = 0{,}2 + 0{,}2625 = 0{,}4625$.
- $aa_3 = 0{,}2 + 0{,}2625 = 0{,}4625$.
Tỷ lệ kiểu hình trội ($A-$) ở $F_3$ là $0{,}4625 + 0{,}075 = 0{,}5375 = 53{,}75\%$ (giảm dần so với $80\%$ ở thế hệ $P$).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một quần thể thực vật tự thụ phấn nghiêm ngặt có cấu trúc thế hệ $P$: $0{,}4\,AA + 0{,}4\,Aa + 0{,}2\,aa = 1$ (trong đó $A$ hoa đỏ trội hoàn toàn so với $a$ hoa trắng). Ở quần thể này, các hạt có kiểu gene $aa$ đều bị hỏng không nảy mầm được. Cho các cây trưởng thành ở $P$ tự thụ phấn để tạo ra các cây trưởng thành ở $F_1$, rồi các cây trưởng thành $F_1$ lại tiếp tục tự thụ phấn tạo ra các cây trưởng thành ở $F_2$. Tính tỷ lệ kiểu gene của các cây trưởng thành ở $F_2$.

:::step-walkthrough
::step{number="1" title="Loại bỏ aa ở P và chuẩn hóa quần thể tham gia sinh sản"}
Vì hạt $aa$ không nảy mầm, các cây trưởng thành ở $P$ chỉ gồm $0{,}4\,AA$ và $0{,}4\,Aa$ (tổng $0{,}8$). Chia cho $0{,}8$ để chuẩn hóa về $1$:
$$P_{\text{trưởng thành}}: 0{,}5\,AA + 0{,}5\,Aa = 1.$$
::
::step{number="2" title="Tự thụ phấn lần 1 tạo F1 rồi lọc aa lần nữa"}
Cây $P_{\text{trưởng thành}}$ tự thụ phấn tạo hợp tử $F_1$:
- $AA = 0{,}5 + \frac{0{,}5}{4} = 0{,}625$.
- $Aa = \frac{0{,}5}{2} = 0{,}25$.
- $aa = \frac{0{,}5}{4} = 0{,}125$ (hỏng không nảy mầm).
Chuẩn hóa nhóm cây sống $F_1$ (tổng $0{,}625 + 0{,}25 = 0{,}875$):
$$F_{1\text{ trưởng thành}}: \frac{0{,}625}{0{,}875}\,AA + \frac{0{,}25}{0{,}875}\,Aa = \frac{5}{7}\,AA + \frac{2}{7}\,Aa.$$
::
::step{number="3" title="Tự thụ phấn lần 2 tạo cây trưởng thành F2"}
Cho $F_{1\text{ trưởng thành}}$ tự thụ phấn tạo hợp tử $F_2$:
- $AA = \frac{5}{7} + \frac{2}{7} \cdot \frac{1}{4} = \frac{11}{14}$.
- $Aa = \frac{2}{7} \cdot \frac{1}{2} = \frac{2}{14}$.
- $aa = \frac{2}{7} \cdot \frac{1}{4} = \frac{1}{14}$ (loại bỏ).
Chuẩn hóa nhóm cây trưởng thành $F_2$ (tổng $\frac{11}{14} + \frac{2}{14} = \frac{13}{14}$):
$$F_{2\text{ trưởng thành}}: \frac{11}{13}\,AA + \frac{2}{13}\,Aa.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu $P$ ban đầu là $100\%\,Aa$ (không có $AA$ và $aa$), cây trưởng thành ở $F_2$ có tỷ lệ $AA : Aa$ bằng bao nhiêu?"}
Áp dụng công thức riêng cho trường hợp $P = 100\%\,Aa$ và $aa$ chết: $Aa_n = \frac{2}{2^n + 1}$ và $AA_n = \frac{2^n - 1}{2^n + 1}$. Với $n = 2$: $AA_2 = \frac{3}{5} = 60\%$ và $Aa_2 = \frac{2}{5} = 40\%$. (Kiểm tra tay: $F_1$ sống là $\frac{1}{3}AA : \frac{2}{3}Aa$; sang $F_2$ tạo $\frac{3}{6}AA : \frac{2}{6}Aa : \frac{1}{6}aa$, bỏ $aa$ còn đúng $\frac{3}{5}AA : \frac{2}{5}Aa$!).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Ở một loài thực vật tự thụ phấn, màu hoa do $1$ gene có $2$ allele quy định ($A$ hoa đỏ trội hoàn toàn so với $a$ hoa trắng). Thế hệ xuất phát $P$ có tỷ lệ kiểu gene $0{,}2\,AA + 0{,}6\,Aa + 0{,}2\,aa = 1$, nhưng các cây hoa trắng ($aa$) có sức sống kém nên chỉ có $50\%$ số cây $aa$ sống sót đến lúc ra hoa sinh sản (cây $AA$ và $Aa$ sống $100\%$). Sau $1$ thế hệ tự thụ phấn từ các cây trưởng thành của $P$, tỷ lệ cây hoa trắng trưởng thành thu được ở đời con là bao nhiêu (tính bằng phần trăm, làm tròn đến 1 chữ số thập phân)?

:::method-compare
::method-tab{title="Góc nhìn 1: Tính theo từng bước chọn lọc rồi tự thụ phấn"}
1. **Ở thế hệ $P$ (trưởng thành tham gia tự thụ phấn):**
   Do chỉ $50\%$ số cây $aa$ sống đến lúc sinh sản:
   - $AA$: $0{,}2$.
   - $Aa$: $0{,}6$.
   - $aa$: $0{,}2 \times 50\% = 0{,}1$.
   Tổng tỷ lệ sống là $0{,}2 + 0{,}6 + 0{,}1 = 0{,}9$. Chuẩn hóa về $1$:
   $$P_{\text{sinh sản}}: \frac{2}{9}\,AA + \frac{6}{9}\,Aa + \frac{1}{9}\,aa.$$
2. **Tạo hợp tử $F_1$ sau tự thụ phấn:**
   - $AA = \frac{2}{9} + \frac{6}{9} \cdot \frac{1}{4} = \frac{7}{18}$.
   - $Aa = \frac{6}{9} \cdot \frac{1}{2} = \frac{6}{18}$.
   - $aa = \frac{1}{9} + \frac{6}{9} \cdot \frac{1}{4} = \frac{5}{18}$.
3. **Chọn lọc ở giai đoạn trưởng thành $F_1$ (chỉ $50\%\,aa$ sống):**
   Tỷ lệ sống: $\frac{7}{18}\,AA$, $\frac{6}{18}\,Aa$, và $\frac{5}{18} \times \frac{1}{2} = \frac{5}{36}\,aa$.
   Tổng sống ở $F_1$: $\frac{14 + 12 + 5}{36} = \frac{31}{36}$.
   Tỷ lệ cây hoa trắng trưởng thành trong số cây trưởng thành $F_1$ là:
   $$\frac{5/36}{31/36} = \frac{5}{31} \approx 16{,}129\% \to 16{,}1\%.$$
::
::method-tab{title="Góc nhìn 2: Dùng trọng số nhân trực tiếp không cần chuẩn hóa bước trung gian"}
Khi theo dõi liên tiếp qua các bước nhân đôi hoặc chọn lọc tuyến tính, ta có thể giữ nguyên tỷ lệ trọng số chưa chuẩn hóa qua 1 bước để tránh chia phân số hai lần:
- Trọng số sinh sản $P$: $0{,}2\,AA$, $0{,}6\,Aa$, $0{,}1\,aa$.
- Trọng số hợp tử $F_1$ (tổng vẫn bằng $0{,}9$): $0{,}35\,AA$, $0{,}3\,Aa$, $0{,}25\,aa$.
- Trọng số trưởng thành $F_1$ (nhân $0{,}5$ vào $aa$): $0{,}35\,AA$, $0{,}3\,Aa$, $0{,}125\,aa$.
Chia phần $aa$ cho tổng trọng số trưởng thành $F_1$:
$$\frac{0{,}125}{0{,}35 + 0{,}3 + 0{,}125} = \frac{0{,}125}{0{,}775} = \frac{5}{31} \approx 16{,}1\%.$$
Cách giữ trọng số này nhanh và sạch hơn nhiều khi làm câu Trả lời ngắn!
::
:::

::::

::::problem-type-tab{title="Dạng 2: Quần thể ngẫu phối và định luật Hardy-Weinberg" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Định luật Hardy-Weinberg thực chất chỉ là công thức hằng đẳng thức $(p + q)^2 = p^2 + 2pq + q^2 = 1$ khi ghép ngẫu nhiên $1$ giao tử từ bố ($p\,A : q\,a$) với $1$ giao tử từ mẹ ($p\,A : q\,a$). Để kiểm tra nhanh một quần thể $d\,AA : h\,Aa : r\,aa$ ($d + h + r = 1$) đã cân bằng chưa, em chỉ cần kiểm tra $\sqrt{d} + \sqrt{r} = 1$ (hoặc $h^2 = 4dr$). Nếu đúng bằng nhau thì quần thể đã cân bằng; nếu chưa bằng nhau thì chỉ cần tính $p, q$ hiện tại rồi cho **ngẫu phối 1 thế hệ** là quần thể đạt cân bằng ngay (với gene trên NST thường có tần số hai giới bằng nhau).

Hai điểm mở rộng hay xuất hiện trong đề thi:
1. **Gene đa allele (nhóm máu ABO):** $(p(I^A) + q(I^B) + r(I^O))^2 = 1$. Vì nhóm máu O chỉ có duy nhất kiểu gene $I^O I^O = r^2$, ta luôn tìm được $r = \sqrt{\%O}$ trước; sau đó ghép nhóm $A + O = (p+r)^2$ để tìm $p$, ghép nhóm $B + O = (q+r)^2$ để tìm $q$, và lấy nhóm $AB = 2pq$ để kiểm chứng cân bằng.
2. **Tần số hai giới khác nhau:** Với NST thường, sau $1$ thế hệ ngẫu phối ($F_1$), tần số allele ở hai giới cân bằng về $p_1 = \frac{p_{\text{đực}} + p_{\text{cái}}}{2}$ nhưng tỷ lệ kiểu gene $F_1$ chưa phải Hardy-Weinberg, phải đến **$F_2$** mới đạt cân bằng. Còn với gene trên **NST $X$**, vì giới cái $XX$ giữ tới $2$ bản sao $X$ còn giới đực $XY$ chỉ giữ $1$ bản sao $X$, nên khi cân bằng tiệm cận, tần số chung là trung bình trọng số $p^* = \frac{2p_{\text{cái}} + p_{\text{đực}}}{3}$ và quần thể cần nhiều thế hệ dao động tắt dần mới cân bằng.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong các quần thể dưới đây, quần thể nào đang ở trạng thái cân bằng di truyền Hardy-Weinberg? Nếu chưa cân bằng, hãy xác định cấu trúc di truyền của quần thể đó sau $1$ thế hệ ngẫu phối.
- Quần thể 1: $0{,}36\,AA + 0{,}48\,Aa + 0{,}16\,aa = 1$.
- Quần thể 2: $0{,}25\,AA + 0{,}50\,Aa + 0{,}25\,aa = 1$.
- Quần thể 3: $0{,}40\,AA + 0{,}20\,Aa + 0{,}40\,aa = 1$.

:::step-walkthrough
::step{number="1" title="Kiểm tra điều kiện cân bằng bằng phép thử căn bậc hai"}
- Quần thể 1: $\sqrt{0{,}36} + \sqrt{0{,}16} = 0{,}6 + 0{,}4 = 1$ (hoặc $0{,}48^2 = 0{,}2304 = 4 \times 0{,}36 \times 0{,}16$) $\implies$ **Đã cân bằng**.
- Quần thể 2: $\sqrt{0{,}25} + \sqrt{0{,}25} = 0{,}5 + 0{,}5 = 1$ $\implies$ **Đã cân bằng**.
- Quần thể 3: $\sqrt{0{,}40} + \sqrt{0{,}40} \approx 1{,}265 \ne 1$ (và $0{,}20^2 = 0{,}04 \ne 4 \times 0{,}4 \times 0{,}4 = 0{,}64$) $\implies$ **Chưa cân bằng**.
::
::step{number="2" title="Tìm cấu trúc cân bằng cho Quần thể 3 sau 1 thế hệ ngẫu phối"}
Tính tần số allele của Quần thể 3: $p(A) = 0{,}4 + \frac{0{,}2}{2} = 0{,}5$; $q(a) = 0{,}4 + \frac{0{,}2}{2} = 0{,}5$.
Sau $1$ thế hệ ngẫu phối, Quần thể 3 đạt cân bằng với cấu trúc:
$$0{,}25\,AA + 0{,}50\,Aa + 0{,}25\,aa = 1.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một quần thể người đang ở trạng thái cân bằng di truyền Hardy-Weinberg về hệ nhóm máu ABO. Kết quả thống kê cho thấy tỷ lệ người có nhóm máu O là $16\%$, người có nhóm máu A là $33\%$.
1. Tính tần số các allele $I^A, I^B, I^O$ và tỷ lệ người có nhóm máu AB trong quần thể.
2. Một cặp vợ chồng đều có nhóm máu B lấy nhau từ quần thể này. Tính xác suất để đứa con đầu lòng của họ có nhóm máu O.

:::step-walkthrough
::step{number="1" title="Tìm tần số p(IA), q(IB), r(IO)"}
- Nhóm máu O ($I^O I^O$) $= r^2 = 0{,}16 \implies r(I^O) = 0{,}4$.
- Nhóm máu A + nhóm máu O $= (p + r)^2 = 0{,}33 + 0{,}16 = 0{,}49 \implies p + r = 0{,}7 \implies p(I^A) = 0{,}7 - 0{,}4 = 0{,}3$.
- Suy ra $q(I^B) = 1 - 0{,}3 - 0{,}4 = 0{,}3$.
- Tỷ lệ người có nhóm máu AB ($I^A I^B$) là $2pq = 2 \times 0{,}3 \times 0{,}3 = 0{,}18 = 18\%$. (Kiểm tra lại nhóm B: $q^2 + 2qr = 0{,}09 + 0{,}24 = 0{,}33$, cộng $0{,}16 + 0{,}33 + 0{,}33 + 0{,}18 = 1{,}00$).
::
::step{number="2" title="Tính xác suất sinh con nhóm máu O của cặp vợ chồng nhóm máu B"}
Người có nhóm máu B trong quần thể gồm $I^B I^B = q^2 = 0{,}09$ và $I^B I^O = 2qr = 0{,}24$ (tổng $0{,}33$).
Vậy xác suất một người nhóm máu B mang kiểu gene dị hợp $I^B I^O$ là $\frac{0{,}24}{0{,}33} = \frac{8}{11}$.
Tỷ lệ giao tử $I^O$ mà người nhóm máu B tạo ra là $\frac{8}{11} \times \frac{1}{2} = \frac{4}{11}$.
Xác suất hai người nhóm máu B sinh con đầu lòng nhóm máu O ($I^O I^O$) là:
$$\frac{4}{11} \times \frac{4}{11} = \frac{16}{121} \approx 13{,}22\%.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Mẹo viết ngay công thức tỷ lệ giao tử $I^O$ của nhóm máu B?"}
Với người nhóm máu B trong quần thể cân bằng ($q^2 I^B I^B + 2qr I^B I^O$), tỷ lệ giao tử $I^O$ luôn bằng đúng $\frac{r}{q + 2r}$! Thử thay $q = 0{,}3, r = 0{,}4$: $\frac{0{,}4}{0{,}3 + 0{,}8} = \frac{4}{11}$, ra đáp số tức thì.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Ở một quần thể thực vật giao phấn ngẫu nhiên, allele $A$ quy định hoa đỏ trội hoàn toàn so với allele $a$ quy định hoa trắng. Ở thế hệ xuất phát $P$ đang ở trạng thái cân bằng di truyền Hardy-Weinberg, người ta đếm được tỷ lệ cây hoa trắng chiếm $4\%$. Do biến đổi khí hậu hoặc chọn lọc nhân tạo, trước khi giao phấn ở mỗi thế hệ, toàn bộ các cây hoa trắng ($aa$) đều bị loại bỏ hoàn toàn không cho tham gia sinh sản, chỉ các cây hoa đỏ ($A-$) mới ngẫu phối với nhau.
1. Tính tỷ lệ cây hoa trắng ở thế hệ hợp tử $F_1$.
2. Nếu quá trình loại bỏ $aa$ trước khi ngẫu phối tiếp tục lặp lại qua $3$ thế hệ (loại $aa$ ở $P \to$ tạo $F_1 \to$ loại $aa$ ở $F_1 \to$ tạo $F_2 \to$ loại $aa$ ở $F_2 \to$ tạo $F_3$), tỷ lệ cây hoa trắng xuất hiện ở hợp tử $F_3$ bằng bao nhiêu phần trăm?

:::method-compare
::method-tab{title="Góc nhìn 1: Theo dõi trực tiếp tỷ lệ giao tử a qua từng thế hệ"}
Ở $P$ cân bằng: $q_0^2 = 0{,}04 \implies q_0 = 0{,}2$, $p_0 = 0{,}8$.
Cấu trúc $P$: $0{,}64\,AA + 0{,}32\,Aa + 0{,}04\,aa = 1$.
- **Loại $aa$ ở $P$:** Chỉ còn $0{,}64\,AA + 0{,}32\,Aa$ (tổng $0{,}96$), chuẩn hóa về $\frac{2}{3}\,AA + \frac{1}{3}\,Aa$.
  Tần số giao tử $a$ sinh ra từ nhóm hoa đỏ $P$ là $q_1 = \frac{1}{3} \times \frac{1}{2} = \frac{1}{6}$.
  Khi ngẫu phối tạo hợp tử $F_1$, tỷ lệ hoa trắng ở $F_1$ là $q_1^2 = \left(\frac{1}{6}\right)^2 = \frac{1}{36} \approx 2{,}78\%$, và cấu trúc $F_1$ lúc mới sinh là $\frac{25}{36}AA + \frac{10}{36}Aa + \frac{1}{36}aa$.
- **Loại $aa$ ở $F_1$:** Còn $\frac{25}{36}AA + \frac{10}{36}Aa \to$ chuẩn hóa $\frac{25}{35}AA + \frac{10}{35}Aa$.
  Tần số giao tử $a$ lúc này là $q_2 = \frac{10}{35} \times \frac{1}{2} = \frac{1}{7}$. Hợp tử $F_2$ có $aa = \frac{1}{49}$.
- **Loại $aa$ ở $F_2$:** Tương tự, bỏ $aa$ ở $F_2$ ($\frac{36}{49}AA + \frac{12}{49}Aa \to \frac{3}{4}AA + \frac{1}{4}Aa$), tần số giao tử $a$ lúc này là $q_3 = \frac{1}{4} \times \frac{1}{2} = \frac{1}{8}$.
  Vậy tỷ lệ hoa trắng ở hợp tử $F_3$ là:
  $$q_3^2 = \left(\frac{1}{8}\right)^2 = \frac{1}{64} = 1{,}5625\%.$$
::
::method-tab{title="Góc nhìn 2: Dùng quy luật nghịch đảo tổng quát"}
Nhìn dãy số vừa tính: $q_0 = \frac{1}{5} \to q_1 = \frac{1}{6} \to q_2 = \frac{1}{7} \to q_3 = \frac{1}{8}$!
Đây không phải ngẫu nhiên, mà là quy luật chính xác khi loại bỏ $100\%\,aa$ trước mỗi lần ngẫu phối:
$$q_n = \frac{q_0}{1 + n \cdot q_0}.$$
Thử chứng minh 1 dòng: sau khi bỏ $q^2\,aa$ khỏi $(p^2 AA + 2pq Aa + q^2 aa)$, tổng sống là $1 - q^2 = (1-q)(1+q)$, còn số allele $a$ trong nhóm $Aa$ chiếm tỷ lệ $\frac{pq}{1 - q^2} = \frac{q}{1 + q}$!
Thay $q_0 = 0{,}2 = \frac{1}{5}$ và $n = 3$ vào công thức ngay lập tức:
$$q_3 = \frac{0{,}2}{1 + 3 \times 0{,}2} = \frac{0{,}2}{1{,}6} = \frac{1}{8} \implies q_3^2 = \frac{1}{64} = 1{,}5625\%.$$
Cả hai cách cho thấy chọn lọc chống allele lặn diễn ra càng lúc càng chậm và không bao giờ quét sạch ngay được $a$ vì $a$ luôn ẩn trong thể dị hợp $Aa$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Phân tích quy luật và kiểu gene trên sơ đồ phả hệ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đọc phả hệ không phải là đoán mò theo cảm giác "nhìn giống bệnh lặn". Để chốt quy luật di truyền của một bệnh trên phả hệ mà không bao giờ sai, em hãy áp dụng **quy tắc loại trừ 4 bước bằng phản chứng**:
1. **Tìm bộ ba "bố mẹ giống nhau, con khác biệt":**
   - Bố mẹ đều **bình thường** nhưng sinh con **bị bệnh** $\implies$ Chắc chắn **bệnh do allele lặn** (vì nếu bệnh là trội thì bố mẹ bình thường phải đồng hợp lặn $aa$, không thể tạo ra allele trội $A$).
   - Bố mẹ đều **bị bệnh** nhưng sinh con **bình thường** $\implies$ Chắc chắn **bệnh do allele trội** (vì nếu bệnh là lặn thì bố mẹ bệnh là $aa$, không thể tạo ra $A$).
2. **Kiểm tra giới tính với NST $X$:**
   - Khi đã biết **bệnh lặn**: nếu có cặp **bố bình thường sinh con gái bị bệnh**, lập tức **loại lặn trên NST $X$** (vì bố bình thường $X^A Y$ luôn truyền $X^A$ cho con gái nên con gái không thể bệnh). Vậy bệnh chắc chắn nằm trên **NST thường**.
   - Khi đã biết **bệnh trội**: nếu có cặp **bố bị bệnh sinh con gái bình thường**, lập tức **loại trội trên NST $X$** (vì bố bệnh $X^A Y$ luôn truyền $X^A$ cho con gái nên con gái phải bệnh). Vậy bệnh chắc chắn nằm trên **NST thường**.
3. **Kiểm tra di truyền thẳng qua $Y$ và ti thể:** Nếu 100% chỉ nam mắc bệnh và truyền hết cho mọi con trai (không truyền cho con gái), nghi ngờ gene trên $Y$; nếu mẹ bệnh sinh 100% con (cả trai lẫn gái) đều bệnh còn bố bệnh sinh 100% con khỏe, đó là di truyền ngoài nhân (ti thể).
4. **Điền kiểu gene theo thứ tự:** Chốt hết các cá thể lặn $aa$ (hoặc $X^a Y$), suy ngược lên bố mẹ của họ (bắt buộc mang ít nhất 1 $a$), rồi suy xuôi xuống con của các cá thể lặn $aa$ (bắt buộc nhận 1 $a$).

Khi đề thi hiện đại gắn thêm **bảng kết quả điện di DNA** cho từng người trong phả hệ, mỗi allele có $1$ kích thước băng riêng: người chỉ có $1$ băng là đồng hợp (hoặc nam $XY$ đối với gene trên NST $X$), người có $2$ băng là dị hợp! Thấy một người nam có $2$ băng thì loại ngay gene nằm trên vùng không tương đồng của NST $X$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Xét một phả hệ về bệnh bạch tạng ở người qua 3 thế hệ:
- Thế hệ I: Ông I.1 và bà I.2 đều bình thường.
- Thế hệ II: Họ sinh 2 người con là con gái II.1 bị bạch tạng và con trai II.2 bình thường. Người con trai II.2 lấy vợ II.3 bình thường, có bố vợ bị bạch tạng.
- Thế hệ III: Cặp II.2 và II.3 sinh được con trai III.1 bình thường và con gái III.2 bị bạch tạng.

Hãy xác định quy luật di truyền của bệnh bạch tạng và cho biết trong số $6$ người đã biết bố mẹ/con cái ở trên (I.1, I.2, II.1, II.2, II.3, III.1, III.2 là $7$ người), có tối đa bao nhiêu người xác định được **chắc chắn** kiểu gene?

:::step-walkthrough
::step{number="1" title="Chốt quy luật di truyền bằng hai bộ ba vàng"}
- Cặp I.1 và I.2 đều bình thường sinh con gái II.1 bị bệnh $\implies$ Bệnh do **allele lặn** ($a$) quy định ($A$ bình thường).
- Vì bố I.1 bình thường nhưng sinh con gái II.1 bị bệnh, nên loại khả năng gene lặn nằm trên NST $X$. Vậy bệnh do **gene lặn nằm trên NST thường**.
::
::step{number="2" title="Truy ngược và xuôi kiểu gene từng cá nhân"}
- Những người bị bệnh: II.1 = $aa$, III.2 = $aa$ (2 người chắc chắn).
- Bố mẹ của II.1 bình thường nên I.1 = $Aa$, I.2 = $Aa$ (thêm 2 người chắc chắn).
- Bố mẹ của III.2 bình thường nên II.2 = $Aa$, II.3 = $Aa$ (thêm 2 người chắc chắn; ngoài ra II.3 cũng có bố bị bệnh $aa$ nên chắc chắn nhận $a$).
- Riêng con trai III.1 bình thường sinh ra từ cặp $Aa \times Aa$ có thể mang kiểu gene $AA$ hoặc $Aa$ (chưa chắc chắn).
Vậy có tối đa **$6$ người** xác định được chắc chắn kiểu gene (trừ III.1).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một phả hệ khảo sát đồng thời một bệnh di truyền do $1$ gene có $2$ allele ($A, a$) quy định và kết quả phân tích điện di DNA của $4$ thành viên trong gia đình (mỗi allele tương ứng một băng DNA đặc trưng):
- Bố I.1 bình thường: điện di cho $1$ băng vị trí $B_1$.
- Mẹ I.2 bình thường: điện di cho $2$ băng tại vị trí $B_1$ và $B_2$.
- Con gái II.1 bình thường: điện di cho $1$ băng vị trí $B_1$.
- Con trai II.2 bị bệnh: điện di cho $1$ băng vị trí $B_2$.

Hãy xác định allele gây bệnh (trội hay lặn), vị trí gene nằm trên NST thường hay vùng không tương đồng của NST $X$, và kiểu gene của $4$ thành viên trên (biết không có đột biến mới và con trai II.3 sắp sinh cũng có băng $B_1$ và $B_2$? Giả sử có thêm thông tin ở em trai họ hàng). Xét với $4$ người I.1, I.2, II.1, II.2 ở trên, liệu đã chốt được chắc chắn gene nằm trên NST thường hay NST $X$ chưa?

:::step-walkthrough
::step{number="1" title="Giải mã băng DNA B1 và B2"}
Bố I.1 và mẹ I.2 bình thường sinh con trai II.2 bị bệnh $\implies$ Bệnh do allele lặn quy định.
Bố I.1 bình thường chỉ có băng $B_1$, còn con trai II.2 bị bệnh chỉ có băng $B_2$. Suy ra $B_1$ là băng của **allele trội bình thường** ($A$), còn $B_2$ là băng của **allele lặn gây bệnh** ($a$). Mẹ I.2 có cả hai băng $B_1, B_2$ nên mẹ mang kiểu gene dị hợp.
::
::step{number="2" title="Kiểm tra hai giả thuyết NST thường vs NST X"}
- **Giả thuyết NST thường:** Bố I.1 là $AA$ (1 băng $B_1$), mẹ I.2 là $Aa$ (2 băng $B_1, B_2$). Khi đó con cái chỉ có thể là $AA$ hoặc $Aa$, hoàn toàn **không thể sinh con trai II.2 có kiểu gene $aa$** (1 băng $B_2$)! Giả thuyết NST thường bị **loại bỏ bằng phản chứng**!
- **Giả thuyết vùng không tương đồng NST $X$:** Bố I.1 là $X^A Y$ (chỉ có $1$ bản sao $X^A \implies 1$ băng $B_1$), mẹ I.2 là $X^A X^a$ ($2$ băng $B_1, B_2$). Con gái II.1 nhận $X^A$ từ bố và $X^A$ từ mẹ thành $X^A X^A$ ($1$ băng $B_1$). Con trai II.2 nhận $Y$ từ bố và $X^a$ từ mẹ thành $X^a Y$ ($1$ băng $B_2$). Hoàn toàn khớp $100\%$!
Vậy chỉ với $4$ mẫu điện di trên, ta chốt được chắc chắn bệnh do **gene lặn nằm trên vùng không tương đồng của NST $X$**.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Điều gì xảy ra nếu trong phả hệ đó có thêm người con trai II.3 có cả 2 băng B1 và B2?"}
Nếu có một người nam bình thường (không mắc hội chứng Klinefelter) mang tới $2$ băng $B_1$ và $B_2$, thì người nam đó phải có $2$ bản sao của gene đang xét, nên loại ngay vùng không tương đồng của NST $X$ (khi đó hoặc gene nằm trên NST thường, hoặc nằm trên vùng tương đồng của $X$ và $Y$).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Xét phả hệ về hai bệnh di truyền đơn gene độc lập ở người:
- Bệnh $P$ do gene $A, a$ quy định.
- Bệnh $Q$ do gene $B, b$ quy định.

Thông tin gia đình:
- Cặp vợ chồng I.1 và I.2 đều bình thường, sinh được con gái II.1 bị bệnh $P$ (không bị $Q$) và con trai II.2 bình thường cả hai bệnh.
- Cặp vợ chồng I.3 và I.4 đều bình thường, sinh được con trai II.3 bị cả hai bệnh $P$ và $Q$, cùng con gái II.4 bình thường cả hai bệnh. (Biết I.3 không mang allele gây bệnh $Q$).
- Người II.2 kết hôn với người II.4.

Hãy xác định quy luật di truyền của cả hai bệnh $P$ và $Q$, kiểu gene có thể có của II.2 và II.4, và tính xác suất cặp vợ chồng II.2 và II.4 sinh đứa con đầu lòng là con trai **chỉ bị bệnh $P$** (không bị bệnh $Q$).

:::method-compare
::method-tab{title="Góc nhìn 1: Tách thành hai phả hệ đơn độc lập rồi nhân xác suất"}
1. **Phả hệ Bệnh $P$:**
   Cặp I.1, I.2 bình thường sinh con gái II.1 bị bệnh $P \implies$ Bệnh $P$ do **allele lặn $a$ trên NST thường**.
   - I.1 $\times$ I.2 là $Aa \times Aa \implies$ con trai bình thường II.2 có phân bố kiểu gene $\frac{1}{3}AA : \frac{2}{3}Aa$ (tỷ lệ giao tử của II.2: $\frac{2}{3}A : \frac{1}{3}a$).
   - I.3 $\times$ I.4 đều bình thường sinh con trai II.3 bị bệnh $P$ ($aa$) nên cũng là $Aa \times Aa \implies$ con gái bình thường II.4 có phân bố $\frac{1}{3}AA : \frac{2}{3}Aa$ (tỷ lệ giao tử của II.4: $\frac{2}{3}A : \frac{1}{3}a$).
   - Xác suất con đầu lòng bị bệnh $P$ ($aa$): $P(\text{bệnh } P) = \frac{1}{3} \times \frac{1}{3} = \frac{1}{9}$.
2. **Phả hệ Bệnh $Q$:**
   Cặp I.3, I.4 bình thường sinh con trai II.3 bị bệnh $Q$, nhưng đề cho **I.3 (bố) không mang allele gây bệnh $Q$** $\implies$ Bệnh $Q$ do **allele lặn $b$ nằm trên vùng không tương đồng của NST $X$** ($X^B Y \times X^B X^b$).
   - Con trai bình thường II.2 chắc chắn là $X^B Y$ (giao tử: $\frac{1}{2}X^B : \frac{1}{2}Y$).
   - Con gái bình thường II.4 sinh ra từ $X^B Y \times X^B X^b$ có phân bố $\frac{1}{2}X^B X^B : \frac{1}{2}X^B X^b$ (giao tử: $\frac{3}{4}X^B : \frac{1}{4}X^b$).
   - Xác suất sinh con **trai không bị bệnh $Q$** ($X^B Y$): $P(X^B Y) = \frac{1}{2}Y \times \frac{3}{4}X^B = \frac{3}{8}$.
3. **Nhân hai biến cố độc lập:**
   $$P(\text{trai chỉ bị } P) = \frac{1}{9} \times \frac{3}{8} = \frac{3}{72} = \frac{1}{24} \approx 4{,}17\%.$$
::
::method-tab{title="Góc nhìn 2: Kiểm tra phân bố cặp bệnh Q và lỗi quên nhân 1/2 giới tính"}
- Với bệnh $Q$ ($X^B Y \times$ II.4), rất nhiều bạn tách riêng xác suất sinh con không bệnh $Q$ ($1 - \frac{1}{2} \times \frac{1}{4} = \frac{7}{8}$) rồi nhân nhầm với $\frac{1}{2}$ giới tính thành $\frac{7}{16}$!
- Tại sao $\frac{7}{16}$ là sai? Vì trong nhóm $X^B X^-$ không hề có khả năng bị bệnh $Q$ ($100\%$ con gái bình thường), chỉ có con trai mới chia $\frac{3}{4}$ khỏe và $\frac{1}{4}$ bệnh! Do đó xác suất sinh **con trai khỏe bệnh $Q$** phải tính trực tiếp từ tổ hợp $Y \times X^B = \frac{1}{2} \times \frac{3}{4} = \frac{3}{8}$, không bao giờ lấy trung bình nhân với $1/2$.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Xác suất phả hệ kết hợp quần thể và cập nhật Bayes" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đây là dạng toán đỉnh cao nối liền Chương 4 Sinh học 12 với Định lý Bayes trong Toán học 12. Để không bao giờ bị đánh lừa, em chỉ cần phân biệt thật rạch ròi **hai tình huống hoàn toàn khác nhau**:

1. **Tình huống 1 (Tính cho 1 người con duy nhất chưa có thông tin anh chị em):**
   Các thông tin về bố và mẹ độc lập nhau, nên em tính thẳng **tỷ lệ giao tử lặn của bố** nhân với **tỷ lệ giao tử lặn của mẹ** là ra ngay xác suất sinh con bệnh $aa$. Đặc biệt chú ý khi người kết hôn từ ngoài phả hệ vào được mô tả là **"bình thường, đến từ quần thể cân bằng có tỷ lệ bệnh $q^2$"**: xác suất người đó dị hợp $Aa$ KHÔNG phải $2pq$, mà là xác suất có điều kiện trong nhóm người bình thường $A-$:
   $$P(Aa \mid A-) = \frac{2pq}{p^2 + 2pq} = \frac{2q}{1 + q}.$$

2. **Tình huống 2 (Sinh từ 2 con trở lên, HOẶC đã sinh 1 con trước rồi hỏi đứa con tiếp theo):**
   Tuyệt đối **KHÔNG được lấy $P(\text{1 con bệnh})^2$** hay giữ nguyên xác suất cũ! Vì sao? Vì hai đứa con có chung một cặp bố mẹ chưa rõ kiểu gene ($AA$ hay $Aa$). Nếu cặp vợ chồng vừa sinh được $1$ đứa con bình thường, bằng chứng đó làm tăng khả năng ít nhất một trong hai bố mẹ là $AA$ và làm giảm khả năng cả hai cùng là $Aa \times Aa$! Vì thế ta bắt buộc phải liệt kê các kịch bản kiểu gene của cặp bố mẹ rồi dùng **xác suất toàn phần và định lý Bayes** để cập nhật lại xác suất cho đứa con thứ hai.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Bệnh phenylketonuria (PKU) ở người do một allele lặn $a$ nằm trên NST thường quy định ($A$ bình thường). Trong một quần thể người đang cân bằng di truyền Hardy-Weinberg, người ta thống kê thấy tỷ lệ người bị bệnh PKU là $1/10000$ ($0{,}01\%$).
1. Tính tần số allele $a$ và tỷ lệ người lành mang gene bệnh ($Aa$) trong toàn quần thể.
2. Nếu chọn ngẫu nhiên $1$ người **bình thường** trong quần thể này, xác suất người đó mang allele gây bệnh ($Aa$) là bao nhiêu?

:::step-walkthrough
::step{number="1" title="Tính tần số allele q và p từ tỷ lệ người bệnh"}
Quần thể cân bằng nên $q^2 = \frac{1}{10000} = 0{,}0001 \implies q(a) = 0{,}01 = 1\%$, suy ra $p(A) = 1 - 0{,}01 = 0{,}99$.
Tỷ lệ người lành mang gene bệnh ($Aa$) trong toàn quần thể là $2pq = 2 \times 0{,}99 \times 0{,}01 = 0{,}0198 = 1{,}98\%$.
::
::step{number="2" title="Tính xác suất có điều kiện trong nhóm người bình thường"}
Nhóm người bình thường ($A-$) chiếm $1 - 0{,}0001 = 0{,}9999$.
Vậy xác suất một người bình thường mang kiểu gene $Aa$ là:
$$P(Aa \mid A-) = \frac{2q}{1 + q} = \frac{2 \times 0{,}01}{1 + 0{,}01} = \frac{0{,}02}{1{,}01} = \frac{2}{101} \approx 1{,}9802\%.$$
(Lưu ý khi $q$ rất nhỏ thì $\frac{2q}{1+q} \approx 2pq$, nhưng nếu $q$ lớn như $0{,}2$ thì sai khác rất đáng kể!).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Xét phả hệ một bệnh di truyền hiếm gặp do allele lặn $a$ trên NST thường quy định ($A$ bình thường). Ông I.1 và bà I.2 đều bình thường, sinh ra con gái II.1 bị bệnh và con trai II.2 bình thường. Người con trai II.2 kết hôn với cô II.3 bình thường đến từ một quần thể khác đang ở trạng thái cân bằng di truyền, trong đó tần số người mắc bệnh là $4\%$. Tính xác suất cặp vợ chồng II.2 và II.3 sinh đứa con đầu lòng bị bệnh.

:::step-walkthrough
::step{number="1" title="Tìm tỷ lệ giao tử của người chồng II.2 từ phả hệ"}
Vì I.1 và I.2 bình thường sinh con gái II.1 bệnh ($aa$) nên I.1 và I.2 đều là $Aa$.
Người chồng II.2 bình thường nên có phân bố kiểu gene $\frac{1}{3}AA : \frac{2}{3}Aa$.
Tỷ lệ giao tử của II.2: $P(a)_{\text{chồng}} = \frac{2}{3} \times \frac{1}{2} = \frac{1}{3}$ (và $P(A) = \frac{2}{3}$).
::
::step{number="2" title="Tìm tỷ lệ giao tử của người vợ II.3 từ quần thể cân bằng"}
Quần thể của II.3 có $q^2 = 0{,}04 \implies q = 0{,}2$ và $p = 0{,}8$.
Vì II.3 bình thường ($A-$), xác suất II.3 dị hợp $Aa$ là $\frac{2q}{1+q} = \frac{0{,}4}{1{,}2} = \frac{1}{3}$ (và $\frac{2}{3}AA$).
Tỷ lệ giao tử của II.3: $P(a)_{\text{vợ}} = \frac{1}{3} \times \frac{1}{2} = \frac{1}{6}$ (và $P(A) = \frac{5}{6}$).
::
::step{number="3" title="Nhân tỷ lệ giao tử cho đứa con đầu lòng"}
Xác suất đứa con đầu lòng bị bệnh ($aa$) là:
$$P(\text{con 1 bệnh}) = \frac{1}{3} \times \frac{1}{6} = \frac{1}{18} \approx 5{,}56\%.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề đổi câu hỏi thành 'Xác suất cặp II.2 và II.3 sinh 2 con ĐỀU bị bệnh' thì kết quả có phải $(1/18)^2 = 1/324$ không?"}
Tuyệt đối **KHÔNG**! Để sinh được 2 con cùng bị bệnh, bắt buộc cả II.2 và II.3 phải cùng có kiểu gene $Aa$ (xác suất tiên nghiệm của cặp này là $\frac{2}{3} \times \frac{1}{3} = \frac{2}{9}$). Khi đã cố định cặp $Aa \times Aa$, xác suất sinh $2$ con đều bệnh là $\left(\frac{1}{4}\right)^2 = \frac{1}{16}$. Vậy xác suất đúng là $\frac{2}{9} \times \frac{1}{16} = \frac{1}{72}$ (lớn gấp $4{,}5$ lần con số sai $\frac{1}{324}$!).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Giữ nguyên giả thiết của Ví dụ 2 (II.2 là $\frac{1}{3}AA : \frac{2}{3}Aa$; II.3 bình thường đến từ quần thể cân bằng có $4\%$ người bị bệnh, tức phân bố $\frac{2}{3}AA : \frac{1}{3}Aa$). Giả sử cặp vợ chồng II.2 và II.3 **đã sinh 1 đứa con đầu lòng bình thường**. Hỏi xác suất đứa con thứ hai của họ bị bệnh là bao nhiêu (làm tròn đến 2 chữ số thập phân theo phần trăm)?

:::method-compare
::method-tab{title="Góc nhìn 1: Tách hai giả thuyết cặp bố mẹ + Định lý Bayes"}
Chỉ khi cả hai vợ chồng đều là $Aa$ thì mới có cơ hội sinh con bệnh. Vì vậy ta chia không gian kiểu gene của cặp $(II.2, II.3)$ thành đúng $2$ biến cố xung khắc:
- Biến cố $H_1$ (cả hai đều dị hợp $Aa \times Aa$): xác suất tiên nghiệm $P(H_1) = \frac{2}{3} \times \frac{1}{3} = \frac{2}{9}$.
- Biến cố $H_0$ (ít nhất một người là $AA$): $P(H_0) = 1 - \frac{2}{9} = \frac{7}{9}$.

Gọi $E$ là biến cố "đứa con đầu lòng bình thường":
- Nếu rơi vào $H_1$ ($Aa \times Aa$): $P(E \mid H_1) = \frac{3}{4}$.
- Nếu rơi vào $H_0$ (có ít nhất một $AA$): $P(E \mid H_0) = 1$.

Cập nhật xác suất hậu nghiệm theo Định lý Bayes:
$$P(H_1 \mid E) = \frac{P(H_1) \cdot P(E \mid H_1)}{P(H_1) \cdot P(E \mid H_1) + P(H_0) \cdot P(E \mid H_0)} = \frac{\frac{2}{9} \cdot \frac{3}{4}}{\frac{2}{9} \cdot \frac{3}{4} + \frac{7}{9} \cdot 1} = \frac{\frac{6}{36}}{\frac{6}{36} + \frac{28}{36}} = \frac{6}{34} = \frac{3}{17}.$$

Khi cặp vợ chồng đã qua bộ lọc "con 1 khỏe", khả năng họ cùng là $Aa \times Aa$ giảm từ $\frac{2}{9} \approx 22{,}22\%$ xuống còn $\frac{3}{17} \approx 17{,}65\%$.
Vậy xác suất đứa con thứ hai bị bệnh là:
$$P(\text{con 2 bệnh} \mid E) = \frac{3}{17} \times \frac{1}{4} = \frac{3}{68} \approx 4{,}41\%.$$
::
::method-tab{title="Góc nhìn 2: Tỷ số hai xác suất không điều kiện + Kiểm tra trực giác"}
Dùng trực tiếp định nghĩa xác suất có điều kiện $P(B \mid A) = \frac{P(A \cap B)}{P(A)}$:
- $P(\text{con 1 khỏe}) = 1 - P(\text{con 1 bệnh}) = 1 - \frac{1}{18} = \frac{17}{18}$ (lấy ngay kết quả $\frac{1}{18}$ từ Ví dụ 2!).
- $P(\text{con 1 khỏe VÀ con 2 bệnh}) = P(H_1) \times \frac{3}{4} \times \frac{1}{4} = \frac{2}{9} \times \frac{3}{16} = \frac{1}{24}$.
Chia hai phân số đó cho nhau:
$$P(\text{con 2 bệnh} \mid \text{con 1 khỏe}) = \frac{1/24}{17/18} = \frac{18}{24 \times 17} = \frac{3}{4 \times 17} = \frac{3}{68} \approx 4{,}41\%.$$
Kiểm tra trực giác 3 giây: ban đầu xác suất là $\frac{1}{18} \approx 5{,}56\%$; sau khi sinh 1 con khỏe mạnh, xác suất sinh con bệnh phải **giảm xuống** nhưng vẫn dương ($0 < 4{,}41\% < 5{,}56\%$). Kết quả khớp hoàn toàn!
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Rất nhiều thí sinh học lực khá vẫn mất điểm ở câu phả hệ 1,0 điểm vì một trong bốn thói quen suy luận vội dưới đây. Em hãy kiểm tra kỹ lại trước khi nộp bài:

::trap-alert{title="Vướng 1: Mắc lỗi 'độc lập giả' khi tính xác suất sinh 2 con trở lên"}
Khi kiểu gene bố mẹ chỉ mới biết dưới dạng xác suất (ví dụ chồng $\frac{1}{3}AA : \frac{2}{3}Aa$), các lần sinh con **không độc lập với nhau**. Tuyệt đối không lấy $P(\text{1 con bệnh})^2$ để tính cho $2$ con cùng bị bệnh, và cũng không giữ nguyên $P(\text{con 1 bệnh})$ cho đứa con thứ hai nếu đã biết đứa con đầu khỏe hay bệnh. Cách tự gỡ: hễ đề hỏi **từ 2 con trở lên** hoặc hỏi **đứa con sau khi đã biết đứa trước**, lập tức chia trường hợp cặp kiểu gene bố mẹ ($Aa \times Aa$ so với các cặp có $AA$).
::

::trap-alert{title="Vướng 2: Quên mẫu số (1 + q) khi lấy người bình thường từ quần thể cân bằng"}
Một người bình thường đến từ quần thể cân bằng có $q = 0{,}2$: xác suất người đó dị hợp $Aa$ không phải $2pq = 0{,}32$, mà là $\frac{2pq}{p^2 + 2pq} = \frac{2q}{1+q} = \frac{1}{3}$. Quên bỏ nhóm $aa$ khỏi mẫu số khiến kết quả lệch ngay từ bước đầu.
::

::trap-alert{title="Vướng 3: Tưởng ngẫu phối 1 thế hệ là cân bằng ngay dù 2 giới lệch tần số"}
Nếu thế hệ $P$ có giới đực $100\%\,AA$ và giới cái $100\%\,aa$ ngẫu phối, thì $F_1$ thu được $100\%\,Aa$ (chưa cân bằng Hardy-Weinberg!), phải sang **$F_2$** mới ra $0{,}25\,AA : 0{,}5\,Aa : 0{,}25\,aa$. Còn nếu gene nằm trên **NST $X$** và hai giới khác tần số ban đầu, quần thể thậm chí phải mất nhiều thế hệ dao động mới tiến tới tần số cân bằng $\frac{2p_{\text{cái}} + p_{\text{đực}}}{3}$.
::

::trap-alert{title="Vướng 4: Thấy phả hệ không có 'bố mẹ khỏe sinh con bệnh' liền kết luận loại gene lặn"}
Trên một phả hệ nhỏ chỉ có $7$ hoặc $8$ người, việc không bắt gặp bộ ba "bố mẹ bình thường sinh con bệnh" có thể chỉ do ngẫu nhiên ít con, hoàn toàn chưa đủ căn cứ để bác bỏ quy luật gene lặn. Chỉ được phép loại bỏ một quy luật khi tìm thấy **mâu thuẫn logic không thể giải thích** (ví dụ bệnh lặn trên $X$ nhưng bố bình thường lại sinh con gái bị bệnh).
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi xây dựng sơ đồ phả hệ y khoa chuẩn, tích hợp băng điện di DNA và phòng thí nghiệm di truyền quần thể cho Chương 4 Sinh học 12.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (bảng tóm tắt bệnh di truyền người, bảng đối chiếu quy tắc loại trừ phả hệ, `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`), custom LaTeX trong `StemMarkdownRenderer.tsx`, và `BarModelManipulative` (tạm minh họa tỷ lệ $\frac{1}{3}AA : \frac{2}{3}Aa$).
- **Khoảng trống nghiêm trọng của renderer hiện tại:**
  - `bio-diagram` dạng `pedigree` (`packages/domain/src/stem-blocks.ts` dòng 95 đến 113; `StemMarkdownRenderer.tsx` dòng 2731 đến 2769) mới chỉ đặt rời rạc hình vuông/hình tròn theo tọa độ cố định `cx = 50 + index * 70`, `cy = 30 + (generation - 1) * 45` trong `viewBox="0 0 320 120"`: chưa có đường hôn nhân, đường nối bố mẹ và con cái, phân tách 2 bệnh (tô nửa trái/phải), hình thoi giới tính chưa xác định (`?`), và bị tràn lề từ người thứ 5 hoặc thế hệ thứ 3.
- **Khối cần xây mới hoặc nâng cấp (kèm JSON fence đề xuất):**

**1. Nâng cấp triệt để `bio-diagram` cho `diagramKind: "pedigree"` chuẩn y khoa (Ưu tiên P0)**

````markdown
```bio-diagram
{
  "_tag": "bio-diagram",
  "diagramKind": "pedigree",
  "traits": [
    { "id": "P", "label": "Bệnh P (tô nửa trái)", "fillMode": "left_half" },
    { "id": "Q", "label": "Bệnh Q (tô nửa phải)", "fillMode": "right_half" }
  ],
  "individuals": [
    { "id": "I-1", "gen": 1, "sex": "male", "affectedTraits": [], "genotypeHint": "Aa X^B Y" },
    { "id": "I-2", "gen": 1, "sex": "female", "affectedTraits": [], "genotypeHint": "Aa X^B X^b" },
    { "id": "II-1", "gen": 2, "sex": "female", "affectedTraits": ["P"], "genotypeHint": "aa X^B X^-" },
    { "id": "II-2", "gen": 2, "sex": "male", "affectedTraits": ["Q"], "genotypeHint": "A- X^b Y" },
    { "id": "II-3", "gen": 2, "sex": "female", "affectedTraits": [], "externalPopulation": "HW: q_P = 0.2" },
    { "id": "III-1", "gen": 3, "sex": "unknown", "affectedTraits": [], "label": "?" }
  ],
  "marriages": [
    { "id": "M1", "partners": ["I-1", "I-2"], "children": ["II-1", "II-2"] },
    { "id": "M2", "partners": ["II-2", "II-3"], "children": ["III-1"] }
  ],
  "interactiveGenotypeReveal": true
}
```
````

**2. Khối kết hợp Phả hệ và Điện di gel `bio-pedigree-gel` (Ưu tiên P1) và Interactive Lab `PopulationGeneticsSandboxManipulative` (Ưu tiên P1)**

Đồng bộ mã cá nhân (`I-1, I-2, II-1, II-2`) giữa cây phả hệ và giếng gel điện di DNA; mở rộng phòng thí nghiệm quần thể hỗ trợ tự thụ phấn, Hardy-Weinberg, chọn lọc loại bỏ $aa$ ($q_n = \frac{q_0}{1+nq_0}$) và dao động tần số trên NST $X$.

### Liên kết đề thi và bộ tham số sinh đề tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 | Phần I (2 đến 3 câu $p, q$, tự thụ phấn, bệnh di truyền người và sàng lọc); Phần II (1 câu 1,0 điểm về phả hệ kết hợp băng điện di DNA hoặc 2 bệnh + quần thể cân bằng); Phần III (tính xác suất sinh con hoặc số người biết chắc kiểu gene) | NB đến VDC | Cơ chế biến đổi tần số allele trong Tiến hóa (`bio-12-05`) |
| ĐGNL HSA và V-ACT | Ngữ cảnh tư vấn di truyền thực tế (Thalassemia, máu khó đông, nhóm máu ABO cấp cứu) kèm tính xác suất nhanh | TH đến VD | Đọc bảng biểu thực nghiệm |
| ĐGTD TSA | Bài toán lặp định lượng ($q_n = \frac{q_0}{1+nq_0}$ hoặc dao động tần số allele trên NST $X$ qua $F_1, F_2, F_3$) | VD đến VDC | Xác suất có điều kiện và Bayes Toán 12 |

- **Bộ tham số sinh đề tương tự (Similar Exercises Engine):**
  1. **Quần thể tự thụ phấn và chọn lọc:** Thay đổi $(x, y, z)$, số thế hệ $n \in \{1, 2, 3, 4\}$, bật/tắt điều kiện $aa$ bất thụ hoặc chết phôi.
  2. **Quần thể Hardy-Weinberg đa allele (ABO) và NST $X$:** Đổi tỷ lệ nhóm máu O ($\in \{4\%, 9\%, 16\%, 25\%, 36\%\}$) và nhóm máu A để tạo nghiệm $p, q, r$ đẹp.
  3. **Khung phả hệ 3 thế hệ (10 đến 14 cá nhân):** Tham số hóa quy luật bệnh 1, bệnh 2, tỷ lệ bệnh người ngoài ($q \in \{0{,}1; 0{,}2; 0{,}05\}$) và xoay giữa 5 mục tiêu hỏi (đếm người chắc kiểu gene, sinh 1 con, sinh 2 con, xác suất Bayes).
  4. **Phả hệ gắn dữ liệu điện di DNA:** Sinh ma trận số băng (1 băng lớn / 1 băng nhỏ / 2 băng) khớp với quy luật ẩn (lặn thường so với lặn trên $X$).

### Điểm mù kỹ thuật cần lưu ý

1. **Hiển thị phả hệ 2 bệnh trên màn hình 375px:** Cây phả hệ 12 đến 16 người sẽ bị thu nhỏ khó nhìn; `bio-diagram` dạng `pedigree` cần có nút phóng to toàn màn hình và bộ lọc nhanh "Chỉ xem Bệnh P / Chỉ xem Bệnh Q / Xem cả 2".
2. **Kết nối tường minh với Định lý Bayes của Toán 12 (`math-12`):** Giải thích bài toán sinh 2 con hoặc cập nhật con thứ hai bằng đúng ngôn ngữ xác suất có điều kiện giúp học sinh hiểu gốc thay vì nhớ mẹo rời rạc.
3. **Chuẩn hóa dạng bài "Phả hệ + Điện di gel DNA":** Tài liệu cũ gần như thiếu hoàn toàn dữ liệu phân tử trong phả hệ, trong khi đề THPT 2025 xem đây là hướng phân loại trọng tâm.
4. **Đảm bảo khả năng tiếp cận cho người khiếm khuyết thị giác màu (colorblind accessibility):** Phân biệt Bệnh P và Bệnh Q trên phả hệ bằng hình học và họa tiết (nửa trái tô đặc so với nửa phải gạch chéo) thay vì chỉ dùng màu đỏ và xanh lá.
5. **Bồi dưỡng tư duy phản chứng thay vì đoán mò:** Huấn luyện học sinh chỉ loại một quy luật phả hệ khi chỉ ra được mâu thuẫn bắt buộc, không loại chỉ vì "thiếu dấu hiệu đặc trưng".
6. **Gắn tình huống đạo đức sinh học và y tế cộng đồng:** Lồng ghép bối cảnh tư vấn tiền hôn nhân (như Thalassemia, PKU) và phân biệt liệu pháp gene tế bào soma với chỉnh sửa tế bào mầm để phù hợp định hướng phẩm chất GDPT 2018.
