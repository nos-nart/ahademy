---
topicId: bio-12-03
subject: biology
grade: 12
chapterNumber: 3
title: "Các quy luật di truyền"
gdpt2018Textbooks:
  - "Kết nối tri thức với cuộc sống (KNTT)"
  - "Chân trời sáng tạo (CTST)"
  - "Cánh diều (CD)"
examWeight:
  thptQuocGia2025: "20% đến 25% (Trọng số cao nhất đề thi: Phần I từ 3 đến 4 câu, Phần II thường có 1 câu 4 ý lai 2 đến 3 tính trạng hoặc liên kết hoán vị, Phần III từ 1 đến 2 câu)"
  dgnl: "Rất cao (HSA, V-ACT và TSA kiểm tra mạnh tư duy suy luận quy luật từ bảng tỷ lệ đời con, tương tác gene và liên kết giới tính)"
estimatedStudyHours: 18
prerequisites:
  - bio-10-03
  - bio-12-01
  - bio-12-02
unlocks:
  - bio-12-04
  - bio-12-05
---

# Chương 3: Các quy luật di truyền

## 1. Bắt đầu nhẹ nhàng: Mọi quy luật đều chỉ hỏi "gene nằm ở hộp nào"

Đây là chương có trọng số điểm lớn nhất của Sinh học 12, nên nhiều bạn mới nhìn thấy tỷ lệ $9:7$, $12:3:1$, hoán vị $f$, $X^A X^a$ hay di truyền ngoài nhân là cảm thấy như đứng giữa mê cung công thức. Thực ra, toàn bộ các quy luật di truyền chỉ xoay quanh đúng hai câu hỏi cực kỳ đơn giản: **các gene nằm ở những chiếc hộp nào trong tế bào, và sản phẩm của chúng có bắt tay nhau làm chung một việc không?**

Hãy hình dung mỗi cặp nhiễm sắc thể tương đồng là một chiếc hộp:
- Nếu hai gene nằm ở **hai chiếc hộp khác nhau**, việc rút một lá bài ở hộp 1 hoàn toàn không dính dáng gì đến hộp 2. Muốn tìm xác suất cả hai tính trạng cùng xảy ra, em chỉ việc nhân xác suất của từng hộp lại với nhau (đó là **phân li độc lập của Mendel**).
- Nếu hai gene bị nhốt **chung trong một chiếc hộp** (cùng một cặp NST), chúng thường đi cùng nhau thành một gói (**liên kết gene của Morgan**), trừ khi hai sợi NST quấn vào nhau và đổi chỗ một đoạn ở kỳ đầu giảm phân I với tần số $f \le 50\%$ (**hoán vị gene**).
- Nếu chiếc hộp đó là **cặp NST giới tính ($XY$ hoặc $ZW$)**, con đực và con cái nhận số bản sao hộp khác nhau nên tỷ lệ kiểu hình sẽ lệch nhau giữa hai giới (**liên kết giới tính**). Còn nếu gene nằm ngoài nhân (trong **ti thể hoặc lục lạp**), tinh trùng hầu như không mang theo tế bào chất nên đời con chỉ thừa hưởng bản sao từ tế bào chất của trứng mẹ (**di truyền ngoài nhân của Correns**).
- Cuối cùng, kể cả khi các gene nằm ở các hộp riêng biệt, sản phẩm protein (enzyme) của chúng vẫn có thể phối hợp trong cùng một dây chuyền sản xuất sắc tố. Khi hai enzyme cùng cần thiết cho một màu hoa hoặc một enzyme át chế enzyme kia, các tỷ lệ $9:3:3:1$ quen thuộc sẽ gộp ô lại thành $9:7$, $9:6:1$, $12:3:1$ hay phổ biến thiên liên tục như màu da, chiều cao (**tương tác giữa sản phẩm của các gene không allele**).

Chỉ cần nắm đúng bản đồ chiếc hộp này, em sẽ không bao giờ phải học thuộc lòng mù quáng từng tỷ lệ nữa, mà tự đọc ra quy luật từ mọi bảng số liệu đời con.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách GDPT 2018 đều thống nhất mở rộng học thuyết Mendel và gắn quy luật di truyền với cơ chế NST và thực tiễn chọn giống:

- **Kết nối tri thức (KNTT):** Nhấn mạnh cách diễn đạt chuẩn sinh học hiện đại là "tương tác giữa sản phẩm của các gene không allele" (protein/enzyme phối hợp trong con đường chuyển hóa, không phải các đoạn DNA chạm trực tiếp vào nhau); trình bày nguyên lý lập bản đồ di truyền bằng đơn vị centiMorgan ($1\%$ hoán vị $= 1\text{ cM}$) và tách riêng bài tương tác kiểu gene với môi trường, thành tựu chọn giống (ưu thế lai, giống lúa ST25).
- **Chân trời sáng tạo (CTST):** Phân loại tương tác thành nhóm tương tác gián tiếp (con đường chuyển hóa tạo $9:7, 9:6:1, 9:3:4, 12:3:1$) và tương tác trực tiếp/cộng gộp; đưa ví dụ lập bản đồ 3 điểm trên NST, giải thích cấu trúc chiasma khi trao đổi chéo và thiết kế thí nghiệm xác định mức phản ứng trên dòng thuần hoặc cá thể sinh sản vô tính.
- **Cánh diều (CD):** Gộp trội không hoàn toàn, đồng trội, gene đa allele, tương tác gene và gene đa hiệu vào mạch "Mở rộng học thuyết Mendel"; làm rõ dấu hiệu tách biệt liên kết hoàn toàn với hoán vị gene qua phép lai phân tích và giải thích vì sao $f \le 50\%$, đồng thời liên hệ mức phản ứng rộng/hẹp với kỹ thuật canh tác.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi tab bên dưới, em hãy tập thói quen **tách riêng từng tính trạng** trước khi ghép chúng lại. Khi đi hết 4 thẻ dạng bài từ dễ đến khó, ngay cả câu lai 3 cặp gene vừa tương tác vừa hoán vị cũng sẽ trở nên hoàn toàn có thể kiểm soát.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Quy luật phân li, phân li độc lập và mở rộng Mendel" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Mọi bài toán phân li độc lập nhiều cặp gene đều dựa trên một nguyên tắc vàng: **tính trạng độc lập thì xác suất nhân nhau**. Nếu $F_1$ có $2$ cặp tính trạng phân li độc lập với tỷ lệ riêng của tính trạng thứ nhất là $(3:1)$ và tính trạng thứ hai là $(1:1)$, tỷ lệ kiểu hình chung của đời con bắt buộc phải là khai triển tích $(3:1)(1:1) = 3:3:1:1$. Nhìn ngược lại, nếu đề cho bảng tỷ lệ chung phức tạp, em chỉ cần cộng dồn theo từng tính trạng riêng lẻ rồi kiểm tra xem tích các tỷ lệ riêng có bằng đúng tỷ lệ chung của đề hay không.

Đối với các mở rộng của Mendel trên $1$ locus:
- **Gene đa allele** (như hệ nhóm máu ABO có $3$ allele $I^A, I^B, I^O$): một cá thể lưỡng bội vẫn chỉ mang tối đa $2$ bản sao allele. Với $r$ allele khác nhau trên NST thường, ta có $r$ kiểu gene đồng hợp và $C_r^2 = \frac{r(r-1)}{2}$ kiểu gene dị hợp, tổng cộng $\frac{r(r+1)}{2}$ kiểu gene.
- **Đồng trội và trội không hoàn toàn:** Không che lấp nhau hoàn toàn ở thể dị hợp, nên phép lai $Aa \times Aa$ cho tỷ lệ kiểu hình đúng bằng tỷ lệ kiểu gene $1:2:1$ (thay vì $3:1$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Ở người, nhóm máu hệ ABO do một gene có $3$ allele quy định ($I^A$ và $I^B$ đồng trội với nhau và cùng trội hoàn toàn so với $I^O$).
1. Tính số kiểu gene tối đa về hệ nhóm máu ABO trong quần thể người.
2. Một cặp vợ chồng đều có nhóm máu A và B sinh được người con đầu lòng có nhóm máu O. Tính xác suất để người con thứ hai của họ có nhóm máu AB.

:::step-walkthrough
::step{number="1" title="Đếm số kiểu gene của gene có 3 allele"}
Với $r = 3$ allele trên NST thường, số kiểu gene tối đa là $\frac{3 \times 4}{2} = 6$ kiểu gene (gồm $3$ đồng hợp $I^A I^A, I^B I^B, I^O I^O$ và $3$ dị hợp $I^A I^B, I^A I^O, I^B I^O$).
::
::step{number="2" title="Xác định kiểu gene bố mẹ từ dữ kiện con nhóm máu O"}
Con nhóm máu O ($I^O I^O$) bắt buộc nhận một $I^O$ từ bố và một $I^O$ từ mẹ. Vì bố mẹ mang nhóm máu A và B nên kiểu gene chắc chắn của họ là $I^A I^O \times I^B I^O$.
Phép lai này cho đời con $\frac{1}{4}I^A I^B : \frac{1}{4}I^A I^O : \frac{1}{4}I^B I^O : \frac{1}{4}I^O I^O$.
Vậy xác suất người con thứ hai có nhóm máu AB ($I^A I^B$) là $\frac{1}{4} = 25\%$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Ở một loài thực vật, xét $2$ cặp gene phân li độc lập quy định $2$ tính trạng: allele $A$ quy định thân cao trội hoàn toàn so với $a$ quy định thân thấp; allele $B$ quy định hoa đỏ trội không hoàn toàn so với $b$ quy định hoa trắng ($Bb$ cho hoa hồng). Cho cây thân cao, hoa hồng dị hợp hai cặp gene tự thụ phấn thu được $F_1$. Hãy xác định số loại kiểu hình ở $F_1$ và tỷ lệ cây thân cao, hoa hồng trong tổng số cây $F_1$.

:::step-walkthrough
::step{number="1" title="Tách riêng từng cặp gene để tính phân bố đời con"}
Phép lai là $AaBb \times AaBb$ (phân li độc lập):
- Cặp $Aa \times Aa$: cho $2$ loại kiểu hình với tỷ lệ $\frac{3}{4}$ thân cao ($A-$) : $\frac{1}{4}$ thân thấp ($aa$).
- Cặp $Bb \times Bb$ (trội không hoàn toàn): cho $3$ loại kiểu hình với tỷ lệ $\frac{1}{4}$ hoa đỏ ($BB$) : $\frac{2}{4}$ hoa hồng ($Bb$) : $\frac{1}{4}$ hoa trắng ($bb$).
::
::step{number="2" title="Nhân xác suất các cặp độc lập"}
Số loại kiểu hình ở $F_1$ là $2 \times 3 = 6$ loại kiểu hình.
Tỷ lệ cây thân cao, hoa hồng ($A-Bb$) ở $F_1$ là:
$$\frac{3}{4} \times \frac{2}{4} = \frac{6}{16} = \frac{3}{8} = 37{,}5\%.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tỷ lệ kiểu hình chung của cả phép lai này bằng bao nhiêu?"}
Khai triển tích $(3:1)(1:2:1)$ ta thu được $6$ kiểu hình theo tỷ lệ $3 : 6 : 3 : 1 : 2 : 1$ (tổng $16$ phần).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Ở một loài thực vật tự thụ phấn, xét $4$ cặp gene phân li độc lập $Aa, Bb, Dd, Ee$, mỗi gene quy định một tính trạng và allele trội là trội hoàn toàn. Cho cây dị hợp tất cả $4$ cặp gene ($AaBbDdEe$) tự thụ phấn thu được $F_1$.
1. Tính tỷ lệ cây ở $F_1$ có kiểu hình gồm đúng $3$ tính trạng trội và $1$ tính trạng lặn.
2. Tính xác suất để một cây $F_1$ bất kỳ mang **đúng $4$ allele trội** trong kiểu gene.

:::method-compare
::method-tab{title="Góc nhìn 1: Tổ hợp chọn cặp tính trạng và chọn vị trí allele"}
1. **Tính tỷ lệ kiểu hình gồm $3$ trội, $1$ lặn:**
   Ở mỗi cặp tự thụ phấn, xác suất ra kiểu hình trội là $\frac{3}{4}$, kiểu hình lặn là $\frac{1}{4}$.
   Để có $3$ tính trạng trội và $1$ tính trạng lặn, có $C_4^1 = 4$ cách chọn xem cặp nào biểu hiện lặn (cặp $a$, cặp $b$, cặp $d$, hay cặp $e$).
   Vậy xác suất là:
   $$C_4^1 \cdot \left(\frac{3}{4}\right)^3 \cdot \left(\frac{1}{4}\right)^1 = 4 \cdot \frac{27}{64} \cdot \frac{1}{4} = \frac{27}{64} \approx 42{,}19\%.$$
2. **Tính tỷ lệ cá thể mang đúng $4$ allele trội:**
   Mỗi cơ thể $F_1$ nhận $4$ allele ngẫu nhiên từ bố (mỗi cặp cho trội hoặc lặn với xác suất $\frac{1}{2}$) và $4$ allele ngẫu nhiên từ mẹ (cũng độc lập với xác suất $\frac{1}{2}$), tức tổng cộng rút $8$ vị trí allele độc lập.
   Xác suất chọn đúng $4$ vị trí là allele trội trong $8$ vị trí là:
   $$\frac{C_8^4}{2^8} = \frac{70}{256} = \frac{35}{128} \approx 27{,}34\%.$$
::
::method-tab{title="Góc nhìn 2: Kiểm chứng qua phân bố nhị thức"}
Tổng số tổ hợp giao tử khi tự thụ phấn $4$ cặp dị hợp là $4^4 = 256$.
Để đếm số kiểu gene tạo đúng $4$ allele trội mà không quên, có thể chia theo phân bố allele trội trên $4$ cặp $(k_1, k_2, k_3, k_4)$ với $k_i \in \{0, 1, 2\}$ (hệ số tương ứng $1, 2, 1$):
- $(2, 2, 0, 0)$: có $C_4^2 = 6$ hoán vị, mỗi hoán vị có $1 \times 1 \times 1 \times 1 = 1$ cách $\implies 6$ tổ hợp.
- $(2, 1, 1, 0)$: có $4 \times C_3^2 = 12$ hoán vị, mỗi hoán vị có $1 \times 2 \times 2 \times 1 = 4$ cách $\implies 48$ tổ hợp.
- $(1, 1, 1, 1)$: có $1$ hoán vị, số cách là $2^4 = 16$ tổ hợp.
Tổng số tổ hợp: $6 + 48 + 16 = 70$ trên $256$, đúng bằng $\frac{35}{128}$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Tương tác giữa sản phẩm của các gene không allele" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng học vẹt bảng tên tương tác và các con số $9:7, 9:3:4, 12:3:1, 13:3, 15:1$. Hãy vẽ trong đầu **một dây chuyền nhà máy hóa chất 2 công đoạn**:
$$\text{Chất đầu (Trắng)} \xrightarrow{\text{Enzyme A}} \text{Chất trung gian} \xrightarrow{\text{Enzyme B}} \text{Sản phẩm cuối (Đỏ)}$$

Từ đúng sơ đồ 2 mũi tên này, mọi tỷ lệ của phép lai $AaBb \times AaBb$ ($9\ A-B- : 3\ A-bb : 3\ aaB- : 1\ aabb$) tự động hiện ra:
- Nếu chất đầu lẫn chất trung gian đều **không màu (trắng)**, chỉ có sản phẩm cuối mới đỏ $\implies$ phải có cả $A$ lẫn $B$ ($9\ A-B-$) mới ra hoa đỏ, cả $3$ nhóm còn lại ($3 + 3 + 1 = 7$) đều trắng $\implies$ tỷ lệ **$9:7$** (lai phân tích $AaBb \times aabb$ cho $1:3$).
- Nếu chất trung gian đã có màu **vàng**, còn thiếu A thì kẹt ở chất đầu màu trắng $\implies$ $9\ A-B-$ đỏ, $3\ A-bb$ vàng, còn $3\ aaB-$ và $1\ aabb$ kẹt ngay cửa 1 nên đều trắng $\implies$ tỷ lệ **$9:3:4$** (át chế lặn).
- Nếu có một enzyme ức chế $I$ làm tắt hoàn toàn việc tạo màu (chỉ không có $I$ và có enzyme tạo màu $B$ mới có màu) $\implies$ $9\ I-B-$, $3\ I-bb$, $1\ iibb$ đều không màu ($13$), chỉ $3\ iiB-$ có màu $\implies$ tỷ lệ **$13:3$**.
- Nếu chỉ cần có mặt **ít nhất một allele trội bất kỳ** (sản phẩm $A$ và $B$ thay thế được cho nhau) là tạo kiểu hình trội $\implies$ $9 + 3 + 3 = 15$ trội, chỉ $1\ aabb$ lặn $\implies$ tỷ lệ **$15:1$**. Còn nếu nhiều cặp gene đóng góp **cộng dồn lượng sản phẩm ngang nhau** (như màu hạt lúa mì hay chiều cao cây), kiểu hình sẽ chia lớp theo đúng **số lượng allele trội** trong kiểu gene ($0, 1, 2, 3, 4 \dots$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Ở một loài hoa, màu hoa hình thành theo sơ đồ chuyển hóa sau:
$$\text{Chất trắng 1} \xrightarrow{\text{Enzyme A}} \text{Chất trắng 2} \xrightarrow{\text{Enzyme B}} \text{Sắc tố đỏ}$$
Biết hai cặp gene $A, a$ và $B, b$ phân li độc lập; các allele trội $A, B$ tổng hợp được enzyme có hoạt tính, còn các allele lặn $a, b$ mất chức năng. Cho cây hoa đỏ dị hợp hai cặp gene $AaBb$ tự thụ phấn thu được $F_1$. Xác định tỷ lệ kiểu hình ở $F_1$ và tỷ lệ cây hoa đỏ thuần chủng trong tổng số cây hoa đỏ ở $F_1$.

:::step-walkthrough
::step{number="1" title="Đọc quy ước kiểu gene và kiểu hình từ sơ đồ chuyển hóa"}
Để ra được sắc tố đỏ ở bước cuối cùng, tế bào bắt buộc phải có đồng thời cả Enzyme A và Enzyme B, tức kiểu gene phải là $A-B-$. Mọi kiểu gene thiếu $A$ hoặc thiếu $B$ ($A-bb, aaB-, aabb$) đều chỉ tạo chất trắng 1 hoặc chất trắng 2 nên cho hoa trắng.
::
::step{number="2" title="Tính tỷ lệ F1 và tỷ lệ thuần chủng trong nhóm hoa đỏ"}
Phép lai $AaBb \times AaBb$ cho:
- Hoa đỏ ($A-B-$) = $\frac{3}{4} \times \frac{3}{4} = \frac{9}{16}$.
- Hoa trắng ($A-bb + aaB- + aabb$) = $1 - \frac{9}{16} = \frac{7}{16}$ (tỷ lệ $9:7$).
Cây hoa đỏ thuần chủng là $AABB$ chiếm $\frac{1}{4} \times \frac{1}{4} = \frac{1}{16}$ trên toàn $F_1$. Do đó trong số cây hoa đỏ $F_1$, cây thuần chủng chiếm $\frac{1/16}{9/16} = \frac{1}{9}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Ở một loài thực vật, chiều cao cây do $3$ cặp gene không allele ($Aa, Bb, Dd$) phân li độc lập tương tác cộng gộp quy định. Cây đồng hợp lặn $aabbdd$ cao $100\text{ cm}$; cứ có thêm $1$ allele trội bất kỳ trong kiểu gene thì cây cao thêm $10\text{ cm}$. Cho hai cây đều dị hợp $3$ cặp gene ($AaBbDd$) giao phấn với nhau thu được $F_1$.
1. Có bao nhiêu lớp kiểu hình chiều cao khác nhau ở $F_1$?
2. Xác định tỷ lệ cây có chiều cao $130\text{ cm}$ ở $F_1$.

:::step-walkthrough
::step{number="1" title="Đếm số lớp kiểu hình dựa theo số allele trội"}
Với $3$ cặp gene ($6$ vị trí allele), một cá thể ở $F_1$ có thể chứa từ $0$ đến $6$ allele trội (tương ứng chiều cao từ $100\text{ cm}$ đến $160\text{ cm}$).
Vậy số lớp kiểu hình khác nhau ở $F_1$ là $6 + 1 = 7$ lớp ($2n + 1 = 7$).
::
::step{number="2" title="Tính tỷ lệ cây cao 130 cm"}
Cây cao $130\text{ cm}$ ứng với kiểu gene có $\frac{130 - 100}{10} = 3$ allele trội trong $6$ vị trí allele.
Áp dụng công thức phân bố tổ hợp cho $n = 3$ cặp dị hợp:
$$P(3\text{ allele trội}) = \frac{C_6^3}{4^3} = \frac{20}{64} = \frac{5}{16} = 31{,}25\%.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Có bao nhiêu kiểu gene khác nhau quy định chiều cao 130 cm?"}
Có $3$ kiểu hình thức phân bố $3$ allele trội vào $3$ cặp gene: $(2, 1, 0)$ với $6$ hoán vị (ví dụ $AABbdd$, $AaBBdd$...) và $(1, 1, 1)$ với $1$ kiểu gene ($AaBbDd$). Tổng cộng có $6 + 1 = 7$ kiểu gene khác nhau cùng cao $130\text{ cm}$!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Màu lông ở một loài chuột do hai cặp gene phân li độc lập $A, a$ và $B, b$ tương tác quy định theo con đường sinh hóa:
- Allele $A$ tổng hợp enzyme A chuyển tiền chất không màu thành sắc tố đen; $a$ không tạo enzyme A (chuột bị bạch tạng, lông trắng hoàn toàn).
- Allele $B$ tổng hợp enzyme B chuyển hóa thêm làm hạt sắc tố đen xếp phân dải thành lông xám (nếu không có $B$, kiểu gene $A-bb$ giữ nguyên lông đen; nếu là $aa$ thì không có sắc tố đen để phân dải nên cả $aaB-$ lẫn $aabb$ đều lông trắng).

Cho chuột đực lông xám dị hợp $2$ cặp gene giao phối với chuột cái lông đen có kiểu gene dị hợp thu được $F_1$.
1. Xác định tỷ lệ kiểu hình ở $F_1$.
2. Nếu bắt ngẫu nhiên $1$ con chuột lông trắng ở $F_1$, xác suất con đó mang ít nhất $1$ allele $B$ bằng bao nhiêu?

:::method-compare
::method-tab{title="Góc nhìn 1: Viết phép lai chuẩn và phân loại từng ô kiểu gene"}
- Chuột đực lông xám dị hợp $2$ cặp gene có kiểu gene $AaBb$.
- Chuột cái lông đen ($A-bb$) có kiểu gene dị hợp nên bắt buộc là $Aabb$.
Thực hiện phép lai $AaBb \times Aabb$:
- Cặp $Aa \times Aa \implies \frac{3}{4}A- : \frac{1}{4}aa$.
- Cặp $Bb \times bb \implies \frac{1}{2}Bb : \frac{1}{2}bb$.

Nhân hai cặp lại:
- Lông xám ($A-Bb$): $\frac{3}{4} \times \frac{1}{2} = \frac{3}{8}$.
- Lông đen ($A-bb$): $\frac{3}{4} \times \frac{1}{2} = \frac{3}{8}$.
- Lông trắng ($aaBb + aabb$): $\frac{1}{4} \times \frac{1}{2} + \frac{1}{4} \times \frac{1}{2} = \frac{2}{8} = \frac{1}{4}$.
Vậy tỷ lệ kiểu hình $F_1$ là **$3$ xám : $3$ đen : $2$ trắng**.

Trong nhóm chuột lông trắng ($aaBb$ chiếm $\frac{1}{8}$ và $aabb$ chiếm $\frac{1}{8}$), tỷ lệ con mang ít nhất $1$ allele $B$ (tức $aaBb$) là $\frac{1/8}{2/8} = \frac{1}{2} = 50\%$.
::
::method-tab{title="Góc nhìn 2: Tách tầng điều kiện từ cặp A trước"}
Nhìn vào sơ đồ sinh hóa, gene $A$ đóng vai trò **cổng bật sắc tố (áp át chế lặn $aa$)**:
- Nếu rơi vào nhánh $aa$ (xác suất $\frac{1}{4}$), chuột chắc chắn trắng bất kể cặp $B, b$ là gì! Mà ở nhánh này, cặp $Bb \times bb$ chia đều $\frac{1}{2}Bb : \frac{1}{2}bb$, nên trong nhóm trắng có ngay $50\%$ mang $B$ mà không cần nhân toàn bảng.
- Nếu rơi vào nhánh $A-$ (xác suất $\frac{3}{4}$), chuột chắc chắn có màu và phân đôi theo $\frac{1}{2}Bb$ (xám $= \frac{3}{8}$) với $\frac{1}{2}bb$ (đen $= \frac{3}{8}$).
::
:::

::::

::::problem-type-tab{title="Dạng 3: Liên kết gene, hoán vị gene và bản đồ di truyền" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi hai gene $A, a$ và $B, b$ nằm trên **cùng một cặp NST**, các allele dính với nhau thành từng thanh:
- Nếu dính kiểu $\frac{AB}{ab}$ (hai trội cùng một thanh, gọi là **dị hợp đều**): khi giảm phân có hoán vị với tần số $f$, hai loại giao tử giống thanh gốc là $AB, ab$ (**giao tử liên kết**) mỗi loại chiếm $\frac{1-f}{2}$, hai loại bị tráo đổi là $Ab, aB$ (**giao tử hoán vị**) mỗi loại chiếm $\frac{f}{2}$.
- Nếu dính kiểu $\frac{Ab}{aB}$ (**dị hợp chéo**): ngược lại, $Ab, aB$ là giao tử liên kết chiếm $\frac{1-f}{2}$, còn $AB, ab$ là giao tử hoán vị chiếm $\frac{f}{2}$.

Vì tần số trao đổi chéo giữa hai locus không bao giờ vượt quá $50\%$ ($0 < f \le 50\%$), nên giao tử liên kết luôn có tỷ lệ $\ge 25\%$, còn giao tử hoán vị luôn có tỷ lệ $\le 25\%$. Chỉ cần tìm được tỷ lệ $1$ giao tử $ab$: hễ thấy $P(ab) > 0{,}25$ thì chốt ngay bố/mẹ dị hợp đều $\frac{AB}{ab}$; hễ thấy $P(ab) < 0{,}25$ thì chốt ngay dị hợp chéo $\frac{Ab}{aB}$!

Và có một đẳng thức cực đẹp cho phép lai hai cơ thể cùng dị hợp 2 cặp gene trội hoàn toàn $(Aa, Bb) \times (Aa, Bb)$ (dù hoán vị 1 bên hay 2 bên, dù đều hay chéo):
$$[A-B-] = 0{,}5 + [aabb], \qquad [A-bb] = [aaB-] = 0{,}25 - [aabb].$$
Em hiểu ngay lý do nếu viết bảng giao tử $(AB, Ab, aB, ab)$: trong giao tử của bố luôn có $P(AB) + P(Ab) = P(A) = 0{,}5$, nên khi ghép thành hợp tử thì $[A-B-] - [aabb]$ triệt tiêu mọi ẩn số $f$ để luôn bằng đúng $0{,}5$!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Khi cho ruồi giấm cái thân xám, cánh dài dị hợp tử 2 cặp gene ($\frac{BV}{bv}$) lai phân tích với ruồi đực thân đen, cánh cụt ($\frac{bv}{bv}$), người ta thu được thế hệ con gồm: $415$ con thân xám, cánh dài; $405$ con thân đen, cánh cụt; $92$ con thân xám, cánh cụt và $88$ con thân đen, cánh dài. Hãy xác định xem có hoán vị gene xảy ra ở ruồi cái hay không và tính tần số hoán vị gene $f$.

:::step-walkthrough
::step{number="1" title="Phân nhóm kiểu hình bố mẹ và kiểu hình tái tổ hợp"}
Tổng số cá thể đời con là $415 + 405 + 92 + 88 = 1000$ con.
Bố $\frac{bv}{bv}$ chỉ cho $1$ loại giao tử $bv$, nên tỷ lệ kiểu hình đời con phản ánh trực tiếp tỷ lệ giao tử của ruồi cái.
- Hai nhóm số lượng lớn (kiểu liên kết giống bố mẹ): xám-dài ($415$) và đen-cụt ($405$).
- Hai nhóm số lượng nhỏ (kiểu tái tổ hợp do hoán vị): xám-cụt ($92$) và đen-dài ($88$).
::
::step{number="2" title="Tính tần số hoán vị gene f"}
Tần số hoán vị gene bằng tổng tỷ lệ các cá thể có kiểu hình tái tổ hợp (giao tử hoán vị):
$$f = \frac{92 + 88}{1000} = \frac{180}{1000} = 18\%.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trên một cặp NST thường ở một loài thực vật có $3$ locus gene $A, B, C$. Trong các phép lai phân tích kiểm tra riêng từng cặp, người ta đo được tần số hoán vị giữa $A$ và $B$ là $17\%$, giữa $B$ và $C$ là $11{,}5\%$, và giữa $A$ và $C$ là $28{,}5\%$.
1. Hãy vẽ bản đồ trật tự sắp xếp của $3$ gene trên NST và ghi rõ khoảng cách bằng đơn vị cM.
2. Nếu một cơ thể có kiểu gene dị hợp $\frac{AB}{ab}$ với tần số hoán vị $f = 20\%$ tự thụ phấn (hoán vị xảy ra ở cả hai giới như nhau), hãy tính tỷ lệ kiểu hình mang hai tính trạng trội ($A-B-$) và tỷ lệ kiểu gene dị hợp tử $2$ cặp gene ($\frac{AB}{ab} + \frac{Ab}{aB}$) ở đời con.

:::step-walkthrough
::step{number="1" title="Lập bản đồ 3 locus bằng khoảng cách lớn nhất"}
Cặp có khoảng cách lớn nhất là $AC = 28{,}5\text{ cM}$ (với $1\% = 1\text{ cM}$), nên $A$ và $C$ nằm ở hai đầu mút, còn $B$ nằm giữa vì $17 + 11{,}5 = 28{,}5$. Trật tự trên NST là $A - B - C$ (hoặc $C - B - A$), khoảng cách $A$ đến $B$ là $17\text{ cM}$ và $B$ đến $C$ là $11{,}5\text{ cM}$.
::
::step{number="2" title="Tính tỷ lệ giao tử và kết quả phép lai tự thụ phấn"}
Với $\frac{AB}{ab}$ và $f = 20\%$: giao tử $AB = ab = \frac{1 - 0{,}2}{2} = 0{,}4$; giao tử $Ab = aB = \frac{0{,}2}{2} = 0{,}1$.
- Tỷ lệ đồng hợp lặn $[aabb] = 0{,}4 \times 0{,}4 = 0{,}16$. Áp dụng bất biến: $[A-B-] = 0{,}5 + 0{,}16 = 0{,}66 = 66\%$.
- Kiểu gene dị hợp $2$ cặp gồm $\frac{AB}{ab}$ ($2 \times 0{,}4 \times 0{,}4 = 0{,}32$) và $\frac{Ab}{aB}$ ($2 \times 0{,}1 \times 0{,}1 = 0{,}02$). Tổng cộng $0{,}32 + 0{,}02 = 0{,}34 = 34\%$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu thay cây thực vật bằng ruồi giấm $\frac{AB}{ab} \times \frac{AB}{ab}$ (cái có $f = 20\%$, đực liên kết hoàn toàn) thì hai tỷ lệ trên bằng bao nhiêu?"}
Ruồi đực chỉ tạo $0{,}5\ AB : 0{,}5\ ab$, nên $[aabb] = 0{,}4 \times 0{,}5 = 0{,}20$.
Suy ra $[A-B-] = 0{,}5 + 0{,}20 = 0{,}70 = 70\%$.
Còn dị hợp $2$ cặp chỉ tạo được $\frac{AB}{ab}$ vì đực không có $Ab$ hay $aB$: $2 \times (0{,}4 \times 0{,}5) = 0{,}40 = 40\%$!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Ở một loài thực vật giao phấn, màu hoa do $2$ cặp gene không allele $A, a$ và $B, b$ quy định (có cả $A$ và $B$ cho hoa đỏ, các kiểu gene còn lại cho hoa trắng). Chiều cao thân do $1$ cặp gene $D, d$ quy định ($D$ thân cao trội hoàn toàn so với $d$ thân thấp). Cho cây dị hợp $3$ cặp gene ($P$) tự thụ phấn, thu được $F_1$ gồm $4$ loại kiểu hình với tỷ lệ:
- $40{,}5\%$ thân cao, hoa đỏ
- $34{,}5\%$ thân cao, hoa trắng
- $15{,}75\%$ thân thấp, hoa đỏ
- $9{,}25\%$ thân thấp, hoa trắng

Biết mọi giao tử và hợp tử đều sống bình thường, hoán vị gene (nếu có) xảy ra ở cả hai giới với tần số như nhau. Hãy xác định kiểu gene của cây $P$, tần số hoán vị gene $f$ và tỷ lệ cây thân cao, hoa đỏ thuần chủng ở $F_1$.

:::method-compare
::method-tab{title="Góc nhìn 1: Tách cặp độc lập kết hợp đẳng thức bất biến"}
1. **Xét riêng từng tính trạng ở $F_1$:**
   - Màu hoa: Hoa đỏ $= 40{,}5\% + 15{,}75\% = 56{,}25\% = \frac{9}{16}$, hoa trắng $= \frac{7}{16} \implies$ tương tác bổ sung $9:7$ ($AaBb \times AaBb$).
   - Chiều cao: Thân cao $= 40{,}5\% + 34{,}5\% = 75\% = \frac{3}{4}$, thân thấp $= \frac{1}{4} \implies Dd \times Dd$.
2. **Kiểm tra độc lập hay liên kết:**
   Nếu cả $3$ cặp phân li độc lập thì $[Đỏ, Cao] = \frac{9}{16} \times \frac{3}{4} = 42{,}1875\% \ne 40{,}5\%$. Vậy $D, d$ phải liên kết với $1$ trong $2$ cặp $A, a$ hoặc $B, b$. Vì vai trò $A, B$ như nhau, giả sử $B, D$ cùng nằm trên một NST và $A, a$ phân li độc lập.
3. **Giải tần số hoán vị $f$:**
   Ta có $[Đỏ, Cao] = [A-] \times [B-D-] = 0{,}75 \times [B-D-] = 0{,}405 \implies [B-D-] = 0{,}54$.
   Dùng đẳng thức bất biến: $[bbdd] = [B-D-] - 0{,}5 = 0{,}54 - 0{,}5 = 0{,}04$.
   Vì hoán vị $2$ bên như nhau nên $P(bd) = \sqrt{0{,}04} = 0{,}2 < 0{,}25$. Suy ngay $bd$ là giao tử hoán vị, tức $P$ mang kiểu gene **dị hợp chéo** $Aa \frac{Bd}{bD}$ và tần số hoán vị $f = 2 \times 0{,}2 = 40\%$.
4. **Tính cây cao, đỏ thuần chủng ($AA \frac{BD}{BD}$):**
   Trong tự thụ phấn $P(BD) = P(bd) = 0{,}2$, nên $[AA \frac{BD}{BD}] = 0{,}25 \times (0{,}2)^2 = 0{,}01 = 1\%$.
::
::method-tab{title="Góc nhìn 2: Kiểm chứng chéo bằng nhóm Đỏ-Thấp và Trắng-Thấp"}
Để loại bỏ hoàn toàn nguy cơ nhầm dị hợp đều và dị hợp chéo, ta thử đối chiếu $3$ kiểu hình còn lại với giả thiết $Aa \frac{Bd}{bD}$ ($f = 40\%$):
- Từ $[bbdd] = 0{,}04 \implies [B-dd] = 0{,}25 - 0{,}04 = 0{,}21$.
- $[Đỏ, Thấp] = [A-] \times [B-dd] = 0{,}75 \times 0{,}21 = 0{,}1575 = 15{,}75\%$ (khớp tuyệt đối đề bài!).
- $[Trắng, Thấp] = [aa] \times [dd] + [A-] \times [bbdd] = 0{,}25 \times 0{,}25 + 0{,}75 \times 0{,}04 = 0{,}0625 + 0{,}03 = 0{,}0925 = 9{,}25\%$ (khớp tuyệt đối!).
- Tỷ lệ thuần chủng cao đỏ là $[AA] \times [BBDD] = 0{,}25 \times 0{,}04 = 0{,}01 = 1\%$.
Mọi con số đều khớp $100\%$, chứng tỏ không còn nghiệm nào khác.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Di truyền liên kết giới tính, ngoài nhân và mức phản ứng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi đề bài cho phép lai thuận và phép lai nghịch ra kết quả khác nhau, em chỉ cần rà theo đúng $4$ dấu hiệu tự nhiên sau để chốt vị trí của gene:
1. **Con luôn $100\%$ giống mẹ:** Tinh trùng chỉ truyền nhân, hầu như không truyền tế bào chất, nên bất kỳ khi nào lai thuận nghịch đều ra đời con $100\%$ giống mẹ $\implies$ **Di truyền ngoài nhân** (gene trong ti thể hoặc lục lạp).
2. **Chỉ biểu hiện ở một giới và truyền thẳng từ bố sang $100\%$ con trai:** Gene nằm trên vùng không tương đồng của NST $Y$ (chỉ giới đực $XY$ có).
3. **Di truyền chéo (lệch giới rõ rệt nhưng đổi vai khi lai nghịch):** Với hệ $XY$ (người, động vật có vú, ruồi giấm), mẹ lặn $X^a X^a$ sinh $100\%$ con trai lặn $X^a Y$, bố $X^A Y$ truyền $X^A$ cho $100\%$ con gái $\implies$ Gene nằm trên vùng không tương đồng của NST $X$. Ngược lại, với hệ $ZW$ (chim, gà, vịt, tằm, bướm), con đực là $ZZ$ và con cái là $ZW$ nên chiều di truyền chéo đảo ngược lại!
4. **Con đực nhận allele từ cả bố lẫn mẹ dù gene liên kết giới tính:** Nếu bố có thể mang đồng hợp trội hoặc dị hợp trên cả $X$ và $Y$ (như phép lai $X^a X^a \times X^a Y^A$ cho toàn con đực trội và toàn con cái lặn), gene nằm trên **vùng tương đồng của $X$ và $Y$**.

Về mối quan hệ giữa kiểu gene và môi trường: kiểu gene không quy định một kiểu hình cứng nhắc mà quy định một **tập hợp các kiểu hình có thể có** tương ứng với các môi trường khác nhau, gọi là **mức phản ứng** (di truyền được). Những thay đổi kiểu hình của cùng một kiểu gene trước môi trường gọi là **thường biến** (không di truyền cho đời sau).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Ở cây hoa phấn (*Mirabilis jalapa*), khi lấy hạt phấn từ cây cành lá xanh thụ phấn cho hoa trên cành lá đốm của cây khác, toàn bộ cây con mọc lên đều có lá đốm (hoặc khảm xanh-trắng). Ngược lại, nếu lấy hạt phấn từ cành lá đốm thụ phấn cho hoa trên cành lá xanh, $100\%$ cây con đều có lá xanh.
1. Hiện tượng này tuân theo quy luật di truyền nào?
2. Giải thích vì sao ngay cả trên cùng một cành lá đốm của cây mẹ lại có thể sinh ra cả cây con lá xanh, lá trắng lẫn lá đốm khi nhận cùng một loại hạt phấn.

:::step-walkthrough
::step{number="1" title="Nhận diện di truyền ngoài nhân"}
Kết quả phép lai thuận và lai nghịch hoàn toàn khác nhau và đời con luôn mang kiểu hình giống hệt cành mẹ (nơi cho tế bào trứng). Đây là quy luật **di truyền ngoài nhân (di truyền qua tế bào chất)**, do gene quy định tổng hợp diệp lục nằm trong lục lạp.
::
::step{number="2" title="Giải thích sự phân hóa trên cành lá đốm"}
Trong tế bào chất của cành lá đốm có lẫn lộn hai loại lục lạp (lục lạp xanh bình thường và lục lạp đột biến mất diệp lục). Khi phân bào tạo noãn, các lục lạp phân chia **không đồng đều** về các tế bào con: tế bào chỉ nhận lục lạp xanh sinh cây lá xanh, chỉ nhận lục lạp trắng sinh cây lá trắng, còn tế bào nhận cả hai loại sinh cây lá đốm.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Ở gà ($ZZ$ đực, $ZW$ cái), allele $B$ quy định lông vằn trội hoàn toàn so với allele $b$ quy định lông đen, gene nằm trên vùng không tương đồng của NST giới tính $Z$. Hãy lập sơ đồ phép lai giữa gà trống lông đen với gà mái lông vằn để giải thích vì sao ngay từ khi gà con mới nở (chưa phân biệt được cơ quan sinh dục ngoài), người chăn nuôi đã có thể tách riêng gà trống và gà mái dựa vào màu lông.

:::step-walkthrough
::step{number="1" title="Viết đúng kiểu gene hệ ZW của gà bố và gà mẹ"}
Chú ý hệ giới tính ở chim và gà là **trống $ZZ$, mái $ZW$**:
- Gà trống lông đen đồng hợp lặn: $Z^b Z^b$.
- Gà mái lông vằn: $Z^B W$.
::
::step{number="2" title="Viết đời con F1 và rút ra ứng dụng phân biệt giới tính sớm"}
Giao tử của trống là $100\%\ Z^b$; giao tử của mái là $\frac{1}{2} Z^B : \frac{1}{2} W$.
Đời con $F_1$ thu được:
- $\frac{1}{2} Z^B Z^b$: $100\%$ gà trống có lông vằn.
- $\frac{1}{2} Z^b W$: $100\%$ gà mái có lông đen.
Nhờ hiện tượng **di truyền chéo** đặc trưng này, chỉ cần nhìn màu lông gà con mới nở là chọn tách chính xác tuyệt đối gà trống vằn và gà mái đen.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao muốn đo 'mức phản ứng' của một giống lúa mới, người ta phải trồng các cây có kiểu gene đồng nhất (dòng thuần hoặc cây nhân bản vô tính)?"}
Nếu trồng các cây có kiểu gene khác nhau ở các vùng đất khác nhau, ta sẽ không biết sự khác biệt năng suất là do môi trường hay do kiểu gene khác nhau! Chỉ khi giữ cố định đúng $1$ kiểu gene trên nhiều môi trường, tập hợp các kiểu hình thu được mới phản ánh đúng mức phản ứng của kiểu gene đó.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Ở ruồi giấm (*Drosophila melanogaster*, con đực $XY$ không có hoán vị gene), cho hai cặp gene $A, a$ và $B, b$ cùng nằm trên một cặp NST thường, còn cặp gene $D, d$ nằm trên vùng không tương đồng của NST $X$. Thực hiện phép lai $P$: ruồi cái $\frac{AB}{ab} X^D X^d \times$ ruồi đực $\frac{AB}{ab} X^D Y$, thu được $F_1$ có tỷ lệ cá thể mang kiểu hình lặn cả $3$ tính trạng ($aabb X^d Y$) chiếm $4{,}5\%$. Biết mọi cá thể đều sống bình thường.
1. Tính tần số hoán vị gene $f$ ở ruồi cái.
2. Tính tỷ lệ ruồi cái ở $F_1$ mang kiểu hình trội cả $3$ tính trạng ($A-B- X^D X^-$).

:::method-compare
::method-tab{title="Góc nhìn 1: Tách riêng NST thường và NST giới tính"}
1. **Xét cặp NST giới tính ($X^D X^d \times X^D Y$):**
   Đời con cho tỷ lệ: $\frac{1}{4} X^D X^D : \frac{1}{4} X^D X^d : \frac{1}{4} X^D Y : \frac{1}{4} X^d Y$.
   Như vậy $P(X^d Y) = \frac{1}{4} = 0{,}25$ và $P(X^D X^-) = \frac{1}{2} = 0{,}5$.
2. **Tìm $[aabb]$ trên NST thường rồi suy ra $f$ ở ruồi cái:**
   Theo đề bài, $[aabb X^d Y] = [aabb] \times 0{,}25 = 0{,}045 \implies [aabb] = \frac{0{,}045}{0{,}25} = 0{,}18$.
   Chú ý **ruồi giấm đực không có hoán vị gene**, nên ruồi đực $\frac{AB}{ab}$ chỉ cho $P(ab)_{\text{đực}} = 0{,}5$.
   Do đó tỷ lệ giao tử $ab$ của ruồi cái là $P(ab)_{\text{cái}} = \frac{0{,}18}{0{,}5} = 0{,}36 > 0{,}25$.
   (Khớp đúng với kiểu gene $\frac{AB}{ab}$ của ruồi cái, $ab$ là giao tử liên kết $= \frac{1-f}{2} = 0{,}36$).
   Suy ra tần số hoán vị ở ruồi cái: $f = 1 - 2(0{,}36) = 0{,}28 = 28\%$.
3. **Tính ruồi cái trội cả $3$ tính trạng:**
   Dùng bất biến $[A-B-] = 0{,}5 + [aabb] = 0{,}5 + 0{,}18 = 0{,}68$.
   Vậy $[A-B- X^D X^-] = 0{,}68 \times 0{,}5 = 0{,}34 = 34\%$.
::
::method-tab{title="Góc nhìn 2: Kiểm tra nhanh phần bù và bẫy $\sqrt{0{,}18}$"}
- Nếu lỡ quên ruồi giấm đực không hoán vị mà lấy $\sqrt{0{,}18} \approx 0{,}4242$, con số lẻ vô tỉ lập tức cảnh báo rằng phép nhân không phải $P(ab)^2$ mà là $0{,}5 \times P(ab)$!
- Kiểm tra lại phần $X^D X^-$: mọi con cái nhận $X^D$ từ bố nên $100\%$ con cái đều có kiểu hình trội $D-$ ($P(\text{cái } D-) = \frac{1}{2}$ trên tổng số $F_1$).
- Tỷ lệ $[A-B-] = 0{,}5 + 0{,}18 = 0{,}68$, nhân với $\frac{1}{2}$ con cái ra đúng $34\%$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Chương Các quy luật di truyền có nhiều công thức giải nhanh rất tiện, nhưng cũng chính những công thức đó là nơi dễ vấp nhất nếu em dùng mà không kiểm tra điều kiện đi kèm. Hãy rà bốn điểm dưới đây:

::trap-alert{title="Vướng 1: Quên ruồi giấm đực và tằm cái không có hoán vị gene"}
Ở ruồi giấm (*Drosophila*), con đực ($XY$) không có hoán vị ($f_{\text{đực}} = 0$). Ở tằm dâu (*Bombyx mori*), con cái ($ZW$) không có hoán vị ($f_{\text{cái}} = 0$). Nếu đề cho ruồi giấm $\frac{AB}{ab} \times \frac{AB}{ab}$ có $[aabb] = 0{,}16$ mà em bấm $\sqrt{0{,}16} = 0{,}4$ là sai ngay! Con đực luôn cho $P(ab) = 0{,}5$, nên con cái cho $P(ab) = \frac{0{,}16}{0{,}5} = 0{,}32$, suy ra $f_{\text{cái}} = 36\%$.
::

::trap-alert{title="Vướng 2: Nhầm giữa kết quả của '1 tế bào giảm phân' và '1 cơ thể giảm phân'"}
Một cơ thể $\frac{AB}{ab}$ có $f = 20\%$ giảm phân trên hàng triệu tế bào tạo giao tử tỷ lệ $40\% : 40\% : 10\% : 10\%$. Nhưng nếu đề chỉ xét **1 tế bào sinh tinh** $\frac{AB}{ab}$ có trao đổi chéo giữa $A$ và $B$, nó chỉ tạo $4$ tinh trùng thuộc $4$ loại với tỷ lệ bắt buộc $1:1:1:1$ ($1\ AB : 1\ ab : 1\ Ab : 1\ aB$), hoàn toàn không phụ thuộc con số $20\%$. Tương tự, **1 tế bào sinh trứng** dù có hoán vị hay không cũng chỉ tạo ra duy nhất **1 loại trứng**.
::

::trap-alert{title="Vướng 3: Dùng công thức $[A-B-] = 0{,}5 + [aabb]$ sai hoàn cảnh"}
Đẳng thức $[A-B-] = 0{,}5 + [aabb]$ chỉ đúng khi **cả bố và mẹ đều dị hợp $2$ cặp gene $(Aa, Bb)$ và trội hoàn toàn, không gây chết**. Nếu gặp bài lai phân tích ($\frac{AB}{ab} \times \frac{ab}{ab}$), bài lai một bên đồng hợp ($\frac{AB}{ab} \times \frac{Ab}{ab}$), hoặc tính trạng trội không hoàn toàn, công thức này hoàn toàn vô hiệu. Cách tự gỡ trong 2 giây: kiểm tra lại ngay xem cả hai vế của phép lai có phải $(Aa, Bb) \times (Aa, Bb)$ hay không trước khi đặt bút.
::

::trap-alert{title="Vướng 4: Nhầm hệ ZW (gà, chim, bướm, tằm) thành XY"}
Thói quen mặc định con đực là $XY$ rất dễ khiến em viết nhầm gà trống thành $X^A Y$ khi đọc đề lai thuận nghịch ở gà hoặc tằm dâu. Hãy gạch chân ngay tên loài vật ở dòng đầu tiên của đề: **chim, gà, vịt, bướm, tằm dâu là đực $ZZ$, cái $ZW$**; còn người, thú, ruồi giấm mới là đực $XY$, cái $XX$.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi thiết kế sơ đồ tương tác, bảng Punnett và hệ thống sinh bài tập cho Chương 3 Sinh học 12.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (bảng tỷ lệ tương tác gene, bảng đối chiếu XY vs ZW, `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`), custom LaTeX trong `StemMarkdownRenderer.tsx` (kiểm tra thêm line-height khi đặt nhiều phân số kiểu gene $\frac{AB}{ab}$ inline liên tiếp), và `LogicTileSorterManipulative` (phân loại tỷ lệ đời con $9:7, 12:3:1, 1:2:1, 100\%$ giống mẹ vào đúng quy luật di truyền).
- **Khoảng trống nghiêm trọng của renderer hiện tại:**
  - `bio-diagram` khai báo `diagramKind: "punnett_square"`, nhưng trong `StemMarkdownRenderer.tsx` (dòng 2663 đến 2780) chưa có nhánh dựng bảng Punnett (vẫn rơi về nhánh vẽ phả hệ).
  - Thiếu sơ đồ bản đồ di truyền (linkage map) theo đơn vị cM, sơ đồ trao đổi chéo tại kỳ đầu GP I, con đường chuyển hóa có mũi tên ức chế (T-bar cho $12:3:1, 13:3$) và biểu đồ phân bố nhị thức cho tương tác cộng gộp.
  - `ParameterSandboxManipulative` bị khóa ở hàm tuyến tính $y = k \cdot x$, không mô phỏng được thanh trượt tần số hoán vị $f \in [0\%, 50\%]$ làm biến đổi 4 cột tỷ lệ kiểu hình theo hàm bậc hai $f^2/4$.
- **Khối cần xây mới hoặc nâng cấp (kèm JSON fence đề xuất):**

**1. Nâng cấp `bio-diagram` với `diagramKind: "punnett_square"` (Ưu tiên P0)**

````markdown
```bio-diagram
{
  "_tag": "bio-diagram",
  "diagramKind": "punnett_square",
  "crossTitle": "Tương tác bổ sung 9:7 (AaBb x AaBb)",
  "parent1Gametes": [
    { "label": "AB", "prob": 0.25 },
    { "label": "Ab", "prob": 0.25 },
    { "label": "aB", "prob": 0.25 },
    { "label": "ab", "prob": 0.25 }
  ],
  "parent2Gametes": [
    { "label": "AB", "prob": 0.25 },
    { "label": "Ab", "prob": 0.25 },
    { "label": "aB", "prob": 0.25 },
    { "label": "ab", "prob": 0.25 }
  ],
  "phenotypeRules": [
    { "pattern": "A-B-", "label": "Hoa đỏ (9/16)", "colorToken": "accent" },
    { "pattern": "*", "label": "Hoa trắng (7/16)", "colorToken": "muted" }
  ]
}
```
````

**2. Khối mới `bio-linkage-map` (Ưu tiên P0)**

````markdown
```bio-linkage-map
{
  "chromosomeLabel": "NST số 2 (Ruồi giấm)",
  "unit": "cM",
  "loci": [
    { "id": "A", "name": "Màu thân", "position": 0 },
    { "id": "B", "name": "Độ dài cánh", "position": 17 },
    { "id": "C", "name": "Màu mắt", "position": 28.5 }
  ],
  "intervals": [
    { "from": "A", "to": "B", "label": "f = 17%" },
    { "from": "B", "to": "C", "label": "f = 11,5%" }
  ],
  "showCrossoverPreview": true
}
```
````

**3. Nâng cấp `bio-diagram` dạng `biochemical_pathway` có mũi tên ức chế (Ưu tiên P1) và Interactive Lab `RecombinationSandboxManipulative` (Ưu tiên P1)**

Cho phép bật/tắt hoán vị 1 bên (ruồi giấm đực $f=0$) hoặc 2 bên, chọn dị hợp đều vs dị hợp chéo và kéo thanh trượt $f \in [0\%, 50\%]$ để kiểm nghiệm trực quan bất biến $[A-B-] - [aabb] = 0{,}5$.

### Liên kết đề thi và bộ tham số sinh đề tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 | Chương chiếm điểm cao nhất: Phần I (3 đến 4 câu Mendel, Morgan, Correns, ABO, mức phản ứng); Phần II (1 câu 4 ý bảng số liệu lai hoặc tích hợp hoán vị + liên kết X); Phần III (1 đến 2 câu tính $f$, dị hợp tử, số kiểu gene tối đa) | NB đến VDC | Di truyền quần thể và phả hệ (`bio-12-04`) |
| ĐGNL HSA và V-ACT | Con đường sinh hóa tổng hợp sắc tố (enzyme A, B, I) và suy luận quy luật từ phép lai thuận nghịch | TH đến VD | Phân tích dữ liệu thực nghiệm |
| ĐGTD TSA và HSG | Bản đồ 3 điểm có trao đổi chéo kép (hệ số trùng hợp $C$, độ nhiễu $I = 1 - C$), tỷ lệ giao tử của $n$ tế bào sinh tinh, gene trên vùng tương đồng X-Y | VD đến VDC | Tổ hợp và xác suất Toán 10, 12 |

- **Bộ tham số sinh đề tương tự (Similar Exercises Engine):**
  1. **Tương tác gene 2 cặp:** Đổi loại tương tác ($9:7, 9:6:1, 9:3:4, 12:3:1, 13:3, 15:1$), cặp kiểu gene bố mẹ ($AaBb \times AaBb$, $AaBb \times Aabb$, $AaBb \times aaBb$, $Aabb \times aaBb$).
  2. **Hoán vị gene 2 cặp liên kết:** Tham số hóa kiểu dị hợp ($\frac{AB}{ab}$ hoặc $\frac{Ab}{aB}$), chế độ hoán vị (2 bên cùng $f$, 2 bên khác $f_1 \ne f_2$, 1 bên ở ruồi giấm), $f \in \{10\%, 20\%, 30\%, 36\%, 40\%\}$.
  3. **Tích hợp 3 cặp gene:** Chọn $1$ trong $2$ cặp tương tác liên kết với cặp thường hoặc cặp giới tính $X/Z$ sao cho đáp án Phần III ra số thập phân gọn tối đa $4$ ký tự (`20`, `32,5`, `12,5`, `0,25`).
  4. **1 tế bào vs $k$ tế bào giảm phân:** Tham số hóa $n \in \{1, 2, 3, 4, 5\}$ tế bào sinh tinh mang kiểu gene $\frac{AB}{ab} Dd$ hoặc $\frac{AB}{ab} X^D Y$.

### Điểm mù kỹ thuật cần lưu ý

1. **Dạy tương tác đi từ con đường sinh hóa thay vì học thuộc tỷ lệ:** Đề thi hiện đại vẽ sơ đồ enzyme A, B (đôi khi kèm đột biến mất chức năng) rồi hỏi tỷ lệ đời con, nên nội dung Ahademy cần luôn xuất phát từ sơ đồ enzyme.
2. **Tách biệt rạch ròi xác suất quần thể giao tử (cấp cơ thể) và tổ hợp rời rạc (cấp $k$ tế bào):** Học sinh hay lấy $f = 20\%$ tính cho $2$ hay $3$ tế bào sinh tinh, dẫn đến sai số loại giao tử tối đa/tối thiểu.
3. **Hiển thị bảng Punnett $4 \times 4$ trên màn hình 375px:** Cần chế độ rút gọn thông minh trên mobile (hiển thị ký hiệu kiểu gene + chấm màu kiểu hình, chạm để xem tích xác suất đầy đủ).
4. **Cầu nối Toán xác suất và tương tác cộng gộp:** Liên kết tam giác Pascal và phân bố nhị thức $B(2n; 0{,}5)$ từ Toán 10 để tính nhanh lớp kiểu hình của $3$ hay $4$ cặp gene cộng gộp.
5. **Gắn thẻ điều kiện biên cho mọi công thức giải nhanh:** Mọi công thức như $[A-B-] = 0{,}5 + [aabb]$ phải có chú thích ngắn ngay dưới ("Đúng khi cả 2 bên dị hợp và trội hoàn toàn / Hỏng khi trội không hoàn toàn hoặc có allele gây chết").
6. **Liên kết ưu thế lai $F_1$ với công thức tự thụ phấn Chương 4:** Giải thích rõ vì sao không dùng giống $F_1$ làm giống cho vụ sau do phân li làm giảm dị hợp qua các thế hệ.
