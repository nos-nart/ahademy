---
topicId: "math-11-ch05-parallel-relations-in-space"
subject: "math"
grade: 11
chapterNumber: 5
title: "Quan hệ song song trong không gian"
gdpt2018Textbooks:
  kntt: "Tập 1, Chương IV (Bài 10: Đường thẳng và mặt phẳng trong không gian; Bài 11: Hai đường thẳng song song; Bài 12: Đường thẳng và mặt phẳng song song; Bài 13: Hai mặt phẳng song song; Bài 14: Phép chiếu song song)"
  ctst: "Tập 1, Chương IV (Bài 1: Điểm, đường thẳng và mặt phẳng trong không gian; Bài 2: Hai đường thẳng song song; Bài 3: Đường thẳng và mặt phẳng song song; Bài 4: Hai mặt phẳng song song; Bài 5: Phép chiếu song song)"
  cd: "Tập 1, Chương IV (Bài 1: Đường thẳng và mặt phẳng trong không gian; Bài 2: Hai đường thẳng song song trong không gian; Bài 3: Đường thẳng và mặt phẳng song song; Bài 4: Hai mặt phẳng song song; Bài 5: Hình lăng trụ và hình hộp; Bài 6: Phép chiếu song song. Hình biểu diễn của một hình không gian)"
examWeight:
  thpt: "2% đến 4% trực tiếp (nhận biết hình chóp, lăng trụ, hình hộp, phép chiếu song song), là nền tảng dựng hình bắt buộc cho toàn bộ Hình học không gian 11 và 12 (15% đến 20%)"
  hsa: "6% đến 8%"
  vact: "4% đến 6%"
  tsa: "6% đến 8%"
estimatedStudyHours: 22
prerequisites:
  - "math-10-ch04-triangle-trigonometry"
  - "math-08-thales-and-similar-triangles"
unlocks:
  - "math-11-ch08-perpendicular-relations-in-space"
  - "math-11-ch10-elective-topics-technical-drawing"
  - "math-12-ch02-vectors-and-oxyz"
---

# Chương 5: Quan hệ song song trong không gian

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nếu mới bước vào Hình học không gian mà em thấy choáng vì các nét đứt, nét liền đan chéo nhau và không biết vì sao hai đường thẳng vẽ cắt nhau trên giấy lại được bảo là không cắt nhau, thì em hoàn toàn bình thường. Gần như bạn nào học tuần đầu tiên của Chương 5 cũng có cảm giác đó, bởi vì não bộ đang quen nhìn trên tờ giấy phẳng $2$ chiều nay chuyển sang căn phòng $3$ chiều.

Tin vui là em không cần có "năng khiếu tưởng tượng siêu phàm" mới giải được Hình không gian. Toàn bộ Chương 5 thực chất chỉ xoay quanh **một bí quyết duy nhất: nhốt bài toán 3D vào từng mặt phẳng 2D phẳng lì**.

Hãy hình dung ngay trong căn phòng em đang ngồi:

- **Hai đường thẳng chéo nhau:** Đường mép trần ngay trước mặt em và đường mép sàn ở bức tường bên phải không bao giờ gặp nhau, nhưng cũng không hề song song vì một đường chạy ngang, một đường chạy sâu vào trong. Ta không thể đặt chung một tấm kính phẳng nào chứa cả hai đường đó được.
- **Bí quyết tìm giao điểm:** Giống như khi chiếu một tia laser đâm xuyên qua tấm kính cửa sổ, muốn biết vết sáng nằm đâu trên tấm kính, em chỉ cần dựng một tấm bìa phẳng chứa tia laser cắt tấm kính thành một vạch thẳng (**giao tuyến**), rồi xem tia laser cắt vạch thẳng ấy tại đâu. Một khi đã chui vào cùng một mặt phẳng, mọi công cụ lớp 8, lớp 9 như đường trung bình, định lý Thales, hình bình hành hoạt động lại y nguyên!
- **Phép chiếu song song:** Chính là bóng nắng mặt trời (chùm tia song song) đổ bóng một khung cửa sổ hình vuông xuống nền sân thành hình bình hành. Dù góc vuông bị bóp méo, trung điểm vẫn đổ bóng thành trung điểm và hai cạnh song song vẫn cho hai bóng song song.

Chỉ cần giữ thói quen *"luôn hỏi hai đường này có nằm chung một mặt phẳng không"* trước khi nối cắt nhau, em sẽ thấy Hình học không gian trở nên cực kỳ rạch ròi và dễ kiểm soát.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
So với chương trình 2006, GDPT 2018 chuyển phần Phép biến hình trong mặt phẳng sang Chuyên đề học tập Toán 11, nên học sinh bước thẳng vào Hình học không gian từ giữa Học kỳ 1. Cả ba bộ sách đều nhấn mạnh bài **Phép chiếu song song** và tính chất bảo toàn tỷ số, đồng thời giảm bớt các bài dựng thiết diện quá lắt léo.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 5 bài (Bài 10 đến Bài 14). Gộp hình lăng trụ, hình hộp vào Bài 13 (Hai mặt phẳng song song). | 5 bài (Bài 1 đến Bài 5). Gộp hình lăng trụ, hình hộp, hình chóp cụt trong Bài 4 (Hai mặt phẳng song song). | 6 bài (Bài 1 đến Bài 6). Tách riêng Bài 5 (Hình lăng trụ và hình hộp) trước khi học Phép chiếu song song. |
| Thuật ngữ "Thiết diện" | Dùng cách diễn đạt "hình tạo bởi các đoạn giao tuyến của mặt phẳng với các mặt của hình chóp" kết hợp thuật ngữ thiết diện trong bài tập. | Trình bày rõ các ví dụ cắt khối đa diện bằng mặt phẳng song song với một mặt hoặc hai đường chéo nhau. | Minh họa trực quan mặt cắt khối gỗ, bánh kem, tòa nhà kiến trúc trước khi phát biểu định lý. |
| Phép chiếu song song | Bài 14. Làm rõ bảo toàn tỷ số $\frac{A'B'}{C'D'} = \frac{AB}{CD}$ và quy tắc vẽ hình biểu diễn đa giác, đường tròn. | Bài 5. Nhấn mạnh ảnh của các hình phẳng cơ bản và bài tập bóng đổ dưới ánh nắng mặt trời. | Bài 6. Kết nối chặt với Vẽ kỹ thuật (hình chiếu song song vật thể 3D). |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi thẻ dưới đây, em hãy đọc kỹ mạch tư duy ở phần gốc vấn đề, tự vẽ hình nháp đơn giản (vẽ nét đứt cho cạnh khuất, đừng vẽ ba cạnh bên trùng nhau) và đi lần lượt qua 3 ví dụ từ dễ đến khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Giao tuyến, giao điểm và chứng minh đồng quy" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Hai mặt phẳng phân biệt cắt nhau theo một đường thẳng gọi là **giao tuyến**, nên muốn vẽ giao tuyến chỉ cần tìm đúng **2 điểm chung phân biệt** rồi nối lại. Trong đó điểm chung thứ nhất thường lộ sẵn tên (cùng đỉnh $S$ hoặc tên điểm lặp lại), còn điểm chung thứ hai luôn sinh ra từ một cặp đường thẳng **cùng nằm trong một mặt phẳng thứ ba** (chẳng hạn cùng nằm trong mặt đáy $(ABCD)$) cắt nhau.

Muốn tìm giao điểm của đường thẳng $d$ và mặt phẳng $(P)$, hãy thực hiện quy trình 3 nhịp "nhốt vào phòng 2D":
1. Nhốt $d$ vào một mặt phẳng phụ $(Q)$ dễ nhìn thấy.
2. Tìm giao tuyến $\Delta = (Q) \cap (P)$.
3. Ngay trong mặt phẳng $(Q)$, lấy $I = d \cap \Delta$. Vì $I \in \Delta \subset (P)$ nên $I$ chính là giao điểm cần tìm.

Còn muốn chứng minh ba điểm thẳng hàng, hãy chỉ ra cả ba cùng thuộc giao tuyến của hai mặt phẳng phân biệt; muốn chứng minh ba đường đồng quy, hãy cho hai đường cắt nhau rồi chứng minh giao điểm đó nằm trên đường thứ ba (hoặc dùng định lý ba giao tuyến).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là tứ giác lồi ($AB$ không song song $CD$). Gọi $O = AC \cap BD$ và $E = AB \cap CD$. Tìm giao tuyến của $(SAC)$ với $(SBD)$, và giao tuyến của $(SAB)$ với $(SCD)$.

:::step-walkthrough
::step{number="1" title="Tìm hai điểm chung của (SAC) và (SBD)"}
- Điểm chung thứ nhất: $S \in (SAC) \cap (SBD)$.
- Trong mặt đáy $(ABCD)$, $AC$ và $BD$ đồng phẳng nên cắt nhau tại $O$. Ta có $O \in AC \subset (SAC)$ và $O \in BD \subset (SBD)$.
Vậy $(SAC) \cap (SBD) = SO$.
::
::step{number="2" title="Tìm hai điểm chung của (SAB) và (SCD)"}
- Điểm chung thứ nhất: $S \in (SAB) \cap (SCD)$.
- Trong mặt đáy $(ABCD)$, kéo dài hai cạnh đối $AB$ và $CD$ cắt nhau tại $E$. Vì $E \in AB \subset (SAB)$ và $E \in CD \subset (SCD)$, nên $E$ là điểm chung thứ hai.
Vậy $(SAB) \cap (SCD) = SE$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho tứ diện $ABCD$. Gọi $M, N$ lần lượt là trung điểm các cạnh $AB, AC$, và $P$ là điểm trên cạnh $AD$ sao cho $AP = 2PD$. Tìm giao điểm của đường thẳng $NP$ với mặt phẳng $(BCD)$ và suy ra giao tuyến của mặt phẳng $(MNP)$ với $(BCD)$.

:::step-walkthrough
::step{number="1" title="Nhốt NP vào mặt phẳng (ACD) để tìm giao điểm với (BCD)"}
Ta có $N \in AC$ và $P \in AD$, nên đường thẳng $NP$ nằm trọn trong mặt phẳng phụ $(ACD)$.
Giao tuyến của $(ACD)$ với $(BCD)$ là cạnh $CD$.
Trong mặt phẳng $(ACD)$, vì $\frac{AN}{AC} = \frac{1}{2} \neq \frac{2}{3} = \frac{AP}{AD}$ nên $NP$ không song song với $CD$, do đó $NP$ cắt $CD$ tại một điểm $E$.
Vì $E \in CD \subset (BCD)$, suy ra $E = NP \cap (BCD)$.
::
::step{number="2" title="Suy ra giao tuyến của (MNP) và (BCD)"}
Tương tự, $M \in AB$ và $P \in AD$ nên trong mặt phẳng $(ABD)$, $MP$ cắt $BD$ tại điểm $F$ (do $\frac{AM}{AB} = \frac{1}{2} \neq \frac{2}{3} = \frac{AP}{AD}$).
Khi đó cả $E$ và $F$ đều thuộc $(MNP)$ và đều thuộc $(BCD)$, nên giao tuyến của $(MNP)$ với $(BCD)$ chính là đường thẳng $EF$.
(Mở rộng: đoạn $MN, NP, PE?$, thiết diện thực ra là tam giác $MNP$? Chú ý: $E, F$ nằm ngoài các cạnh của tứ diện, còn $M, N, P$ nằm ngay trên $AB, AC, AD$, nên thiết diện của $(MNP)$ với tứ diện $ABCD$ chỉ là $\triangle MNP$, nhưng đường giao tuyến với đáy là đường thẳng $EF$! Ngoài ra, trong $\triangle ABC$, $MN \parallel BC$ nên thực chất $EF$ cũng song song với $MN$ và $BC$!).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao trên hình vẽ không được cho MN cắt BD?"}
Vì $MN \subset (ABC)$ còn $BD \subset (BCD)$, hai đường này không cùng nằm trong mặt phẳng nào cả (chúng chéo nhau). Chỉ có $MP$ mới nằm chung mặt $(ABD)$ với $BD$ nên mới cắt được $BD$ tại $F$!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là tứ giác lồi ($AC$ cắt $BD$ tại $O$). Một mặt phẳng $(\alpha)$ cắt các cạnh bên $SA, SB, SC, SD$ lần lượt tại bốn điểm $M, N, P, Q$. Chứng minh rằng ba đường thẳng $MP$, $NQ$ và $SO$ đồng quy.

:::method-compare
::method-tab{title="Góc nhìn 1: Tìm giao điểm hai đường đồng phẳng rồi chứng minh thuộc đường thứ ba"}
- Vì bốn điểm $M, N, P, Q$ là các giao điểm của mặt phẳng $(\alpha)$ với các cạnh của tứ giác $S.ABCD$, tứ giác $MNPQ$ nằm gọn trong $(\alpha)$ nên hai đường chéo $MP$ và $NQ$ đồng phẳng và cắt nhau tại một điểm $I$.
- Ta có $I \in MP$, mà $M \in SA$ và $P \in SC$ nên $MP \subset (SAC) \implies I \in (SAC)$.
- Tương tự, $I \in NQ$, mà $N \in SB$ và $Q \in SD$ nên $NQ \subset (SBD) \implies I \in (SBD)$.
Do đó $I$ thuộc giao tuyến của $(SAC)$ và $(SBD)$, tức $I \in SO$. Vậy ba đường thẳng $MP$, $NQ$, $SO$ đồng quy tại $I$.
::
::method-tab{title="Góc nhìn 2: Dùng định lý ba giao tuyến của ba mặt phẳng"}
Xét ba mặt phẳng phân biệt $(\alpha)$, $(SAC)$ và $(SBD)$. Các giao tuyến từng đôi một của chúng là:
- $(\alpha) \cap (SAC) = MP$.
- $(\alpha) \cap (SBD) = NQ$.
- $(SAC) \cap (SBD) = SO$.
Theo định lý về giao tuyến của ba mặt phẳng, ba giao tuyến $MP, NQ, SO$ hoặc đôi một song song hoặc đồng quy.
Nhưng $MP$ và $NQ$ là hai đường chéo của tứ giác lồi $MNPQ$ nên chúng cắt nhau tại $I$ (không thể song song). Vì thế loại khả năng song song, buộc ba đường thẳng $MP, NQ, SO$ phải đồng quy tại $I$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Đường thẳng song song đường thẳng và định lý ba giao tuyến" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Định lý về giao tuyến của ba mặt phẳng có một hệ quả cực kỳ lợi hại: **nếu hai mặt phẳng $(P)$ và $(Q)$ cắt nhau theo giao tuyến $d$ và lần lượt chứa hai đường thẳng song song $a \subset (P)$, $b \subset (Q)$, thì giao tuyến $d$ chắc chắn song song với $a$ và $b$** (hoặc trùng với một trong hai đường đó). Lý do rất tự nhiên: nếu $d$ cắt $a$, ba giao tuyến $a, b, d$ sẽ đồng quy, buộc $a$ và $b$ phải cắt nhau, trái với giả thiết $a \parallel b$!

Khi cần tính tỷ số đoạn thẳng trên hình có các cặp cạnh song song, ta luôn nhốt đường thẳng cần xét vào một tam giác phụ rồi kẻ thêm đường song song để gọi định lý Thales (hoặc dùng Menelaus trong tam giác đó).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành tâm $O$. Gọi $M, N$ lần lượt là trung điểm của $SA$ và $SD$. Chứng minh $MN \parallel BC$ và tìm giao tuyến của $(SAB)$ với $(SCD)$.

:::step-walkthrough
::step{number="1" title="Chứng minh song song bằng tính chất bắc cầu"}
Trong $\triangle SAD$, $M$ và $N$ là trung điểm của $SA$ và $SD$ nên $MN$ là đường trung bình, suy ra $MN \parallel AD$.
Mặt khác đáy $ABCD$ là hình bình hành nên $AD \parallel BC$.
Theo tính chất bắc cầu trong không gian ($a \parallel c$ và $b \parallel c$ thì $a \parallel b$), ta có $MN \parallel BC$.
::
::step{number="2" title="Tìm giao tuyến của hai mặt chứa hai đường song song"}
Hai mặt phẳng $(SAB)$ và $(SCD)$ có điểm chung $S$, đồng thời lần lượt chứa hai đường thẳng song song $AB \parallel CD$.
Do đó giao tuyến của $(SAB)$ và $(SCD)$ là đường thẳng $Sx$ đi qua $S$ và song song với $AB, CD$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình thang ($AD \parallel BC$, $AD = 2BC$). Gọi $M$ là trung điểm cạnh $SA$. Tìm thiết diện của mặt phẳng $(MBC)$ với hình chóp $S.ABCD$ và cho biết thiết diện đó là hình gì.

:::step-walkthrough
::step{number="1" title="Tìm giao tuyến song song trên mặt (SAD)"}
Hai mặt phẳng $(MBC)$ và $(SAD)$ có điểm chung thứ nhất là $M$, đồng thời $(MBC)$ chứa $BC$ còn $(SAD)$ chứa $AD$ với $BC \parallel AD$.
Suy ra giao tuyến $(MBC) \cap (SAD)$ là đường thẳng đi qua $M$ và song song với $AD$, cắt $SD$ tại điểm $N$.
::
::step{number="2" title="Xác định hình dạng tứ giác thiết diện"}
Trong $\triangle SAD$, $M$ là trung điểm $SA$ và $MN \parallel AD$, nên $N$ là trung điểm $SD$ và $MN = \frac{1}{2}AD$.
Vì đề cho $AD = 2BC$, suy ra $MN = BC$ và $MN \parallel BC$.
Thiết diện tạo bởi $(MBC)$ với các mặt của hình chóp gồm $4$ đoạn giao tuyến $MB, BC, CN, NM$. Tứ giác $MBCN$ có một cặp cạnh đối vừa song song vừa bằng nhau nên là **hình bình hành**.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu thay điều kiện AD = 2BC bằng AD = 3BC thì thiết diện là hình gì?"}
Lúc đó $MN = \frac{1}{2}AD = \frac{3}{2}BC \neq BC$ nhưng vẫn song song với $BC$, nên thiết diện $MBCN$ trở thành hình thang!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành. Gọi $M$ là trung điểm cạnh $SC$, và $N$ là trọng tâm tam giác $SAB$.
1. Tìm giao điểm $I$ của đường thẳng $MN$ với mặt phẳng $(ABCD)$ và xác định vị trí điểm $I$ so với đoạn $AD$.
2. Tính tỷ số $\dfrac{IM}{IN}$.

:::method-compare
::method-tab{title="Góc nhìn 1: Dựng mặt phẳng phụ (SEC) và kẻ đường phụ song song dùng Thales"}
Gọi $E$ là trung điểm cạnh $AB$. Vì $N$ là trọng tâm $\triangle SAB$ nên $N \in SE$ và $\frac{SN}{SE} = \frac{2}{3}$.
Xét mặt phẳng phụ $(SEC)$: vì $M \in SC$ và $N \in SE$ nên $MN \subset (SEC)$. Giao tuyến $(SEC) \cap (ABCD) = EC$. Trong $(SEC)$, kéo dài $MN$ cắt $EC$ tại $I$, suy ra $I = MN \cap (ABCD)$.
Để tính tỷ số trong $\triangle SEC$, từ $N$ kẻ đường thẳng $NK \parallel SC$ ($K \in EC$).
- Trong $\triangle SEC$: $\frac{NK}{SC} = \frac{EN}{ES} = \frac{1}{3}$ và $\frac{EK}{EC} = \frac{1}{3} \implies KC = \frac{2}{3}EC$.
- Vì $M$ là trung điểm $SC$ nên $MC = \frac{1}{2}SC$, suy ra $\frac{NK}{MC} = \frac{1/3}{1/2} = \frac{2}{3}$.
- Trong $\triangle IMC$ có $NK \parallel MC$: $\frac{IN}{IM} = \frac{IK}{IC} = \frac{NK}{MC} = \frac{2}{3}$, suy ra $\frac{IM}{IN} = \frac{3}{2}$.
Ngoài ra, từ $\frac{IK}{IC} = \frac{2}{3} \implies KC = \frac{1}{3}IC \implies \frac{1}{3}IC = \frac{2}{3}EC \implies IC = 2EC$, nên $E$ là trung điểm $IC$. Trong $\triangle ICD$, $EA \parallel CD$ và $E$ là trung điểm $IC$, suy ra $A$ là trung điểm của $ID$.
::
::method-tab{title="Góc nhìn 2: Định lý Menelaus trong tam giác (SEC) và kiểm chứng tọa độ"}
Trong mặt phẳng $(SEC)$, ba điểm thẳng hàng $M, N, I$ cắt ba cạnh (kéo dài) $SC, SE, EC$ của $\triangle SEC$. Áp dụng định lý Menelaus:
$$\frac{IE}{IC}\cdot \frac{MC}{MS}\cdot \frac{NS}{NE} = 1 \iff \frac{IE}{IC}\cdot 1 \cdot 2 = 1 \implies \frac{IE}{IC} = \frac{1}{2}.$$
Do $I$ nằm ngoài đoạn $EC$ về phía $E$, suy ra $E$ là trung điểm $IC$ (nên $EA$ là đường trung bình $\triangle ICD$, $A$ là trung điểm $ID$).
Áp dụng tiếp Menelaus cho $\triangle MIC$ với cát tuyến $S, N, E$:
$$\frac{SM}{SC}\cdot \frac{EC}{EI}\cdot \frac{NI}{NM} = 1 \iff \frac{1}{2}\cdot 1\cdot \frac{NI}{NM} = 1 \implies NI = 2NM \implies \frac{IM}{IN} = \frac{3}{2}.$$
**Mẹo kiểm chứng nhanh bằng đặc biệt hóa tọa độ:** Vì giả thiết chỉ có trung điểm, trọng tâm và song song (bất biến qua phép chiếu song song), thử gán $A(0;0;0), B(2;0;0), C(2;2;0), D(0;2;0), S(0;0;6) \implies M(1;1;3), N(\frac{2}{3};0;2)$. Đường $MN$ chạm đáy $z = 0$ tại $I = M + 3(N - M) = (0; -2; 0)$, khớp ngay $A$ là trung điểm $ID$ và $\frac{IM}{IN} = \frac{3}{2}$!
::
:::

::::

::::problem-type-tab{title="Dạng 3: Đường thẳng song song mặt phẳng và thiết diện song song" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đường thẳng $d$ song song với mặt phẳng $(P)$ khi và chỉ khi $d$ không nằm trong $(P)$ và **song song với ít nhất một đường thẳng $d'$ nằm trong $(P)$**. Cứ tưởng tượng em đi tìm một "bản sao song song" của $d$ nằm ngay trên sàn $(P)$ (thường là đường trung bình hoặc đường nối tâm).

Ngược lại, khi đã có $d \parallel (P)$, bất kỳ mặt phẳng phụ $(Q)$ nào chứa $d$ và cắt $(P)$ đều phải vạch ra giao tuyến song song với $d$ (bởi nếu giao tuyến cắt $d$, điểm cắt đó thuộc cả $d$ lẫn $(P)$, mâu thuẫn với giả thiết $d \parallel (P)$). Đây là chìa khóa vàng để dựng thiết diện song song với hai đường thẳng chéo nhau!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho tứ diện $ABCD$. Gọi $G_1, G_2$ lần lượt là trọng tâm của hai tam giác $ABC$ và $ABD$. Chứng minh đường thẳng $G_1G_2$ song song với mặt phẳng $(BCD)$.

:::step-walkthrough
::step{number="1" title="Đưa G_1, G_2 về hai trung tuyến chung đỉnh A"}
Gọi $E, F$ lần lượt là trung điểm của các cạnh $BC$ và $BD$.
Theo tính chất trọng tâm, $G_1 \in AE$ với $\frac{AG_1}{AE} = \frac{2}{3}$, và $G_2 \in AF$ với $\frac{AG_2}{AF} = \frac{2}{3}$.
::
::step{number="2" title="Dùng định lý Thales đảo rồi suy ra song song mặt phẳng"}
Trong $\triangle AEF$, vì $\frac{AG_1}{AE} = \frac{AG_2}{AF} = \frac{2}{3}$ nên theo định lý Thales đảo, $G_1G_2 \parallel EF$.
Mà $EF \subset (BCD)$ và $G_1G_2 \not\subset (BCD)$ (do $G_1 \notin (BCD)$).
Suy ra $G_1G_2 \parallel (BCD)$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành tâm $O$. Gọi $M$ là trung điểm cạnh $SC$. Chứng minh $SA \parallel (MBD)$ và tìm giao tuyến của mặt phẳng $(MBD)$ với mặt phẳng $(SAB)$.

:::step-walkthrough
::step{number="1" title="Chứng minh SA // (MBD) nhờ đường trung bình OM"}
Trong mặt đáy $(ABCD)$, $O$ là tâm hình bình hành nên $O$ là trung điểm của $AC$.
Xét $\triangle SAC$ có $O$ là trung điểm $AC$ và $M$ là trung điểm $SC$, nên $OM$ là đường trung bình, suy ra $OM \parallel SA$.
Vì $OM \subset (MBD)$ và $SA \not\subset (MBD)$, ta kết luận $SA \parallel (MBD)$.
::
::step{number="2" title="Dựng giao tuyến của (MBD) với (SAB)"}
Hai mặt phẳng $(MBD)$ và $(SAB)$ có điểm chung là $B$.
Hơn nữa, $(SAB)$ chứa $SA$ và $SA \parallel (MBD)$.
Do đó giao tuyến của $(MBD)$ và $(SAB)$ là đường thẳng đi qua $B$ và song song với $SA$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Giao tuyến của (MBD) với (SAD) là đường thẳng nào?"}
Cũng y hệt như vậy! $(MBD)$ và $(SAD)$ có điểm chung $D$, còn $(SAD)$ chứa $SA \parallel (MBD)$, nên giao tuyến đi qua $D$ và song song với $SA$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho tứ diện $ABCD$ có $AB = 6$ và $CD = 8$. Gọi $M$ là điểm nằm trên cạnh $AD$ sao cho $\frac{AM}{AD} = k$ ($0 < k < 1$). Mặt phẳng $(\alpha)$ đi qua $M$ và song song với cả hai đường thẳng $AB$ và $CD$.
1. Xác định hình dạng thiết diện tạo bởi $(\alpha)$ và tứ diện $ABCD$.
2. Tìm giá trị của $k$ để thiết diện đó có hai cạnh kề bằng nhau (hình thoi) và tính chu vi của thiết diện khi đó.

:::method-compare
::method-tab{title="Góc nhìn 1: Kẻ lần lượt từng giao tuyến song song trên bốn mặt"}
- Vì $(\alpha) \parallel AB$ và $(\alpha)$ chứa $M \in (ABD)$, giao tuyến $(\alpha) \cap (ABD)$ là đường thẳng qua $M$ song song với $AB$, cắt $BD$ tại $N$.
- Vì $(\alpha) \parallel CD$ và chứa $N \in (BCD)$, giao tuyến $(\alpha) \cap (BCD)$ là đường thẳng qua $N$ song song với $CD$, cắt $BC$ tại $P$.
- Tương tự, $(\alpha) \parallel AB$ và chứa $P \in (ABC)$ nên cắt $AC$ tại $Q$ với $PQ \parallel AB$; cuối cùng nối $QM$ trong $(ACD)$ thì $QM \parallel CD$.
Do $MN \parallel PQ \parallel AB$ và $NP \parallel QM \parallel CD$, thiết diện $MNPQ$ là **hình bình hành**.
Theo định lý Thales:
- Trong $\triangle ABD$: $\frac{MN}{AB} = \frac{DM}{DA} = 1 - k \implies MN = 6(1 - k)$.
- Trong $\triangle ACD$: $\frac{MQ}{CD} = \frac{AM}{AD} = k \implies MQ = 8k$.
Để $MNPQ$ là hình thoi thì $MN = MQ \iff 6(1 - k) = 8k \iff 14k = 6 \iff k = \frac{3}{7}$.
Khi đó cạnh hình thoi bằng $8\cdot\frac{3}{7} = \frac{24}{7}$, nên chu vi bằng $4 \cdot \frac{24}{7} = \frac{96}{7}$.
::
::method-tab{title="Góc nhìn 2: Dùng phép đồng dạng theo tỷ số k và (1 - k)"}
Nhận xét thiết diện $MNPQ$ bị kẹp giữa hai cặp cạnh chéo $AB$ và $CD$:
- Hai cạnh đối $MN$ và $PQ$ cùng chia tỷ số từ đỉnh $D$ (hoặc $C$) về đáy $AB$: vì $MN \parallel AB$, tỷ số $\frac{MN}{AB} = \frac{DM}{DA} = 1 - k$.
- Hai cạnh đối $MQ$ và $NP$ cùng chia tỷ số từ đỉnh $A$ (hoặc $B$) về đáy $CD$: vì $MQ \parallel CD$, tỷ số $\frac{MQ}{CD} = \frac{AM}{AD} = k$.
Mỗi cạnh là trung bình theo tỷ số bù nhau $k$ và $1 - k$:
$$MN = 6(1 - k), \qquad MQ = 8k.$$
Chu vi tổng quát luôn là $2(MN + MQ) = 2\left[6(1 - k) + 8k\right] = 12 + 4k$. Khi $MN = MQ$ được $k = \frac{3}{7}$, thay ngay vào công thức chu vi: $12 + 4\cdot\frac{3}{7} = \frac{96}{7}$.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Hai mặt phẳng song song, lăng trụ, hình hộp và tỷ số diện tích" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Hai mặt phẳng $(P)$ và $(Q)$ song song với nhau khi $(P)$ chứa **hai đường thẳng cắt nhau** cùng song song với $(Q)$. Đừng quên điều kiện **"cắt nhau"** (hai đường song song trong $(P)$ cùng song song với $(Q)$ vẫn có thể khiến $(P)$ cắt $(Q)$!).

Một khi hai mặt phẳng đã song song:
- Mọi mặt phẳng thứ ba cắt cả hai tầng đều vạch ra **hai giao tuyến song song**.
- Ba mặt phẳng đôi một song song chắn trên hai cát tuyến bất kỳ những đoạn thẳng tương ứng tỷ lệ (**Định lý Thales trong không gian**).
- Với thiết diện song song với một mặt đáy của hình chóp theo tỷ số cạnh $k$, hình thiết diện đồng dạng với đáy theo tỷ số $k$, nên tỷ số diện tích phải là **$k^2$** (rất nhiều bạn quên bình phương!).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho hình hộp $ABCD.A'B'C'D'$. Chứng minh mặt phẳng $(AB'D')$ song song với mặt phẳng $(C'BD)$.

:::step-walkthrough
::step{number="1" title="Chứng minh hai cặp cạnh tương ứng song song"}
- Vì $BB'D'D$ là hình bình hành (hai cạnh bên $BB'$ và $DD'$ song song và bằng nhau), nên $B'D' \parallel BD$. Do $BD \subset (C'BD)$ và $B'D' \not\subset (C'BD)$ nên $B'D' \parallel (C'BD)$.
- Tương tự, $ABC'D'$ có $AD' \parallel BC'$ và $AD' = BC'$ (vì $AD \parallel BC, AD = BC$ và $DD' \parallel CC', DD' = CC'$? Kiểm tra kỹ: cạnh nối $A$ với $D'$ và $B$ với $C'$ thuộc hai mặt đối diện nên $ABC'D'$ là hình bình hành, suy ra $AD' \parallel BC'$; hoặc dùng $AB'C'D$ có $AB' \parallel DC'$!). Dùng $AB'C'D$ rất dễ nhìn: $AD \parallel B'C'$ và $AD = B'C'$ nên $AB'C'D$ là hình bình hành $\implies AB' \parallel C'D \subset (C'BD) \implies AB' \parallel (C'BD)$.
::
::step{number="2" title="Kiểm tra hai đường cắt nhau để kết luận"}
Trong mặt phẳng $(AB'D')$, hai đường thẳng $AB'$ và $B'D'$ cắt nhau tại $B'$ và cùng song song với $(C'BD)$. Vậy $(AB'D') \parallel (C'BD)$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình bình hành diện tích bằng $36$. Gọi $M$ là điểm trên cạnh $SA$ sao cho $SM = \frac{1}{3}SA$. Mặt phẳng $(\alpha)$ đi qua $M$ và song song với $(ABCD)$ cắt $SB, SC, SD$ lần lượt tại $N, P, Q$. Tính diện tích thiết diện $MNPQ$.

:::step-walkthrough
::step{number="1" title="Xác định vị trí N, P, Q bằng giao tuyến song song"}
Vì $(\alpha) \parallel (ABCD)$, các giao tuyến của $(\alpha)$ với các mặt bên lần lượt song song với các cạnh đáy: $MN \parallel AB$, $NP \parallel BC$, $PQ \parallel CD$, $QM \parallel DA$.
Theo định lý Thales trên các mặt bên, ta có $\frac{SN}{SB} = \frac{SP}{SC} = \frac{SQ}{SD} = \frac{SM}{SA} = \frac{1}{3}$.
::
::step{number="2" title="Tính diện tích thiết diện qua bình phương tỷ số đồng dạng"}
Tứ giác $MNPQ$ là hình bình hành đồng dạng với đáy $ABCD$ theo tỷ số đồng dạng $k = \frac{1}{3}$ (mỗi cạnh bằng $\frac{1}{3}$ cạnh tương ứng của đáy).
Do đó:
$$S_{MNPQ} = k^2 \cdot S_{ABCD} = \left(\frac{1}{3}\right)^2 \cdot 36 = \frac{1}{9}\cdot 36 = 4.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề đổi M thành điểm thỏa AM = 1/3 SA thì diện tích bằng bao nhiêu?"}
Lúc đó khoảng cách tính từ đỉnh $S$ là $\frac{SM}{SA} = \frac{2}{3}$, nên tỷ số đồng dạng là $k = \frac{2}{3}$, và diện tích thiết diện sẽ là $\left(\frac{2}{3}\right)^2 \cdot 36 = 16$! Luôn nhớ tính tỷ số xuất phát từ đỉnh chóp $S$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hình lăng trụ $ABC.A'B'C'$. Gọi $M$ là trung điểm cạnh bên $CC'$. Mặt phẳng $(\alpha)$ đi qua $M$ và song song với mặt phẳng $(AB'C')$. Xác định thiết diện của $(\alpha)$ với hình lăng trụ và tính tỷ số diện tích $\dfrac{S_{\text{thiết diện}}}{S_{AB'C'}}$.

:::method-compare
::method-tab{title="Góc nhìn 1: Dựng thiết diện hình thang và ghép lại thành tam giác bằng AB'C'"}
Vì $(\alpha) \parallel (AB'C')$ và đi qua $M$ (trung điểm $CC'$):
- Trong $(BCC'B')$: giao tuyến qua $M$ song song $B'C'$ cắt $BB'$ tại trung điểm $N'$ (do $B'C' \parallel BC$).
- Trong $(ACC'A')$: giao tuyến qua $M$ song song $AC'$ cắt $AC$ tại trung điểm $P$.
- Trong $(ABB'A')$: giao tuyến qua $N'$ song song $AB'$ cắt $AB$ tại trung điểm $Q$.
Nối $P$ với $Q$, ta được thiết diện là tứ giác $MN'QP$ (với $PQ \parallel BC \parallel MN'$ và $PQ = \frac{1}{2}BC = \frac{1}{2}MN'$, nên thiết diện là **hình thang**).
Để tính tỷ số diện tích, kéo dài $MP$ và $N'Q$ cắt đường thẳng $AA'$ tại một điểm $K$ nằm dưới $A$ sao cho $AK = \frac{1}{2}AA'$. Khi đó $\triangle KMN'$ có các cạnh bằng và song song với $\triangle AB'C'$ (tịnh tiến xuống $\frac{1}{2}\overrightarrow{A'A}$), nên $S_{KMN'} = S_{AB'C'}$.
Mà $PQ$ là đường trung bình của $\triangle KMN'$ (vì $P, Q$ là trung điểm $KM, KN'$), nên $S_{KPQ} = \frac{1}{4}S_{KMN'}$.
Suy ra $S_{MN'QP} = S_{KMN'} - S_{KPQ} = \frac{3}{4}S_{AB'C'}$, tức tỷ số bằng $\frac{3}{4}$.
::
::method-tab{title="Góc nhìn 2: Dùng phép chiếu song song theo phương cạnh bên AA'"}
Sau khi dựng xong hình thang thiết diện $MN'QP$ nằm trong mặt phẳng $(\alpha) \parallel (AB'C')$, xét phép chiếu song song theo phương đường thẳng $AA'$ lên mặt phẳng đáy $(ABC)$:
- Ảnh của $\triangle AB'C'$ là chính $\triangle ABC$ (vì $B' \to B$, $C' \to C$, $A \to A$).
- Ảnh của thiết diện $MN'QP$ là tứ giác $CBQP$ (vì $M \to C$, $N' \to B$, $P \to P$, $Q \to Q$).
Vì $P, Q$ là trung điểm $AC, AB$ nên $S_{APQ} = \frac{1}{4}S_{ABC}$, suy ra $S_{CBQP} = \frac{3}{4}S_{ABC}$.
Do $(\alpha)$ và $(AB'C')$ là hai mặt phẳng song song nên phép chiếu song song xuống $(ABC)$ làm co giãn diện tích cả hai hình theo **cùng một hệ số tỷ lệ**. Vì vậy tỷ số diện tích được giữ nguyên:
$$\frac{S_{MN'QP}}{S_{AB'C'}} = \frac{S_{CBQP}}{S_{ABC}} = \frac{3}{4}.$$
::
:::

::::

::::problem-type-tab{title="Dạng 5: Phép chiếu song song và hình biểu diễn không gian" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Phép chiếu song song theo phương $l$ lên mặt phẳng $(P)$ giống như bóng nắng mặt trời đổ xuống sân. Khi bị chiếu xiên góc, các góc nhọn, góc tù, góc vuông và độ dài cạnh có thể thay đổi, nhưng có **4 thứ bất biến** không bao giờ đổi (miễn là đường thẳng đó không song song với phương chiếu $l$):
1. Đường thẳng biến thành đường thẳng, ba điểm thẳng hàng vẫn thẳng hàng.
2. Hai đường thẳng song song vẫn cho hai bóng song song (hoặc trùng nhau).
3. Trung điểm vẫn là trung điểm, trọng tâm tam giác vẫn là trọng tâm tam giác.
4. Tỷ số độ dài hai đoạn thẳng **cùng nằm trên một đường thẳng hoặc trên hai đường thẳng song song** được giữ nguyên ($\frac{A'B'}{C'D'} = \frac{AB}{CD}$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Qua phép chiếu song song (với mặt phẳng chiếu không song song với phương chiếu và không chứa hình gốc song song phương chiếu), trong các hình sau: hình vuông, hình thoi, hình bình hành, hình thang, hình nào có thể dùng làm hình biểu diễn của một hình vuông, và vì sao một hình thang thường (chỉ có một cặp cạnh đối song song) không thể làm hình biểu diễn của hình vuông?

:::step-walkthrough
::step{number="1" title="Kiểm tra tính chất bảo toàn song song của hình vuông"}
Hình vuông có hai cặp cạnh đối song song. Qua phép chiếu song song, hai cặp cạnh đối song song bắt buộc phải biến thành hai cặp cạnh đối song song, tức là một **hình bình hành** (hoặc các trường hợp đặc biệt của hình bình hành như hình chữ nhật, hình thoi, hình vuông).
::
::step{number="2" title="Loại hình thang thường"}
Hình thang thường chỉ có một cặp cạnh đối song song, cặp còn lại cắt nhau. Nếu dùng nó làm hình biểu diễn cho hình vuông là vi phạm tính bất biến song song. (Ngược lại, hình bình hành bất kỳ đều có thể biểu diễn cho hình vuông, hình chữ nhật, hình thoi!).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hình bình hành $ABCD$ đặt trong không gian với $O$ là giao điểm hai đường chéo và $M$ là điểm trên cạnh $AB$ sao cho $AM = \frac{1}{3}AB$. Phép chiếu song song theo phương $l$ (cắt mặt $(ABCD)$) lên mặt phẳng $(P)$ biến $A, B, C, D, O, M$ thành $A', B', C', D', O', M'$. Cho biết $C'D' = 12\text{ cm}$, hãy tính độ dài đoạn $A'M'$ và xác định vị trí $O'$.

:::step-walkthrough
::step{number="1" title="Áp dụng bảo toàn tỷ số trên hai đường song song AB và CD"}
Vì $ABCD$ là hình bình hành nên $AB \parallel CD$ và $AB = CD$.
Do đó tỷ số $\frac{AM}{CD} = \frac{AM}{AB} = \frac{1}{3}$.
Qua phép chiếu song song, hai đoạn $AM$ và $CD$ song song nhau nên tỷ số được bảo toàn:
$$\frac{A'M'}{C'D'} = \frac{AM}{CD} = \frac{1}{3} \implies A'M' = \frac{1}{3}\cdot 12 = 4\text{ (cm)}.$$
::
::step{number="2" title="Xác định ảnh O' của tâm O"}
$O$ là trung điểm của hai đường chéo $AC$ và $BD$, nên qua phép chiếu song song, $O'$ vẫn là giao điểm hai đường chéo $A'C'$ và $B'D'$ (tâm của hình bình hành $A'B'C'D'$).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Hình chiếu song song của một đường tròn có thể là hình gì?"}
Tùy góc nghiêng của mặt phẳng chứa đường tròn so với phương chiếu: ảnh có thể là đường tròn (khi mặt phẳng chứa đường tròn song song mặt phẳng chiếu), một hình **elip**, hoặc suy biến thành một **đoạn thẳng** (khi mặt phẳng chứa đường tròn song song với phương chiếu $l$).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Xét tính đúng sai của bốn nhận định sau về phép chiếu song song theo phương $l$ lên mặt phẳng $(P)$ ($l$ cắt $(P)$):
- a) Hình chiếu song song của hai đường thẳng cắt nhau luôn là hai đường thẳng cắt nhau.
- b) Hình chiếu song song của một hình vuông có thể là một đoạn thẳng.
- c) Nếu $G$ là trọng tâm tam giác $ABC$ không nằm trong mặt phẳng song song với $l$, thì hình chiếu $G'$ là trọng tâm tam giác $A'B'C'$.
- d) Hình chiếu song song luôn bảo toàn tỷ số độ dài của mọi cặp đoạn thẳng bất kỳ trong không gian.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra theo định nghĩa mặt phẳng chiếu song song phương l"}
- **Ý a) Sai:** Nếu mặt phẳng chứa hai đường thẳng cắt nhau đó vô tình **song song với phương chiếu $l$**, toàn bộ mặt phẳng đó bị ép phẳng xuống $(P)$ thành đúng một đường thẳng duy nhất, nên ảnh của hai đường cắt nhau bị trùng làm một.
- **Ý b) Đúng:** Tương tự, đặt tấm bìa hình vuông song song với tia nắng $l$ (giống dựng đứng tờ giấy vuông góc sân dưới nắng thẳng đứng), bóng của hình vuông co lại thành một đoạn thẳng!
- **Ý c) Đúng:** Gọi $M$ là trung điểm $BC$. Trung điểm $M'$ là trung điểm $B'C'$ và tỷ số thẳng hàng $\frac{AG}{AM} = \frac{2}{3}$ bảo toàn thành $\frac{A'G'}{A'M'} = \frac{2}{3}$, nên $G'$ là trọng tâm $\triangle A'B'C'$.
- **Ý d) Sai:** Chỉ bảo toàn tỷ số hai đoạn thẳng **cùng đường thẳng hoặc song song nhau**. Hai đoạn vuông góc như $AB$ và $AD$ của hình vuông (tỷ số $1 : 1$) có thể đổ bóng thành hình bình hành $A'B'C'D'$ có $A'B' \neq A'D'$.
::
::method-tab{title="Góc nhìn 2: Mô phỏng nhanh bằng bóng nắng khung cửa sổ"}
Cầm một chiếc êke hoặc khung ảnh hình vuông đưa ra dưới ánh nắng mặt trời:
- Khi xoay nghiêng khung ảnh, bóng trên sàn là hình bình hành có cạnh dài cạnh ngắn khác nhau $\implies$ bác bỏ ngay ý d).
- Khi xoay cạnh khung ảnh đứng song song với tia nắng, cả khung vuông thu lại thành đúng một vạch thẳng $\implies$ xác nhận ý b) Đúng và ý a) Sai (hai cạnh cắt nhau ở góc vuông đã chập thành một vạch thẳng!).
- Trọng tâm khung tam giác nằm tại vị trí $\frac{2}{3}$ đường trung tuyến luôn giữ nguyên tỷ lệ chia đoạn thẳng $\implies$ ý c) Đúng.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Phần lớn lỗi sai ở Chương 5 không đến từ tính toán khó, mà từ thói quen "tưởng tượng phẳng" khi nhìn hình 3D vẽ trên giấy. Em hãy kiểm tra bốn điểm sau mỗi lần vẽ hình hoặc làm câu Đúng/Sai.

::trap-alert{title="Vướng 1: Mở rộng sai tính chất hình học phẳng sang không gian"}
Trong hình học phẳng, hai đường không cắt nhau chắc chắn song song; nhưng trong không gian 3D, chúng có thể **chéo nhau**. Đừng bao giờ kết luận vội những câu nghe rất xuôi tai như: *"Hai đường cùng song song với một mặt phẳng thì song song với nhau"* (sai, hai cạnh $A'B'$ và $A'D'$ trên trần nhà cùng song song với sàn nhà nhưng lại cắt nhau tại $A'$!), hay *"Đường thẳng $a$ song song mặt $(P)$ thì $a$ song song với mọi đường trong $(P)$"* (sai, $a$ có thể chéo với nhiều đường trong $(P)$). Cách tự gỡ: luôn giữ sẵn một hình hộp chữ nhật (hoặc chính căn phòng đang ngồi) để thử tìm phản ví dụ trong 5 giây.
::

::trap-alert{title="Vướng 2: Cho hai đường thẳng cắt nhau trên hình vẽ dù chúng chéo nhau"}
Trên giấy 2D, mọi đoạn thẳng không song song kéo dài ra đều có vẻ cắt nhau! Trong hình chóp $S.ABCD$, nhiều bạn nối $MN$ (với $M \in SB, N \in SD$) rồi cho cắt thẳng $AC$ trên hình vẽ. Thực tế $MN \subset (SBD)$ chỉ có thể cắt $BD$ chứ không cắt $AC$ (trừ khi đi đúng qua tâm $O$). Tự kiểm tra: trước khi chấm bất kỳ giao điểm $I = a \cap b$ nào, hãy tự hỏi *"Đường $a$ và đường $b$ đang cùng nằm trong mặt phẳng nào?"*. Nếu không gọi tên được một mặt phẳng chung, tuyệt đối không được cho chúng cắt nhau.
::

::trap-alert{title="Vướng 3: Quên trường hợp hình bị ép suy biến khi mặt phẳng song song phương chiếu"}
Khi gặp mệnh đề lý thuyết về phép chiếu song song như *"Ảnh của hai đường thẳng cắt nhau luôn là hai đường thẳng cắt nhau"* hay *"Ảnh của hình vuông luôn là hình bình hành"*, hãy nhớ trường hợp ngoại lệ: nếu mặt phẳng chứa hình gốc **song song với phương chiếu $l$**, toàn bộ hình đó bị dẹt xuống thành một đường thẳng hoặc một đoạn thẳng.
::

::trap-alert{title="Vướng 4: Quên bình phương tỷ số đồng dạng ở diện tích thiết diện và nhầm chiều tỷ số"}
Nếu thiết diện song song đáy hình chóp cắt $SA$ tại $M$ với $\frac{SM}{SA} = \frac{1}{3}$, tỷ số diện tích là $\left(\frac{1}{3}\right)^2 = \frac{1}{9}$ chứ không phải $\frac{1}{3}$. Ngoài ra, ở các câu trả lời ngắn hỏi tỷ số $\frac{IM}{IN}$ hay $\frac{IN}{IM}$ hay $\frac{IM}{MN}$, hãy đánh dấu rõ thứ tự các điểm thẳng hàng trên một nháp đường thẳng (ví dụ $M - N - I$ với $MN = 1, NI = 2, MI = 3$) để không bao giờ điền ngược tử và mẫu.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ đặc tả kỹ thuật, ma trận kỳ thi và điểm mù hiển thị để đội ngũ biên tập và kỹ sư Ahademy phát triển Chương 5:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `math-3d` với 4 preset (`pyramid_sabcd`, `tetrahedron_sabc`, `prism_abca1b1c1`, `axes_oxyz`), hỗ trợ `vertices` và `edges` (`solid`, `dashed`), `ComarkMarkdownRenderer`, `StemMarkdownRenderer` (`\parallel`, `\subset`, `\cap`, `\in`, `\triangle`).
- **Giới hạn hiện tại trong mã nguồn (`StemMarkdownRenderer.tsx` và `math-3d-projector.ts`):**
  - Nút `"Xoay 3D"` hiện mới đổi thuộc tính `data-mode`, chưa có tương tác kéo xoay góc nhìn (`cameraAzimuthDeg`, `cameraElevationDeg`) theo thời gian thực.
  - `math-3d` chưa có khái niệm `faces` (mặt phẳng bán trong suốt) nên chưa tô được mặt phẳng phụ $(SEC)$ hay đa giác thiết diện; thuật toán nét đứt `auto` mới kiểm tra thô `depth < -0.5` thay vì che khuất theo mặt (back-face/occlusion culling).
  - Thiếu preset cho hình hộp (cuboid/parallelepiped) và hình chóp cụt (frustum), thiếu `constructionSteps`.
  - `vertex.labelLatex` đang in raw trong `<text>` thay vì render LaTeX; bộ LaTeX thiếu `\not\subset`, `\not\parallel`, `\varnothing`.
- **Khối mới đề xuất (nâng cấp `math-3d` v2 và thêm `parallel-projection-lab`):**

````markdown
```math-3d
{
  "preset": "pyramid_sabcd",
  "interactiveOrbit": true,
  "cameraAzimuthDeg": 35,
  "cameraElevationDeg": 24,
  "extraVertices": [
    { "id": "M", "position": [0.6, 0.6, 1.5], "label": "M" },
    { "id": "E", "position": [0, -1.2, 0], "label": "E" },
    { "id": "N", "position": [0, -0.8, 1.0], "label": "N" },
    { "id": "I", "position": [-1.2, -3.6, 0], "label": "I" }
  ],
  "faces": [
    { "id": "aux_plane", "vertices": ["S", "E", "C"], "fill": "accent", "opacity": 0.16, "step": 1, "label": "(SEC)" }
  ],
  "extraEdges": [
    { "from": "S", "to": "E", "style": "dashed", "color": "accent", "step": 1 },
    { "from": "E", "to": "C", "style": "dashed", "color": "accent", "step": 1 },
    { "from": "M", "to": "I", "style": "solid", "color": "primary", "step": 2 },
    { "from": "E", "to": "I", "style": "solid", "color": "primary", "step": 2 }
  ],
  "stepCaptions": [
    "Khung hình chóp S.ABCD với M là trung điểm SC, N là trọng tâm tam giác SAB.",
    "Bước 1: Dựng mặt phẳng phụ (SEC) chứa MN và xác định giao tuyến EC.",
    "Bước 2: Trong (SEC), kéo dài MN cắt EC tại giao điểm I cần tìm."
  ]
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Tỷ trọng và độ khó | Liên kết chương sau |
| --- | --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | 1 câu Phần I nhận biết lý thuyết quan hệ song song, lăng trụ, hình hộp, phép chiếu song song; bước phụ trợ dựng mặt song song tính khoảng cách hai đường chéo nhau | 2% đến 4% trực tiếp | Chương 8 (Quan hệ vuông góc) và Oxyz lớp 12 |
| ĐGNL HSA | Tính tỷ số đoạn thẳng trên hình chóp/hình hộp, diện tích thiết diện song song, đếm số cạnh thiết diện | 6% đến 8% (TH đến VD) | Hình học không gian tổng hợp |
| ĐGNL V-ACT | Vị trí tương đối trong không gian và bài toán hình hộp, lăng trụ gắn bối cảnh kiến trúc, bóng đổ | 4% đến 6% (NB đến TH) | Tư duy không gian thực tế |
| ĐGTD TSA | Cắt khối lập phương, hình hộp bằng mặt phẳng qua 3 điểm, đếm số mặt/cạnh thiết diện và tính tỷ số chia thể tích | 6% đến 8% (VD đến VDC) | Thể tích đa diện và tỷ số |

- **Khung sinh đề tương tự (3 tầng năng lực + `whatIfTwist`):**
  - Tầng 1 (`basic`): Đúng/Sai kiểm chứng quan hệ song song trên hình hộp $ABCD.A'B'C'D'$ và nhận diện cặp đường chéo nhau.
  - Tầng 2 (`intermediate`): Giao tuyến, giao điểm, thiết diện song song có `checkpointSteps` bắt chọn đúng mặt phẳng phụ trước khi tìm giao tuyến.
  - Tầng 3 (`advanced`): Tính tỷ số đoạn thẳng $\frac{IM}{IN}$ hoặc diện tích thiết diện khi đổi vị trí điểm chia ($\frac{SM}{SC} = \frac{1}{3}$) hoặc đổi đáy hình bình hành sang hình thang $AD = 2BC$ làm `whatIfTwist` (để học sinh nhận ra $\frac{IM}{IN}$ không phụ thuộc độ dài $AD$).

### Điểm mù kỹ thuật cần lưu ý

1. **Khủng hoảng mất hình không gian ở 2 tuần đầu:** Cần cho học sinh xoay khối chóp 3D thật ngay 60 giây đầu tiên để thấy hai đường chéo nhau ở góc nhìn lệch, kèm hướng dẫn tránh 3 lỗi vẽ hình tự làm rối mắt (trùng cạnh bên, đỉnh $S$ đè lên $O$, quên nét đứt).
2. **Xung đột cử chỉ chạm xoay 3D với cuộn trang dọc trên điện thoại:** Khi bật `interactiveOrbit: true`, mặc định khóa ở chế độ xem và chỉ kích hoạt `touch-none` khi người dùng chủ động nhấn nút "Chạm để xoay 3D", tránh kẹt cuộn trang trên mobile.
3. **Kiểm chứng độ đồng phẳng tự động trong JSON `math-3d`:** `packages/domain/src/stem-blocks.ts` nên kiểm tra định thức đồng phẳng (trong sai số $10^{-3}$) cho mọi mảng `faces` có từ $4$ đỉnh trở lên để chặn lỗi biên soạn bài.
4. **Cầu nối bắt buộc sang Chương 8 và Vẽ kỹ thuật:** Kỹ thuật dựng mặt phẳng $(\alpha)$ chứa $b$ song song $a$ để tính $d(a, b) = d(a, (\alpha))$ ở Chương 8 phụ thuộc hoàn toàn vào Chương 5; phép chiếu song song nối trực tiếp sang Chuyên đề 3 Toán 11 và môn Công nghệ.
