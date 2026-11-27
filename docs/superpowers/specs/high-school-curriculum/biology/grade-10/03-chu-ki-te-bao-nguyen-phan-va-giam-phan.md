---
topicId: bio-10-03
subject: biology
grade: 10
chapterNumber: 3
title: "Chu kì tế bào, nguyên phân và giảm phân"
gdpt2018Textbooks:
  kntt: "Chương 5 (Bài 16: Chu kì tế bào và nguyên phân, Bài 17: Giảm phân, Bài 18: Thực hành làm và quan sát tiêu bản nguyên phân và giảm phân)"
  ctst: "Chương 4 (Bài 18: Chu kì tế bào, Bài 19: Quá trình phân bào gộp nguyên phân và giảm phân, Bài 20: Thực hành quan sát tiêu bản các kì phân bào)"
  cd: "Chủ đề 6 (Bài 13: Chu kì tế bào và nguyên phân, Bài 14: Giảm phân, Bài 15: Thực hành làm tiêu bản nhiễm sắc thể)"
examWeight:
  thptQuocGia2025: "Trọng số trực tiếp 5-8%, đóng vai trò cơ chế bắt buộc để giải 20-25% câu về đột biến NST, quy luật phân li độc lập, hoán vị gene và liên kết giới tính ở Sinh học 12"
  dgnl: "Xuất hiện thường xuyên trong HSA, V-ACT và TSA (2-4 câu mỗi đề) dưới dạng đồ thị hàm lượng DNA nhân (2c, 4c, 1c), nhận diện hình ảnh kì phân bào và bài toán thuốc ức chế chu kì tế bào"
estimatedStudyHours: 12
prerequisites:
  - bio-10-01
  - bio-10-02
unlocks:
  - bio-10-05
  - bio-11-04
  - bio-11-05
  - bio-12-02
  - bio-12-03
---

# Chương 3: Chu kì tế bào, nguyên phân và giảm phân

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nếu em từng thấy ngán khi phải nhớ "kì nào có $2n$ kép, kì nào có $4n$ đơn, khi nào có chromatid và khi nào chromatid bằng $0$", thì hoàn toàn dễ hiểu. Nhưng tin vui là em không cần học vẹt một bảng công thức khô cứng nào cả. Toàn bộ Chương 3 chỉ giải quyết một bài toán thực tế siêu đơn giản: **làm sao chia đều khoảng $2\text{ mét}$ sợi chỉ DNA mỏng manh trong một tế bào người cho các tế bào con mà không làm rối hay đứt sợi chỉ nào**.

Hãy hình dung câu chuyện dọn nhà quen thuộc:

- Trước khi dọn sang hai căn phòng mới, em không thể bê từng sợi chỉ dài rối tung mà phải **cuộn chặt chúng thành từng cuộn gọn gàng**. Các sợi chromatin đóng xoắn thành **nhiễm sắc thể (NST)** ở kì đầu chính là thao tác cuộn chỉ đó.
- **Nguyên phân** là sao chép nguyên vẹn bản gốc để cơ thể lớn lên và vá lại mô bị thương (như vết đứt tay lành lại sau vài ngày).
- **Giảm phân** là cắt đôi bộ NST từ lưỡng bội ($2n$) về đơn bội ($n$) và xáo bài qua trao đổi chéo, phân li độc lập để tạo giao tử cho sinh sản hữu tính.
- Toàn bộ vòng đời tế bào có **3 trạm kiểm soát an ninh ($G_1$/S, $G_2$/M và M)**. Nếu DNA bị lỗi mà trạm kiểm soát hỏng, tế bào lỗi cứ nhân bản vô tội vạ và tạo thành khối u ung thư. Hiểu điều này, em sẽ hiểu ngay vì sao tế bào thần kinh hay cơ tim dừng ở pha $G_0$ nên khó hồi phục sau tổn thương, hay vì sao các thuốc hóa trị như paclitaxel lại nhắm vào thoi phân bào để khóa tay tế bào ung thư.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Chương trình GDPT 2018 giảm bớt các bài toán công thức mẹo phức tạp kiểu 2006, thay bằng cơ chế điểm kiểm soát, bệnh ung thư và phân tích dữ liệu thực nghiệm phân bào. Ba bộ sách có bốn điểm khác nhau chính:

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Tổ chức nguyên phân và giảm phân | Tách thành Bài 16 (Chu kì tế bào và nguyên phân) và Bài 17 (Giảm phân) | Tách Bài 18 (Chu kì tế bào) và gộp nguyên phân với giảm phân trong Bài 19 | Tách Bài 13 (Chu kì tế bào và nguyên phân) và Bài 14 (Giảm phân) |
| Điểm kiểm soát và ung thư | Mô tả rõ 3 điểm kiểm soát ($G_1$, $G_2$, M), phân biệt u lành với u ác | Nhấn mạnh pha $G_0$ và cân bằng yếu tố kích thích với ức chế phân bào | Lồng ghép mất kiểm soát chu kì tế bào với phân chia bất thường của NST |
| Thuật ngữ cấu trúc NST | Chromatin, chromatid chị em, tâm động (centromere), thể động (kinetochore) | Nhấn mạnh biến đổi hình thái (duỗi xoắn và đóng xoắn) xuyên suốt chu kì | Chi tiết hóa tiếp hợp, trao đổi chéo giữa 2 chromatid không chị em ở kì đầu I |
| Mẫu vật thực hành tiêu bản | Rễ hành ta, tinh hoàn châu chấu đực hoặc nụ hoa hành | Rễ hành ta và bao phấn hoa hành (nhuộm carmine/orcein acetic) | Đầu rễ hành tây và tế bào sinh dục đực châu chấu hoặc hoa hành |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Hãy đi từ **Hiểu gốc vấn đề** ở mỗi thẻ bài tập bên dưới rồi làm tuần tự từ Ví dụ 1 đến Ví dụ 3 để thấy mọi con số đều tự khớp với nhau.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Chu kì tế bào, điểm kiểm soát và thuốc ức chế" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Một chu kì tế bào giống một vòng tròn giao thông khép kín gồm bốn đoạn đường nối tiếp:
$$G_1\,(2c) \longrightarrow S\,(2c \to 4c) \longrightarrow G_2\,(4c) \longrightarrow M\,(4c \to 2c)$$
Từ bản chất vòng tròn này suy ra ngay hai quy tắc vàng giúp em giải mọi bài tập tiêu bản và máy đếm tế bào (flow cytometry):

1. **Quy tắc chụp ảnh ngẫu nhiên:** Nếu một pha kéo dài chiếm $40\%$ tổng thời gian chu kì, thì khi em chụp ảnh ngẫu nhiên hàng trăm tế bào đang sinh trưởng tự do trên tiêu bản, sẽ có khoảng $40\%$ số tế bào đang nằm ở pha đó ($t_{\text{pha}} = T_{\text{chu kì}} \times \frac{N_{\text{pha}}}{N_{\text{tổng}}}$).
2. **Quy tắc nút thắt cổ chai khi đặt rào chắn thuốc:** Khi em đổ thuốc chặn tại một trạm kiểm soát đủ lâu (khoảng 1 chu kì), dòng tế bào chạy tới đó đều bị ùn tắc lại ngay phía trước rào chắn:
   - Chặn sao chép DNA ở ranh giới $G_1$/S (như hydroxyurea): tế bào dồn ứ tại mức **$2c$**.
   - Chặn thoi phân bào ở kì giữa M (như colchicine): tế bào dồn ứ tại mức **$4c$** với NST đóng xoắn cực đại và mất màng nhân.
   - Chặn chuyển từ $G_2$ sang M: tế bào cũng dồn ứ tại mức **$4c$**, nhưng vẫn còn màng nhân và NST còn ở dạng sợi mảnh chromatin.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trên tiêu bản rễ hành quan sát được 200 tế bào đang ở các giai đoạn khác nhau của chu kì tế bào: 170 tế bào ở kì trung gian, 14 tế bào ở kì đầu, 6 tế bào ở kì giữa, 4 tế bào ở kì sau và 6 tế bào ở kì cuối. Biết thời gian một chu kì tế bào rễ hành là $20\text{ giờ}$. Tính thời gian kéo dài của pha M (nguyên phân) và xác định kì ngắn nhất trong pha M.

:::step-walkthrough
::step{number="1" title="Tính tổng số tế bào đang ở pha M"}
Số tế bào ở pha M là tổng các tế bào đang ở kì đầu, giữa, sau, cuối:
$$N_M = 14 + 6 + 4 + 6 = 30\text{ tế bào}.$$
::
::step{number="2" title="Quy đổi tỉ lệ số tế bào sang thời gian và tìm kì ngắn nhất"}
- Thời gian pha M: $t_M = 20 \times \frac{30}{200} = 3\text{ giờ}$ (chiếm $15\%$ chu kì, còn kì trung gian chiếm $17\text{ giờ}$).
- So sánh số tế bào trong pha M: kì sau chỉ có $4/200$ tế bào (tương ứng $0{,}4\text{ giờ} = 24\text{ phút}$), ít hơn kì giữa ($6/200$), nên **kì sau là kì ngắn nhất**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong cơ thể người trưởng thành, tế bào niêm mạc ruột phân chia liên tục mỗi 24 giờ, còn đa số tế bào thần kinh và cơ tim nằm yên không phân chia. Hai nhóm tế bào này khác nhau ở pha nào của chu kì tế bào? Tại sao đột biến làm mất chức năng của protein p53 (thường hoạt động tại điểm kiểm soát $G_1$/S để dừng chu kì khi DNA bị đứt gãy) lại dễ dẫn đến hình thành khối u ung thư?

:::step-walkthrough
::step{number="1" title="Xác định trạng thái nghỉ của tế bào thần kinh và cơ tim"}
Sau khi kết thúc nguyên phân và biệt hóa hoàn chỉnh, tế bào thần kinh và cơ tim rời khỏi vòng lặp để đi vào **pha $G_0$** (trạng thái nghỉ không phân chia), trong khi tế bào niêm mạc ruột quay vòng liên tục qua $G_1 \to S \to G_2 \to M$.
::
::step{number="2" title="Liên kết điểm kiểm soát G1/S với cơ chế ung thư"}
Bình thường, khi DNA bị hỏng, protein p53 khóa cổng $G_1$/S để tế bào sửa chữa DNA hoặc tự chết theo chương trình (apoptosis). Khi mất p53, rào chắn bị tháo bỏ: tế bào mang DNA đột biến vẫn vượt qua pha S để nhân đôi và phân chia không kiểm soát, tích tụ dần các đột biến mới và tạo thành khối u.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao bệnh nhân hóa trị ung thư (thuốc chặn pha S hoặc thoi phân bào) hay bị rụng tóc và loét miệng?"}
Thuốc hóa trị nhắm vào các tế bào phân chia nhanh. Ngoài tế bào ung thư, tế bào nang tóc và tế bào niêm mạc ống tiêu hóa bình thường cũng nguyên phân rất nhanh nên bị thuốc tác động đồng thời.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một dòng tế bào động vật có $2n = 40$, hàm lượng DNA nhân ở pha $G_1$ là $2c = 6{,}4\text{ pg}$ và chu kì tế bào kéo dài $24\text{ giờ}$ ($G_1 = 10\text{ giờ}$, $S = 8\text{ giờ}$, $G_2 = 4\text{ giờ}$, $M = 2\text{ giờ}$). Chia quần thể đang sinh trưởng không đồng bộ thành 3 lô, xử lí trong 24 giờ rồi đo hàm lượng DNA của 10.000 tế bào mỗi lô bằng máy đếm dòng chảy (flow cytometry):

| Lô thí nghiệm | Tế bào mức $2c$ ($6{,}4\text{ pg}$) | Tế bào mức giữa $2c$ và $4c$ | Tế bào mức $4c$ ($12{,}8\text{ pg}$) |
| --- | --- | --- | --- |
| Lô 1 (đối chứng) | 42% | 33% | 25% |
| Lô 2 (thêm thuốc X) | 95% | 3% | 2% |
| Lô 3 (thêm thuốc Y) | 4% | 2% | 94% |

Quan sát tiêu bản hiển vi Lô 3 thấy đa số tế bào mất màng nhân, có 40 NST kép đóng xoắn cực đại nằm rải rác và không thấy thoi phân bào. Xác định vị trí tác động của thuốc X, Y. Nếu giữ nguyên Lô 3 đến 48 giờ và tế bào thoát khỏi điểm kiểm soát M mà không phân chia tế bào chất (trượt nguyên phân), đỉnh mới trên biểu đồ xuất hiện ở bao nhiêu picogram?

:::method-compare
::method-tab{title="Góc nhìn 1: Phân tích theo chu kì, checkpoint và trượt nguyên phân"}
- **Đối chiếu Lô 1:** Tỉ lệ thời gian $G_1 = 10/24 \approx 41{,}7\%$ (khớp $42\%$ ở $2c$); $S = 8/24 \approx 33{,}3\%$ (khớp $33\%$ giữa $2c$ và $4c$); $G_2 + M = 6/24 = 25\%$ (khớp $25\%$ ở $4c$).
- **Thuốc X (Lô 2):** Sau đúng 1 chu kì 24 giờ, mọi tế bào ở $S, G_2, M$ chia xong về $G_1$ ($2c$) nhưng không vào pha S được nên ùn $95\%$ ở $2c$. Thuốc X **ức chế nhân đôi DNA (hoặc chặn checkpoint $G_1$/S)**.
- **Thuốc Y (Lô 3):** $94\%$ tế bào ùn ở mức $4c$, mất màng nhân và có 40 NST kép đóng xoắn cực đại nhưng thiếu thoi phân bào. Thuốc Y **ức chế trùng hợp vi ống thoi phân bào** (giống colchicine), chặn tế bào tại kì giữa M.
- **Trượt nguyên phân sau 48 giờ:** 40 NST kép tách thành 80 NST đơn ($4n$) nhưng không chia tế bào chất, nên tế bào bước vào chu kì mới với bộ NST tứ bội $4n = 80$ (hàm lượng $4c = 12{,}8\text{ pg}$). Khi đi qua pha S kế tiếp, DNA nhân đôi lần nữa tạo đỉnh mới ở **$8c = 4 \times 6{,}4 = 25{,}6\text{ pg}$**.
::
::method-tab{title="Góc nhìn 2: Quy tắc nút thắt cổ chai và kiểm chứng thời gian"}
- Nhìn nhanh dòng chảy $G_1(2c) \to S(2c\text{ đến }4c) \to G_2/M(4c)$:
  - Ùn ở $2c$ $\implies$ rào chắn ngay trước pha S (thuốc X).
  - Ùn ở $4c$ kèm NST đóng xoắn cực đại không màng nhân $\implies$ rào chắn ở kì giữa M (thuốc Y); nếu còn màng nhân thì mới là rào chắn $G_2$/M.
- Kiểm chứng bẫy thời gian xử lí: vì đề xử lí đủ $24\text{ giờ} = 1\text{ chu kì}$ nên quần thể mới ùn tới $94\% - 95\%$. Nếu đề chỉ xử lí $2\text{ giờ}$ với thuốc Y, tỉ lệ $4c$ chỉ tăng thêm khoảng $\frac{2}{24} \times 100\% \approx 8\%$ (từ $25\%$ lên $\approx 33\%$) chứ không thể vọt lên $94\%$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Biến đổi NST, chromatid, tâm động, đồ thị DNA và nhận diện hình" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Muốn không bao giờ nhầm bảng 4 chỉ số qua các kì, em chỉ cần thuộc hai quy tắc hình học giống như đếm kéo và kẹp giấy:

1. **Quy tắc đếm NST, chromatid và tâm động:**
   - Một chiếc **NST đơn** chỉ có 1 sợi DNA $\implies$ **0 chromatid** và **1 tâm động**.
   - Một chiếc **NST kép** gồm 2 sợi chromatid chị em dính chung nhau tại 1 điểm $\implies$ **2 chromatid** và vẫn chỉ có **1 tâm động**.
   - Vậy **số tâm động luôn bằng đúng tổng số NST** (dù đơn hay kép), còn số chromatid ở bất kỳ kì sau hay kì cuối nào (khi tâm động đã tách làm đôi) đều rơi ngay về **0**.
2. **Cây 3 câu hỏi nhận diện bất kỳ hình phân bào nào trong 10 giây:**
   - *Câu 1:* NST đang ở trạng thái **kép** (hình chữ X) hay **đơn** (hình chữ I/V)?
   - *Câu 2:* Đang xếp **2 hàng** (chắc chắn kì giữa I), **1 hàng** (kì giữa nguyên phân hoặc kì giữa II), hay **đang kéo về 2 cực** (kì sau)?
   - *Câu 3:* Trong cùng một hàng hay tại một cực, các NST có đi thành **từng cặp giống nhau về kích thước, hình dạng** không? Nếu xếp 1 hàng mà có từng đôi giống nhau $\implies$ **kì giữa nguyên phân ($2n$)**; nếu xếp 1 hàng mà các chiếc lẻ loi khác nhau hẳn (không thành cặp) $\implies$ **kì giữa II ($n$)**!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một loài thực vật có bộ NST lưỡng bội $2n = 8$, hàm lượng DNA nhân trong tế bào ở pha $G_1$ là $2c$. Hãy xác định số lượng NST (và trạng thái đơn/kép), số chromatid, số tâm động và hàm lượng DNA trong một tế bào ở bốn thời điểm: (1) kì giữa nguyên phân, (2) kì sau nguyên phân, (3) kì giữa giảm phân I, và (4) kì sau giảm phân II.

:::step-walkthrough
::step{number="1" title="Theo dõi hai kì của nguyên phân"}
- Sau pha S, mỗi NST nhân đôi thành kép nên hàm lượng DNA tăng lên $4c$.
- **(1) Kì giữa nguyên phân:** Có **$8$ NST kép** ($2n$), số chromatid = $8 \times 2 = 16$ ($4n$), số tâm động = $8$ ($2n$), DNA = **$4c$**.
- **(2) Kì sau nguyên phân:** Mỗi NST kép tách tâm động thành 2 NST đơn tiến về 2 cực. Lúc này tế bào có **$16$ NST đơn** ($4n$), số chromatid = **$0$**, số tâm động = $16$ ($4n$), và vì tế bào chất chưa chia nên DNA trong cả tế bào vẫn là **$4c$**.
::
::step{number="2" title="Theo dõi giảm phân I và giảm phân II"}
- **(3) Kì giữa giảm phân I:** Tương đồng với trạng thái sau pha S nên có **$8$ NST kép** xếp 2 hàng, $16$ chromatid, $8$ tâm động, DNA = **$4c$**.
- **(4) Kì sau giảm phân II:** Sau GP I, mỗi tế bào con chỉ còn $n = 4$ NST kép ($2c$). Khi vào kì sau GP II, 4 NST kép tách tâm động thành **$8$ NST đơn** ($2n$), số chromatid = **$0$**, số tâm động = $8$ ($2n$), hàm lượng DNA trong tế bào này = **$2c$**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Quan sát một tế bào động vật dưới kính hiển vi, người ta thấy trong tế bào có $5$ NST kép khác hẳn nhau về kích thước và hình dạng (1 chiếc tâm giữa rất dài, 1 chiếc tâm lệch cỡ vừa, 3 chiếc tâm mút ngắn dần không giống nhau) đang xếp thành **1 hàng** trên mặt phẳng xích đạo của thoi phân bào. Hãy xác định kì phân bào hiện tại của tế bào này và suy ra bộ NST lưỡng bội $2n$ của loài.

:::step-walkthrough
::step{number="1" title="Áp dụng cây 3 câu hỏi nhận diện"}
- Câu 1: NST đang ở trạng thái **kép**.
- Câu 2: Xếp **1 hàng** trên mặt phẳng xích đạo $\implies$ chỉ có thể là kì giữa nguyên phân hoặc kì giữa giảm phân II.
::
::step{number="2" title="Kiểm tra tính cặp đôi tương đồng"}
Câu 3: $5$ NST kép là số lẻ và không chiếc nào giống chiếc nào (không tồn tại thành từng cặp tương đồng). Vì thế tế bào không thể đang ở kì giữa nguyên phân ($2n$ luôn chẵn và có cặp tương đồng ở loài sinh sản hữu tính), mà chắc chắn đang ở **kì giữa giảm phân II** với $n = 5$. Suy ra bộ NST lưỡng bội của loài là **$2n = 10$**.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu hình vẽ cho thấy 6 NST kép (gồm 3 cặp giống nhau từng đôi) xếp 1 hàng thì đó là kì nào?"}
Có đủ 3 cặp NST tương đồng xếp chung 1 hàng, nên đó là **kì giữa nguyên phân** của loài có bộ NST $2n = 6$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Đồ thị hàm lượng DNA nhân của một tế bào sinh tinh ($2n = 8$, pha $G_1$ có $2c = 4{,}0\text{ pg}$) trải qua quá trình phân bào biến thiên theo các mốc thời gian liên tiếp:
- Từ $t_0 \to t_1$: giữ mức ngang $4{,}0\text{ pg}$.
- Từ $t_1 \to t_2$: tăng dốc tuyến tính từ $4{,}0\text{ pg} \to 8{,}0\text{ pg}$.
- Từ $t_2 \to t_3$: giữ mức ngang $8{,}0\text{ pg}$, tại cuối $t_3$ rơi thẳng đứng từ $8{,}0\text{ pg} \to 4{,}0\text{ pg}$.
- Từ $t_3 \to t_4$: giữ mức ngang $4{,}0\text{ pg}$, tại cuối $t_4$ rơi thẳng đứng từ $4{,}0\text{ pg} \to 2{,}0\text{ pg}$.
Xét tính đúng sai của bốn phát biểu sau:

- a) Khoảng thời gian $t_1 \to t_2$ tương ứng với pha S của kì trung gian.
- b) Trong khoảng $t_3 \to t_4$, mỗi tế bào chứa $8$ NST kép.
- c) Nếu trục tung đo "hàm lượng DNA trong một tế bào", bước nhảy từ $8{,}0\text{ pg}$ xuống $4{,}0\text{ pg}$ tại $t_3$ xảy ra ngay sau khi phân chia tế bào chất của giảm phân I kết thúc.
- d) Kết thúc tại $t_4$, mỗi tinh trùng hình thành chứa $4$ NST đơn và $2{,}0\text{ pg}$ DNA.

:::method-compare
::method-tab{title="Góc nhìn 1: Đối chiếu đường gấp khúc 2c -> 4c -> 2c -> 1c"}
- Ý a) **Đúng.** Đoạn dốc tăng từ $2c$ ($4{,}0\text{ pg}$) lên $4c$ ($8{,}0\text{ pg}$) chính là pha S nhân đôi DNA.
- Ý b) **Sai.** Sau khi kết thúc giảm phân I tại $t_3$, hàm lượng DNA giảm từ $4c \to 2c$ ($4{,}0\text{ pg}$) và số NST đã giảm một nửa về đơn bội kép, nên trong khoảng $t_3 \to t_4$ (giảm phân II trước kì sau II) mỗi tế bào chỉ chứa **$n = 4$ NST kép** (không phải $8$).
- Ý c) **Đúng.** Khi đo theo *một tế bào*, tổng DNA chỉ giảm một nửa sau khi màng sinh chất chia đôi hoàn tất tế bào chất ở cuối kì cuối I. (Nếu đo theo *một nhân*, bước nhảy sẽ xảy ra sớm hơn ngay khi màng nhân mới tách đôi).
- Ý d) **Đúng.** Cuối giảm phân II tạo 4 tinh trùng đơn bội ($n = 4$ NST đơn, hàm lượng $1c = 2{,}0\text{ pg}$).
::
::method-tab{title="Góc nhìn 2: Kiểm chứng trạng thái NST tại từng bậc ngang"}
Đọc nhanh 4 bậc ngang theo quy luật giảm phân:
1. Bậc đầu ($4{,}0\text{ pg} = 2c$): $G_1$ có $2n = 8$ NST đơn.
2. Bậc đỉnh ($8{,}0\text{ pg} = 4c$): $G_2$ và toàn bộ GP I có $2n = 8$ NST kép.
3. Bậc giữa ($4{,}0\text{ pg} = 2c$ sau bước nhảy đầu): đầu đến giữa GP II có **$n = 4$ NST kép** (bác bỏ ngay ý b).
4. Bậc đáy ($2{,}0\text{ pg} = 1c$): tinh trùng có $n = 4$ NST đơn.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Tính toán số tế bào con, NST môi trường và giao tử" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng thuộc lòng công thức mà hãy hiểu phép đếm:
- **Nguyên phân $k$ lần liên tiếp từ $a$ tế bào mẹ ($2n$):** Mỗi lần chia đôi nhân số lượng lên 2, nên sau $k$ lần thu được $a \cdot 2^k$ tế bào con. Trong đó vẫn giữ lại đúng $a \cdot 2n$ NST ban đầu của các tế bào mẹ, nên số NST đơn mới tương đương môi trường phải cung cấp là:
  $$\text{Tổng NST ở con} - \text{NST của mẹ ban đầu} = a \cdot 2n \cdot 2^k - a \cdot 2n = a \cdot 2n(2^k - 1).$$
- **Số thoi phân bào:** Mỗi lần 1 tế bào bước vào phân chia cần dựng đúng 1 bộ khung thoi phân bào. Trong $k$ đợt nguyên phân từ $a$ tế bào, có $a(1 + 2 + \dots + 2^{k-1}) = a(2^k - 1)$ lượt phân bào, nên cần $a(2^k - 1)$ thoi phân bào. Còn trong **giảm phân** của 1 tế bào sinh dục chín, có 1 lần chia ở GP I (1 thoi) và 2 tế bào con chia tiếp ở GP II (2 thoi), tổng cộng cần **3 thoi phân bào**.
- **Giao tử và thụ tinh:** 1 tế bào sinh tinh tạo 4 tinh trùng đều có khả năng thụ tinh; 1 tế bào sinh trứng chỉ tạo **1 trứng** duy nhất (dồn hết tế bào chất) và 3 thể cực tiêu biến. Mỗi hợp tử cần đúng 1 tinh trùng kết hợp với 1 trứng.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Có $3$ tế bào sinh dưỡng của một loài có bộ NST $2n = 14$ cùng nguyên phân liên tiếp $4$ lần bình thường. Tính số tế bào con tạo thành, tổng số NST đơn trong các tế bào con, số NST đơn môi trường cung cấp và số thoi phân bào hình thành.

:::step-walkthrough
::step{number="1" title="Tính số tế bào con và tổng số NST"}
- Số tế bào con: $3 \times 2^4 = 3 \times 16 = 48$ tế bào.
- Tổng số NST đơn trong 48 tế bào con: $48 \times 14 = 672$ NST đơn.
::
::step{number="2" title="Trừ phần vốn ban đầu để tìm NST môi trường và tính số thoi"}
- Số NST đơn môi trường cung cấp: $672 - 3 \times 14 = 3 \times 14 \times (2^4 - 1) = 42 \times 15 = 630$ NST đơn.
- Số thoi phân bào: $3 \times (2^4 - 1) = 3 \times 15 = 45$ thoi.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một cơ thể đực có $100$ tế bào sinh tinh giảm phân tạo tinh trùng với hiệu suất thụ tinh của tinh trùng là $5\%$. Một cơ thể cái cùng loài có một số tế bào sinh trứng giảm phân tạo trứng với hiệu suất thụ tinh của trứng là $25\%$. Giả sử tất cả số tinh trùng thụ tinh đều kết hợp với số trứng trên để tạo hợp tử. Tính số hợp tử tạo thành và số tế bào sinh trứng cần thiết của cơ thể cái.

:::step-walkthrough
::step{number="1" title="Tính số tinh trùng và số hợp tử tạo thành"}
- $100$ tế bào sinh tinh giảm phân tạo $100 \times 4 = 400$ tinh trùng.
- Với hiệu suất thụ tinh $5\%$, số tinh trùng thụ tinh (bằng đúng số hợp tử) là:
  $$400 \times 5\% = 20\text{ hợp tử}.$$
::
::step{number="2" title="Truy ngược số tế bào trứng và số tế bào sinh trứng"}
- Vì mỗi hợp tử do 1 trứng kết hợp với 1 tinh trùng tạo thành, số trứng đã thụ tinh cũng bằng $20$.
- Hiệu suất thụ tinh của trứng là $25\%$, suy ra tổng số trứng tạo ra là $\frac{20}{25\%} = 80$ trứng.
- Vì mỗi tế bào sinh trứng chỉ tạo ra $1$ trứng (cùng 3 thể cực tiêu biến), số tế bào sinh trứng cần thiết là **$80$ tế bào** (kèm $240$ thể cực).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu 2 tế bào A và B nguyên phân lần lượt 3 lần và 5 lần thì tổng số tế bào con bằng bao nhiêu?"}
Không gộp chung số mũ được, phải cộng riêng từng nhánh: $2^3 + 2^5 = 8 + 32 = 40$ tế bào con.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Từ $2$ tế bào mầm sinh dục đực ban đầu ($2n = 24$) của một loài động vật, cả hai cùng nguyên phân một số lần bằng nhau. Tất cả các tế bào con sinh ra đều bước vào giảm phân bình thường tạo $256$ tinh trùng.
1. Tìm số lần nguyên phân $k$ của mỗi tế bào mầm ban đầu.
2. Tính tổng số NST đơn mà môi trường cung cấp cho cả quá trình (từ lúc bắt đầu nguyên phân đến khi kết thúc giảm phân) và tổng số thoi phân bào đã hình thành.

:::method-compare
::method-tab{title="Góc nhìn 1: Tách hai chặng nguyên phân và giảm phân"}
- **Tìm $k$:** Gọi số tế bào con tạo thành sau nguyên phân là $M = 2 \cdot 2^k$. Mỗi tế bào này bước vào giảm phân tạo $4$ tinh trùng, nên $4 \cdot 2 \cdot 2^k = 256 \implies 2^k = 32 \implies k = 5$ lần. Số tế bào bước vào giảm phân là $64$ tế bào.
- **Chặng nguyên phân:**
  - NST môi trường cung cấp: $2 \times 24 \times (2^5 - 1) = 48 \times 31 = 1488$ NST đơn.
  - Thoi phân bào: $2 \times (2^5 - 1) = 62$ thoi.
- **Chặng giảm phân (cho 64 tế bào sinh tinh):**
  - Trước giảm phân I, mỗi tế bào nhân đôi 1 lần nên môi trường cung cấp thêm: $64 \times 24 = 1536$ NST đơn.
  - Số thoi phân bào giảm phân: $64 \times 3 = 192$ thoi.
- **Tổng cả hai chặng:** $1488 + 1536 = 3024$ NST đơn và $62 + 192 = 254$ thoi phân bào.
::
::method-tab{title="Góc nhìn 2: Bảo toàn NST đầu-cuối (1 phép tính gọn)"}
- Kiểm tra bằng bảo toàn tổng NST: toàn bộ $256$ tinh trùng đơn bội ($n = 12$) ở cuối quá trình chứa tổng cộng $256 \times 12 = 3072$ NST đơn.
- Số NST có sẵn trong $2$ tế bào mầm ban đầu là $2 \times 24 = 48$ NST đơn.
- Vì không có NST nào bị mất đi trong nguyên phân và giảm phân bình thường, số NST đơn môi trường cung cấp xuyên suốt cả hai giai đoạn đúng bằng:
  $$3072 - 48 = 3024\text{ NST đơn!}$$
Cách kiểm tra này giúp em chốt đáp án chỉ trong 10 giây và khớp tuyệt đối với kết quả cộng hai chặng.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Rối loạn phân li NST trong giảm phân" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi giảm phân gặp sự cố "dính NST không tách", hậu quả khác nhau hoàn toàn tùy thuộc lỗi xảy ra ở **Giảm phân I** hay **Giảm phân II**. Em chỉ cần nhớ đúng hình ảnh của hai lần phân chia:

1. **Giảm phân I là chia cặp tương đồng ($Aa$ tách $A$ sang 1 bên, $a$ sang 1 bên):** Nếu cặp $Aa$ không phân li ở kì sau I, cả hai NST kép $AA$ và $aa$ kéo nhau về cùng 1 cực. Sang giảm phân II tách tâm động bình thường sẽ tạo ra **2 giao tử thừa ($Aa$, kí hiệu $n+1$)** và **2 giao tử thiếu ($0$, kí hiệu $n-1$)**. Vậy lỗi ở GP I làm **$100\%$ giao tử của tế bào đó bị lệch bội** và giao tử thừa mang **hai allele khác nhau ($Aa$)**.
2. **Giảm phân II là tách 2 chromatid chị em giống hệt nhau ($AA \to A$ và $A$):** Nếu một nhánh không tách ở tâm động tại kì sau II, nhánh đó tạo ra **1 giao tử thừa ($AA$, $n+1$)** và **1 giao tử thiếu ($0$, $n-1$)**, trong khi nhánh còn lại vẫn chia bình thường tạo **2 giao tử bình thường ($a$, $n$)**. Vậy lỗi 1 nhánh ở GP II tạo **$50\%$ bình thường ($n$) : $50\%$ lệch bội ($n+1$ và $n-1$)**, và giao tử thừa mang **hai allele giống hệt nhau ($AA$ hoặc $aa$)**.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một tế bào sinh tinh của cơ thể có kiểu gene $AaBb$ (hai cặp gene nằm trên hai cặp NST tương đồng khác nhau) giảm phân bình thường. Hỏi tế bào này tạo ra bao nhiêu loại tinh trùng nếu: (a) không có trao đổi chéo, và (b) có trao đổi chéo tại 1 điểm trên cặp $Aa$?

:::step-walkthrough
::step{number="1" title="Trường hợp không có trao đổi chéo"}
Ở kì giữa I, một tế bào chỉ có thể chọn **1 trong 2** cách sắp xếp trên mặt phẳng xích đạo (hoặc $A$ đi cùng $B$, $a$ đi cùng $b$; hoặc $A$ đi cùng $b$, $a$ đi cùng $B$). Giả sử $A$ đi cùng $B$, sau GP I tạo $(AABB)$ và $(aabb)$, qua GP II tạo **$2\text{ }AB$ và $2\text{ }ab$**. Vậy **1 tế bào sinh tinh** không trao đổi chéo luôn chỉ tạo **2 loại tinh trùng** (tỉ lệ $1:1$).
::
::step{number="2" title="Trường hợp có trao đổi chéo 1 điểm trên cặp Aa"}
Thực chất mỗi NST kép trong cặp tương đồng mang các allele giống nhau trên 2 chromatid chị em ($AA$ với $aa$), nên trao đổi chéo giữa $A$ và $a$ chỉ tạo vẫn đúng $A$ và $a$ (nếu chỉ xét đúng 1 gene $Aa$ trên cặp đó thì vẫn ra $2$ loại; nhưng nếu trên cùng cặp NST đó có thêm cặp gene dị hợp thứ hai $Dd$, tức $\frac{AD}{ad}$, trao đổi chéo tại 1 điểm sẽ tạo tối đa **4 loại tinh trùng** tỉ lệ $1:1:1:1$).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Xét hai tế bào sinh tinh có cùng kiểu gene $AaBb$ ($2n = 4$, mỗi gene trên 1 NST, không trao đổi chéo).
- Tế bào 1 có cặp $Aa$ không phân li ở giảm phân I, giảm phân II bình thường.
- Tế bào 2 có giảm phân I bình thường, nhưng ở giảm phân II thì 1 trong 2 tế bào con có NST kép mang $A$ không phân li.
Hãy viết các loại giao tử có thể tạo ra của mỗi tế bào và chỉ ra cách nhận biết giao tử nào là hậu quả của lỗi GP I, giao tử nào của lỗi GP II.

:::step-walkthrough
::step{number="1" title="Viết giao tử của Tế bào 1 (lỗi GP I)"}
Ở GP I, cả cặp $AA$ và $aa$ cùng đi với, giả sử là $BB$, về một cực; cực kia chỉ nhận $bb$. Sau GP II bình thường thu được **$2\text{ }AaB$ ($n+1$) và $2\text{ }b$ ($n-1$)** (hoặc $2\text{ }Aab$ và $2\text{ }B$). Toàn bộ 4 tinh trùng đều lệch bội.
::
::step{number="2" title="Viết giao tử của Tế bào 2 (lỗi 1 nhánh GP II)"}
Sau GP I bình thường thu được $(AABB)$ và $(aabb)$. Nhánh $(aabb)$ chia bình thường cho **$2\text{ }ab$ ($n$)**. Nhánh $(AABB)$ có $AA$ không tách nên cho **$1\text{ }AAB$ ($n+1$) và $1\text{ }B$ ($n-1$)**.
Dấu hiệu phân biệt rõ rệt: giao tử thừa mang **$Aa$** (2 allele khác nhau) do lỗi GP I, còn giao tử thừa mang **$AA$** (2 allele giống nhau) do lỗi GP II.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề hỏi tỉ lệ giao tử lệch bội của một tế bào sinh trứng bị lỗi cặp Aa ở GP I thì bằng bao nhiêu?"}
1 tế bào sinh trứng chỉ tạo ra **1 trứng duy nhất**. Vì cả 2 nhánh sau GP I đều lệch bội ($n+1$ và $n-1$), tế bào trứng tạo ra chắc chắn bị lệch bội (tỉ lệ $100\%$).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Xét 3 tế bào sinh tinh của một cơ thể động vật có kiểu gene $AaBb$ ($2n = 4$, mỗi cặp gene nằm trên một cặp NST tương đồng, không xảy ra trao đổi chéo). Trong quá trình giảm phân: tế bào 1 giảm phân bình thường; tế bào 2 có cặp NST mang $Aa$ không phân li ở giảm phân I, giảm phân II bình thường; tế bào 3 giảm phân I bình thường nhưng ở giảm phân II, chỉ một trong hai tế bào con xảy ra hiện tượng NST kép mang allele $B$ không tách ở tâm động. Tính tổng số tinh trùng lệch bội và tìm số loại giao tử tối đa có thể thu được từ 3 tế bào sinh tinh trên.

:::method-compare
::method-tab{title="Góc nhìn 1: Lập sơ đồ cây và bảng đếm theo nhánh GP I"}
Tổng số tinh trùng tạo thành từ 3 tế bào là $3 \times 4 = 12$ tinh trùng. Để thu được **số loại giao tử tối đa**, ta chọn hướng sắp xếp ở kì giữa I của mỗi tế bào sao cho các giao tử không bị trùng nhau:

| Tế bào | Lỗi phân li | Giao tử tạo thành | Lệch bội ($n \pm 1$) | Số loại mới đóng góp |
| --- | --- | --- | --- | --- |
| Tế bào 1 | Bình thường | $2\text{ }Ab$, $2\text{ }aB$ ($n$) | $0$ | 2 ($Ab, aB$) |
| Tế bào 2 | Lỗi $Aa$ ở GP I | $2\text{ }AaB$, $2\text{ }b$ | $4$ | 2 ($AaB, b$) |
| Tế bào 3 | GP I tạo $(AABB), (aabb)$; lỗi $BB$ ở nhánh 1 GP II | $2\text{ }ab$ ($n$), $1\text{ }ABB$, $1\text{ }A$ | $2$ | 3 ($ab, ABB, A$) |
| **Tổng 3 tế bào** | **Không trùng lặp giao tử** | **12 tinh trùng** | **$6$ ($50\%$)** | **$2 + 2 + 3 = 7$ loại** |

Tổng số tinh trùng lệch bội là $0 + 4 + 2 = 6$ (gồm $3$ tinh trùng $n+1$ và $3$ tinh trùng $n-1$), số loại giao tử tối đa là **7 loại**.
::
::method-tab{title="Góc nhìn 2: Kiểm chứng bảo toàn allele và tìm biên tối thiểu"}
- **Kiểm tra bảo toàn allele:** Trước giảm phân, 3 tế bào $AaBb$ nhân đôi thành $3 \times (AAaaBBbb)$, tức phải có đúng $6A, 6a, 6B, 6b$ phân phối vào 12 tinh trùng. Cộng trực tiếp từ tập $\{2\text{ }Ab, 2\text{ }aB, 2\text{ }AaB, 2\text{ }b, 2\text{ }ab, 1\text{ }ABB, 1\text{ }A\}$:
  - Tổng $A = 2 + 2 + 1 + 1 = 6$; tổng $a = 2 + 2 + 2 = 6$; tổng $B = 2 + 2 + 2 = 6$; tổng $b = 2 + 2 + 2 = 6$ (khớp tuyệt đối!).
- **Kiểm tra câu hỏi biến thể (số loại tối thiểu):** Nếu tế bào 1 sắp xếp trùng hướng với tế bào 3 (tạo $2\text{ }AB$ và $2\text{ }ab$) thì giao tử $ab$ của tế bào 3 bị trùng với tế bào 1; khi đó số loại giao tử tối thiểu giảm xuống còn $7 - 1 = 6$ loại.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Học sinh mất điểm ở Chương 3 thường vướng ở bốn lỗi đếm nhỏ dưới đây. Hãy dùng chúng như danh sách kiểm tra nhanh ngay trước khi chốt đáp số.

::trap-alert{title="Vướng 1: Đánh đồng 0 chromatid ở kì sau với 0 DNA, hoặc đếm sai tâm động"}
Ở kì sau nguyên phân, mỗi NST kép tách thành 2 NST đơn nên **số chromatid lập tức bằng $0$**. Tuy nhiên các phân tử DNA vẫn còn nguyên trong tế bào cho đến khi màng sinh chất cắt đôi xong, nên **hàm lượng DNA vẫn giữ nguyên là $4c$**! Tương tự, một NST kép có 2 chromatid nhưng chỉ có **1 tâm động** duy nhất, nên số tâm động luôn bằng đúng số NST ($2n$ ở kì giữa nguyên phân, $4n$ ở kì sau nguyên phân).
::

::trap-alert{title="Vướng 2: Tưởng giảm phân nhân đôi DNA 2 lần và đếm nhầm số thoi phân bào"}
Giảm phân gồm 2 lần phân bào liên tiếp (GP I và GP II) nhưng **DNA chỉ nhân đôi duy nhất 1 lần** ở pha S trước GP I; giữa GP I và GP II hoàn toàn không có pha S. Ngoài ra, một tế bào giảm phân tạo tổng cộng **3 thoi phân bào** (1 thoi ở GP I và 2 thoi ở GP II), không phải 2 thoi.
::

::trap-alert{title="Vướng 3: Nhầm hình vẽ kì giữa II với kì giữa nguyên phân, và nhầm giao tử Aa với AA"}
Khi gặp hình vẽ các NST kép xếp **1 hàng** trên mặt phẳng xích đạo, đừng vội chọn kì giữa nguyên phân: hãy nhìn xem các NST đó có đi thành **từng cặp giống nhau** không. Nếu 4 NST kép khác hẳn nhau kích thước, đó là **kì giữa II ($n = 4 \implies 2n = 8$)**. Còn với giao tử lệch bội, nhớ quy tắc: **lỗi GP I cho giao tử $Aa$**, **lỗi GP II cho giao tử $AA$ hoặc $aa$**.
::

::trap-alert{title="Vướng 4: Nhầm giữa số NST môi trường cung cấp với tổng số NST ở tế bào con"}
Với $a$ tế bào $2n$ nguyên phân $k$ lần, tổng số NST đơn có trong các tế bào con là $a \cdot 2n \cdot 2^k$, nhưng số NST đơn tương đương **môi trường cung cấp** phải trừ đi vốn ban đầu là $a \cdot 2n(2^k - 1)$. Ở câu hỏi giảm phân sinh trứng, luôn nhớ **1 tế bào sinh trứng chỉ tạo 1 trứng** (kèm 3 thể cực tiêu biến), không nhân 4 như tế bào sinh tinh.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi xây dựng học liệu và bộ mô phỏng cho `bio-10-03`:

### Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Khối đồng hồ chu kì tế bào tương tác (`ConceptReader` + đồ thị vòng tròn).** Hiển thị vòng tròn 24 giờ cho thấy pha M chỉ chiếm lát cắt mỏng ($1-2\text{ giờ}$), $90\%$ thời gian là kì trung gian, kèm 3 biển dừng tại $G_1$/S, $G_2$/M và M.
2. **Khối phim từng khung hình kèm thanh trượt đồng bộ 4 chỉ số (`bio-cell-division`).** Chạy song song nguyên phân và giảm phân qua từng kì với cặp NST 2 màu bố/mẹ và bảng 4 đồng hồ nhảy số tự động (`NST`, `Chromatid`, `Tâm động`, `DNA`).
3. **Khối cây quyết định 3 câu hỏi nhận diện hình phân bào.** Chốt nhanh trạng thái kép/đơn, xếp 2 hàng/1 hàng/2 cực, và tính đối xứng cặp tương đồng trong 10 giây.
4. **Khối luyện tập đảo chiều (`BackwardStepperDrill`).** Cho đồ thị hàm lượng DNA ($2c \to 4c \to 2c \to 1c$) hoặc bảng flow cytometry có thuốc ức chế, yêu cầu học sinh suy ngược điểm chặn thuốc và hình thái NST.
5. **Khối phân loại nhanh (`LogicTileSorterManipulative`).** Kéo thả 12 sự kiện phân bào vào 3 giỏ "Chỉ ở nguyên phân", "Chỉ ở giảm phân I", và "Có ở cả nguyên phân và giảm phân II".

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn và giới hạn thực tế:**
  - `ComarkMarkdownRenderer`, `LogicTileSorterManipulative` và `BarModelManipulative` (chia tỉ lệ thời gian $G_1 : S : G_2 : M$) dùng tốt ngay.
  - `bio-diagram` hiện tại (`StemMarkdownRenderer.tsx` dòng 2663-2780) không vẽ được NST đơn/kép, thoi phân bào, tiếp hợp trao đổi chéo hay 8 kì giảm phân.
  - `math-2d` chỉ vẽ hàm liên tục, không vẽ được đồ thị bậc thang đứt đoạn $4c \to 2c \to 1c$ hay histogram flow cytometry.
  - `ParameterSandboxManipulative` khóa tuyến tính, không mô phỏng được hàm mũ $N = a \cdot 2^k$.
- **Khối cần xây mới hoặc nâng cấp:**
  1. **Xây mới `bio-cell-division`** (khung hình NST đồng bộ 4 chỉ số cho nguyên phân và giảm phân, tối đa $2n = 8$ trên di động, hỗ trợ trao đổi chéo và không phân li).
  2. **Mở rộng `bio-curve-chart`** (từ `bio-10-02`) thêm chế độ đồ thị bậc thang `dna_cycle_step` và biểu đồ `flow_cytometry`.
  3. **Khối MDC `::cell-stage-quiz`** gắn ảnh tiêu bản thật hoặc khung vẽ với 3 ô điền nhanh: Tên kì, Bộ NST $2n$, Số chromatid.

````markdown
```bio-cell-division
{
  "mode": "meiosis",
  "diploid2n": 4,
  "highlightStage": "metaphase_1",
  "crossingOver": true,
  "nondisjunction": { "stage": "anaphase_1", "pairIndex": 0 },
  "showMetricsBar": true,
  "metrics": {
    "chromosomes": "2n = 4 (kép)",
    "chromatids": "4n = 8",
    "centromeres": "2n = 4",
    "dnaContent": "4c"
  }
}
```
````

````markdown
```bio-curve-chart
{
  "chartType": "dna_cycle_step",
  "title": "Hàm lượng DNA nhân qua nguyên phân và giảm phân",
  "xAxis": { "label": "Tiến trình phân bào", "phases": ["G1", "S", "G2", "GP I", "GP II"] },
  "yAxis": { "label": "Hàm lượng DNA", "ticks": ["1c", "2c", "4c"] },
  "series": [
    { "id": "meiosis", "label": "Giảm phân", "points": [[0,2],[1,2],[2,4],[3,4],[3.01,2],[4,2],[4.01,1],[5,1]] }
  ],
  "checkpoints": [
    { "x": 1, "label": "Checkpoint G1/S" },
    { "x": 3, "label": "Checkpoint M" }
  ]
}
```
````

````markdown
::cell-stage-quiz
---
prompt: "Quan sát tế bào đang phân bào dưới đây và xác định kì phân bào cùng bộ NST 2n của loài."
diagramRef: "meiosis_anaphase_2_2n6"
expectedStage: "Kì sau II"
expected2n: 6
expectedChromatids: 0
hint: "Đếm số NST đơn đang tiến về mỗi cực (3 NST đơn) và kiểm tra xem chúng có tạo thành cặp tương đồng hay không."
---
::
````

### Cấu trúc bài tập tương tự và liên kết đề thi

| Template bài toán | Tham số sinh tự động | Ràng buộc hợp lệ bắt buộc | Biến thể chống học vẹt |
| --- | --- | --- | --- |
| Đồ thị flow cytometry và thuốc ức chế | $T \in \{16, 20, 24, 30\}\text{ giờ}$; $2n \in \{8, 16, 24, 40, 46\}$; $2c \in \{3{,}2; 6{,}4; 7{,}0\}\text{ pg}$ | $t_{G1}+t_S+t_{G2}+t_M = T$; % đối chứng khớp tỉ lệ thời gian trong $\pm 1\%$ | Đổi sang ức chế $G_2$/M (dồn $4c$ còn màng nhân) hoặc rút ngắn xử lí xuống $0{,}5 T$ |
| Nhận diện kì và bộ NST từ hình | $2n \in \{4, 6, 8\}$; chọn 1 trong 6 kì (giữa/sau NP, GP I, GP II) | Vẽ đúng cặp kích thước (tâm giữa, tâm lệch) và 2 màu bố/mẹ | Xoay hình 90 độ (cực nằm ngang) tránh học sinh nhớ vị trí rập khuôn |
| Rối loạn phân li $m$ tế bào sinh dục | $m \in \{2, 3, 4, 5\}$; 2 hoặc 3 cặp dị hợp ($AaBb, AaBbDd$); lỗi GP I hoặc GP II | Mỗi tế bào sinh tinh tạo 4 giao tử, bảo toàn tổng số bản sao từng allele | Đổi sang tế bào sinh trứng (1 trứng/tế bào làm thu hẹp số loại tối đa) |
| Nguyên phân kết hợp giảm phân | $a \in \{1, 2, 4, 5\}$; $k \in \{3, 4, 5\}$; $2n \in \{8, 14, 24, 46\}$ | Kết quả số NST hoặc hiệu suất thụ tinh gọn tối đa 4 ký tự | Các tế bào ban đầu có số lần nguyên phân không bằng nhau ($k_1 \neq k_2$) |

- **Liên kết kỳ thi:**
  - **THPT Quốc gia 2025:** Hình vẽ nhận diện kì phân bào, thí nghiệm thuốc ức chế chu kì tế bào (colchicine, thuốc hóa trị) ở Phần II Đúng/Sai; tính số NST, số tinh trùng, số loại giao tử tối đa hoặc hàm lượng DNA (pg) ở Phần III.
  - **HSA (ĐHQG Hà Nội):** Nhận diện kì sau I, kì sau II từ hình vẽ và đột biến gene kiểm soát chu kì trong bệnh ung thư.
  - **V-ACT (ĐHQG TP.HCM):** Đọc hiểu liệu pháp hóa trị nhắm pha S/thoi phân bào (giải thích tác dụng phụ rụng tóc, loét niêm mạc ruột).
  - **TSA (ĐHBK Hà Nội):** Biểu đồ flow cytometry và bảng đếm số tế bào từng kì trên tiêu bản tính thời lượng tuyệt đối từng pha.
- **Mạch kết nối Sinh học 11 và 12:** Nối sang `bio-10-05` (vi nhân giống, lưỡng bội hóa hạt phấn bằng colchicine), `bio-11-04` và `bio-11-05` (mô phân sinh, hình thành hạt phấn/túi phôi), `bio-12-02` (đột biến lệch bội $2n \pm 1$ và đa bội $3n, 4n$), `bio-12-03` (cơ sở tế bào học của quy luật Mendel và hoán vị gene Morgan).

### Điểm mù kỹ thuật cần lưu ý

1. **Visual literacy từ hình vẽ sang ảnh tiêu bản rễ hành thật:** Trên tiêu bản nhuộm carmine thực tế, NST dính cụm tím đậm khó phân biệt kì đầu muộn với kì giữa sớm. Cần ghép cặp ảnh tiêu bản thật bên cạnh lớp vẽ nét phác thảo (overlay tracing).
2. **Hiển thị trên màn hình di động 375px:** Đặt 8 ô giảm phân thành hàng ngang làm NST nhỏ chỉ vài pixel. `bio-cell-division` nên dùng thẻ trượt từng kì (interactive scrubber) hoặc đối chiếu từng cặp 2 kì vừa khít chiều rộng 343px.
3. **Thiếu mô phỏng tương tác kéo NST và tạo lỗi phân li:** Cho phép bấm công tắc "Gây dính 1 cặp ở GP I" hoặc "Gây dính 1 NST kép ở GP II" để quan sát trực tiếp 4 giao tử cuối cùng hình thành.
4. **Khoảng trống thực hành làm tiêu bản NST:** Cần giải thích vai trò cố định rễ hành trong dung dịch Carnoy, ngâm thủy phân HCl 1N ở $60^\circ\text{C}$ (làm mềm thành tế bào và tách rời tế bào mô phân sinh đỉnh rễ) trước khi nhuộm ép lam kính.
5. **Liên kết liên môn:** Toán học (cấp số nhân $2^k$, tổ hợp $2^{n-1}$ cách sắp xếp kì giữa I tạo $2^n$ loại giao tử, xác suất lệch bội), Y sinh học (5-fluorouracil chặn pha S, paclitaxel khóa vi ống pha M, sàng lọc trước sinh NIPT), Tin học (mô phỏng máy trạng thái hữu hạn finite state machine cho chu kì tế bào với 3 điểm kiểm soát).
