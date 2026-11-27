---
topicId: "math-11-ch08-perpendicular-relations-in-space"
subject: "math"
grade: 11
chapterNumber: 8
title: "Quan hệ vuông góc trong không gian"
gdpt2018Textbooks:
  kntt: "Tập 2, Chương VII (Bài 22: Hai đường thẳng vuông góc; Bài 23: Đường thẳng vuông góc với mặt phẳng; Bài 24: Phép chiếu vuông góc. Góc giữa đường thẳng và mặt phẳng; Bài 25: Hai mặt phẳng vuông góc; Bài 26: Khoảng cách; Bài 27: Thể tích)"
  ctst: "Tập 2, Chương VIII (Bài 1: Hai đường thẳng vuông góc; Bài 2: Đường thẳng vuông góc với mặt phẳng; Bài 3: Hai mặt phẳng vuông góc; Bài 4: Khoảng cách trong không gian; Bài 5: Góc giữa đường thẳng và mặt phẳng. Góc nhị diện)"
  cd: "Tập 2, Chương VIII (Bài 1: Hai đường thẳng vuông góc; Bài 2: Đường thẳng vuông góc với mặt phẳng; Bài 3: Góc giữa đường thẳng và mặt phẳng. Góc nhị diện; Bài 4: Hai mặt phẳng vuông góc; Bài 5: Khoảng cách; Bài 6: Hình lăng trụ đứng. Hình chóp đều. Thể tích của một số hình khối)"
examWeight:
  thpt: "8% đến 14% (trọng tâm cực lớn của Hình học không gian trong đề THPT từ 2025: góc giữa đường thẳng và mặt phẳng, góc nhị diện, khoảng cách điểm đến mặt phẳng, khoảng cách hai đường thẳng chéo nhau, và thể tích chóp, lăng trụ, chóp cụt đều)"
  hsa: "10% đến 12%"
  vact: "8% đến 10%"
  tsa: "10% đến 14%"
estimatedStudyHours: 28
prerequisites:
  - "math-11-ch05-parallel-relations-in-space"
  - "math-10-ch04-triangle-trigonometry"
unlocks:
  - "math-12-ch02-vectors-and-oxyz"
  - "math-12-ch05-plane-line-sphere-oxyz"
---

# Chương 8. Quan hệ vuông góc trong không gian

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất trực quan

Nếu Chương 5 (Quan hệ song song) chỉ mới dạy ta cách dựng hình và bảo toàn tỷ số, thì Chương 8 (Quan hệ vuông góc) đem lại **thước đo độ dài, góc và thể tích** cho không gian 3 chiều. Trục xương sống của cả chương chỉ xoay quanh một mắt xích nhân quả duy nhất: **muốn chứng minh hai đường thẳng vuông góc hoặc dựng hình chiếu vuông góc, hãy chứng minh đường này vuông góc với một mặt phẳng chứa đường kia**. Từ một đường cao vuông góc với mặt phẳng đáy, ta giải quyết toàn bộ bốn đại lượng đo lường cốt lõi của hình học không gian: góc giữa hai đường thẳng, góc giữa đường thẳng và mặt phẳng, **góc nhị diện** (điểm mới trọng đại của GDPT 2018), khoảng cách (điểm tới mặt, hai đường chéo nhau), và thể tích khối chóp, lăng trụ, chóp cụt đều.

### Giải thích đơn giản (ELI5)

Hãy tưởng tượng một cuốn sách bìa cứng đang mở hé đặt đứng trên mặt bàn: gáy sách là một đường thẳng (cạnh nhị diện $d$), hai nửa bìa sách là hai nửa mặt phẳng $P$ và $Q$. Độ mở của cuốn sách từ khép kín ($0^\circ$) đến mở phẳng hẳn ra bàn ($180^\circ$) chính là **góc nhị diện** $[P, d, Q]$. Muốn đo độ mở cuốn sách mà không cần máy đo 3D, bạn chỉ cần đặt chiếc ê-ke vuông góc vào đúng gáy sách sao cho hai cạnh ê-ke áp sát lên hai trang bìa: góc kẹp giữa hai cạnh ê-ke đó chính là **góc phẳng nhị diện**. Khác với "góc giữa hai mặt phẳng" luôn bị ép phải nhọn ($\le 90^\circ$), góc mở cuốn sách hoàn toàn có thể là góc tù (ví dụ $120^\circ$)!

### Tình huống thực tế (Real-World Hook)

Một kiến trúc sư thiết kế mái nhà kiểu hình chóp cụt tứ giác đều cao $h = 6\text{ m}$, mặt đáy dưới là hình vuông cạnh $a = 4\text{ m}$, mặt nóc trên là hình vuông cạnh $b = 2\text{ m}$. Để tính lượng vật liệu bê tông cốt thép và thiết kế hệ thống thoát nước mưa không đọng nước, kỹ sư cần tính hai đại lượng trực tiếp từ Chương 8: thể tích khoang mái theo công thức chóp cụt đều $V = \frac{1}{3}h(B + B' + \sqrt{BB'}) = \frac{1}{3}\cdot 6\cdot(16 + 4 + 8) = 56\text{ m}^3$ và góc dốc giữa mặt mái nghiêng với mặt sàn (góc phẳng nhị diện giữa mặt bên và mặt đáy).

### Yêu cầu cần đạt theo GDPT 2018

- Tính được góc giữa hai đường thẳng trong không gian ($0^\circ \le \varphi \le 90^\circ$) bằng cách đưa về hai đường thẳng cắt nhau cùng song song với chúng hoặc dùng định lý hàm cosin và vectơ.
- Chứng minh được đường thẳng vuông góc với mặt phẳng (vuông góc với hai đường thẳng cắt nhau trong mặt phẳng đó), vận dụng định lý ba đường vuông góc và phép chiếu vuông góc.
- Xác định và tính được góc giữa đường thẳng và mặt phẳng ($0^\circ \le \varphi \le 90^\circ$) thông qua hình chiếu vuông góc của đường thẳng trên mặt phẳng.
- **Hiểu đúng định nghĩa và tính được góc nhị diện $[P, d, Q]$ (hay $[A, d, B]$) với số đo góc phẳng nhị diện $\alpha \in [0^\circ; 180^\circ]$**, phân biệt rạch ròi với góc giữa hai mặt phẳng ($\varphi \in [0^\circ; 90^\circ]$).
- Chứng minh hai mặt phẳng vuông góc, vận dụng tính chất giao tuyến của hai mặt phẳng vuông góc để tìm chân đường cao của hình chóp (đặc biệt khi mặt bên vuông góc đáy, hoặc hai mặt bên cùng vuông góc đáy).
- Tính được khoảng cách từ điểm đến đường thẳng, từ điểm đến mặt phẳng (kỹ thuật dựng trực tiếp chân đường cao và kỹ thuật dời điểm qua đường song song/cắt mặt phẳng), và khoảng cách giữa hai đường thẳng chéo nhau (đoạn vuông góc chung hoặc chuyển về khoảng cách từ đường đến mặt phẳng song song).
- Nhận biết hình lăng trụ đứng, hình lăng trụ đều, hình hộp đứng, hình hộp chữ nhật, hình lập phương, hình chóp đều, hình chóp cụt đều và tính thành thạo thể tích: $V_{\text{chóp}} = \frac{1}{3}Bh$, $V_{\text{lăng trụ}} = Bh$, $V_{\text{chóp cụt đều}} = \frac{1}{3}h(B + B' + \sqrt{BB'})$.

### Khác biệt giữa 3 bộ sách giáo khoa và điểm mới so với chương trình 2006

GDPT 2018 tạo ra **hai cuộc cải tổ lớn nhất ở Chương 8**:
1. **Chuyển toàn bộ mảng Thể tích khối đa diện (chóp, lăng trụ, chóp cụt đều) từ Chương I Hình học 12 xuống Chương 8 Toán 11**, giải phóng lớp 12 để tập trung trọn vẹn vào hệ tọa độ $Oxyz$.
2. **Đưa khái niệm Góc nhị diện và Góc phẳng nhị diện ($0^\circ$ đến $180^\circ$)** vào chương trình chính thức thay thế cách tiếp cận cũ chỉ dùng góc giữa hai mặt phẳng ($0^\circ$ đến $90^\circ$). Ký hiệu $[P, d, Q]$ và $[M, d, N]$ xuất hiện trực tiếp trong đề thi Tốt nghiệp THPT từ năm 2025.

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 6 bài (Bài 22 đến Bài 27). Tách hẳn Bài 27 riêng cho Thể tích. | 5 bài (Bài 1 đến Bài 5). Dạy Khoảng cách (Bài 4) trước Góc giữa đường và mặt, Góc nhị diện (Bài 5); lồng Thể tích vào Bài 3 (Hai mặt phẳng vuông góc). | 6 bài (Bài 1 đến Bài 6). Dạy Góc đường-mặt và Góc nhị diện (Bài 3) trước Hai mặt phẳng vuông góc (Bài 4); tách riêng Bài 6 cho Lăng trụ đứng, Chóp đều và Thể tích. |
| Thứ tự Góc nhị diện và Hai mặt vuông góc | Dạy Góc nhị diện ngay trong Bài 25 (Hai mặt phẳng vuông góc), định nghĩa hai mặt vuông góc là có góc nhị diện bằng $90^\circ$. | Tách thành Bài 5 cuối chương để tổng hợp cả hai loại góc (đường-mặt và nhị diện). | Dạy Góc nhị diện ở Bài 3 trước rồi mới suy ra Hai mặt phẳng vuông góc ở Bài 4. |
| Công thức thể tích chóp cụt đều | Chứng minh trực tiếp bằng hiệu hai hình chóp đều đồng dạng ở Bài 27. | Trình bày công thức tổng quát kèm bài tập ứng dụng kiến trúc, gầu xúc, bồn chứa. | Gắn với hình chóp đều ở Bài 6, nhấn mạnh phân biệt chiều cao $h$ với trung đoạn mặt bên. |

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Góc và quan hệ vuông góc của đường thẳng với đường thẳng, đường thẳng với mặt phẳng

1. **Dạng 1.1. Tính góc giữa hai đường thẳng trong không gian.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: tịnh tiến một đường song song cắt đường kia (ví dụ trong hình lập phương hoặc tứ diện đều), áp dụng định lý hàm cosin; nhớ lấy trị tuyệt đối $|\cos\alpha|$ nếu kết quả âm vì góc hai đường thẳng thuộc $[0^\circ; 90^\circ]$.
2. **Dạng 1.2. Chứng minh $d \perp (P)$ và $a \perp b$ nhờ định lý ba đường vuông góc.** Mức độ: `TH`. Dấu hiệu nhận biết: hình chóp có cạnh bên $SA \perp (ABCD)$, chứng minh $BC \perp (SAB)$, $BD \perp (SAC)$, hoặc $SC \perp BD$.

### Dạng 2. Góc giữa đường thẳng và mặt phẳng

1. **Dạng 2.1. Góc giữa cạnh bên và mặt đáy (chân đường cao đã lộ sẵn).** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: $SA \perp (ABCD)$, góc $(SC, (ABCD)) = \widehat{SCA}$; hoặc hình chóp đều $S.ABCD$ có $SO \perp (ABCD)$.
2. **Dạng 2.2. Góc giữa đường thẳng và mặt bên (phải dựng hình chiếu phụ lên mặt bên).** Mức độ: `VD`. Dấu hiệu nhận biết: tính góc $(SC, (SAB))$ (biết $BC \perp (SAB)$ nên $B$ là hình chiếu của $C$), hoặc tính góc $(SA, (SBC))$ (kẻ $AH \perp SB$ vì $BC \perp (SAB)$).

### Dạng 3. Góc nhị diện và hai mặt phẳng vuông góc

1. **Dạng 3.1. Góc phẳng nhị diện giữa mặt bên và mặt đáy $[S, BC, A]$.** Mức độ: `TH`. Dấu hiệu nhận biết: từ chân đường cao $H$ kẻ $HK \perp BC$ tại $K$, nối $SK$; góc phẳng nhị diện là $\widehat{SKH}$ (dùng quy tắc 3 bước "Chân cao $\to$ Kẻ vuông giao tuyến $\to$ Nối đỉnh").
2. **Dạng 3.2. Góc phẳng nhị diện giữa hai mặt bên $[B, SC, D]$ (có thể là góc tù $> 90^\circ$!).** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: cạnh giao tuyến là cạnh bên $SC$, phải dựng đồng thời $BH \perp SC$ và $DH \perp SC$ (thường dùng hai tam giác vuông bằng nhau hoặc mặt phẳng phụ vuông góc $SC$).
3. **Dạng 3.3. Xác định chân đường cao từ giả thiết mặt bên vuông góc với đáy hoặc hai mặt bên cùng vuông góc đáy.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: $(SAB) \perp (ABCD) \implies$ đường cao $SH$ của $\triangle SAB$ chính là đường cao của cả hình chóp; $(SAB)$ và $(SAD)$ cùng vuông đáy $\implies SA \perp (ABCD)$.

### Dạng 4. Khoảng cách trong không gian

1. **Dạng 4.1. Khoảng cách từ chân đường cao $H$ đến mặt bên $(SBC)$ (Bài toán gốc 3 nét kẻ).** Mức độ: `TH`. Dấu hiệu nhận biết: kẻ $HM \perp BC$, nối $SM$, kẻ $HK \perp SM$; dùng hệ thức lượng $\frac{1}{HK^2} = \frac{1}{SH^2} + \frac{1}{HM^2}$.
2. **Dạng 4.2. Khoảng cách từ một điểm bất kỳ $M$ đến mặt phẳng $(P)$ bằng kỹ thuật dời điểm.** Mức độ: `VD`. Dấu hiệu nhận biết: $M$ không phải chân đường cao; nếu $MH \parallel (P)$ thì $d(M, (P)) = d(H, (P))$; nếu $MH \cap (P) = I$ thì $\frac{d(M, (P))}{d(H, (P))} = \frac{MI}{HI}$.
3. **Dạng 4.3. Khoảng cách giữa hai đường thẳng chéo nhau $a$ và $b$.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết:
   - Trường hợp vuông góc ($a \perp b$): dựng mặt phẳng $(P)$ chứa $b$ và vuông góc $a$ tại $I$, kẻ $IK \perp b$ thì $IK$ là đoạn vuông góc chung.
   - Trường hợp tổng quát: dựng mặt phẳng $(P)$ chứa $b$ và song song $a$, quy về $d(a, b) = d(a, (P)) = d(A, (P))$ rồi dời về chân đường cao!

### Dạng 5. Thể tích khối chóp, khối lăng trụ và khối chóp cụt đều

1. **Dạng 5.1. Tính trực tiếp $V_{\text{chóp}}, V_{\text{lăng trụ}}, V_{\text{chóp cụt đều}}$ khi biết đáy và chiều cao (từ góc hoặc khoảng cách).** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: kết hợp giả thiết góc giữa cạnh bên/mặt bên với đáy để tìm $h$, tính $B$ rồi áp công thức.
2. **Dạng 5.2. Tỷ số thể tích (công thức Simson cho tứ diện) và phương pháp chia tách, gián tiếp tính khoảng cách qua thể tích.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: dùng $\frac{V_{S.A'B'C'}}{V_{S.ABC}} = \frac{SA'}{SA}\cdot \frac{SB'}{SB}\cdot \frac{SC'}{SC}$, hoặc tính khoảng cách khó $d(A, (SBC)) = \frac{3V_{S.ABC}}{S_{\triangle SBC}}$ khi đáy và chiều cao đã dễ tính!

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu (Mức độ VD/VDC, kiểm tra trọng tâm góc nhị diện tù và khoảng cách hai đường chéo nhau).** Cho hình chóp $S.ABCD$ có đáy $ABCD$ là hình vuông cạnh $a$, cạnh bên $SA \perp (ABCD)$ và $SA = a\sqrt{2}$.
1. Tính côsin của góc phẳng nhị diện $[B, SC, D]$ và số đo góc này (làm tròn đến hàng phần mười của độ).
2. Tính khoảng cách giữa hai đường thẳng chéo nhau $BD$ và $SC$ theo $a$.

### Cách 1. Chuẩn tự luận hình học tổng hợp lớp 11

**Ý 1. Dựng trực tiếp góc phẳng nhị diện $[B, SC, D]$.**
- Vì $BC \perp AB$ (đáy hình vuông) và $BC \perp SA$ (do $SA \perp (ABCD)$) nên $BC \perp (SAB) \implies BC \perp SB$. Do đó $\triangle SBC$ vuông tại $B$ với $BC = a$, $SB = \sqrt{SA^2 + AB^2} = a\sqrt{3}$, cạnh huyền $SC = \sqrt{SB^2 + BC^2} = 2a$.
- Tương tự, $\triangle SDC$ vuông tại $D$ và bằng $\triangle SBC$ ($DC = a, SD = a\sqrt{3}, SC = 2a$).
- Trong $\triangle SBC$, kẻ đường cao $BH \perp SC$ ($H \in SC$). Ta tính được:
  $$BH = \frac{SB\cdot BC}{SC} = \frac{a\sqrt{3}\cdot a}{2a} = \frac{a\sqrt{3}}{2}, \quad CH = \frac{BC^2}{SC} = \frac{a^2}{2a} = \frac{a}{2}.$$
- Do $\triangle SDC = \triangle SBC$, đường cao từ $D$ xuống $SC$ cắt $SC$ tại điểm cách $C$ một đoạn bằng $\frac{a}{2}$, tức **trùng chính xác vào điểm $H$**. Do đó $DH \perp SC$ và $DH = \frac{a\sqrt{3}}{2}$.
- Vì $HB \subset (SBC), HD \subset (SCD)$ cùng vuông góc với giao tuyến $SC$ tại $H$, góc $\widehat{BHD}$ chính là **góc phẳng nhị diện** $[B, SC, D]$.
- Xét $\triangle BHD$ có $BH = DH = \frac{a\sqrt{3}}{2}$ và đường chéo hình vuông $BD = a\sqrt{2}$. Áp dụng định lý hàm cosin:
  $$\cos\widehat{BHD} = \frac{BH^2 + DH^2 - BD^2}{2\cdot BH \cdot DH} = \frac{\frac{3a^2}{4} + \frac{3a^2}{4} - 2a^2}{2\cdot \frac{3a^2}{4}} = \frac{-\frac{2}{4}}{\frac{6}{4}} = -\frac{1}{3}.$$
- Vì $\cos\widehat{BHD} = -\frac{1}{3} < 0$, góc nhị diện $[B, SC, D]$ là góc tù với số đo $\arccos\left(-\frac{1}{3}\right) \approx 109,5^\circ$. (Chú ý: nếu đề hỏi **góc giữa hai mặt phẳng** $(SBC)$ và $(SCD)$ thì mới lấy $|\cos| = \frac{1}{3} \approx 70,5^\circ$!).

**Ý 2. Dựng trực tiếp đoạn vuông góc chung của $BD$ và $SC$.**
- Gọi $O = AC \cap BD$. Ta có $BD \perp AC$ và $BD \perp SA \implies BD \perp (SAC)$.
- Trong mặt phẳng $(SAC)$, kẻ $OK \perp SC$ ($K \in SC$). Vì $OK \subset (SAC)$ và $BD \perp (SAC)$ nên $OK \perp BD$. Vậy $OK$ là đoạn vuông góc chung của $BD$ và $SC$, suy ra $d(BD, SC) = OK$.
- Xét $\triangle SAC$ vuông tại $A$ có $SA = a\sqrt{2}$ và $AC = a\sqrt{2}$, nên $\triangle SAC$ vuông cân tại $A$, suy ra $\widehat{SCA} = 45^\circ$.
- Trong $\triangle OKC$ vuông tại $K$ có $OC = \frac{AC}{2} = \frac{a\sqrt{2}}{2}$:
  $$OK = OC \cdot \sin 45^\circ = \frac{a\sqrt{2}}{2}\cdot \frac{\sqrt{2}}{2} = \frac{a}{2}.$$

### Cách 2. Kỹ thuật nhanh bằng Tọa độ hóa $Oxyz$ (ưu thế tuyệt đối khi ôn thi THPT và ĐGNL)

Chọn $a = 1$ và đặt hệ trục tọa độ $Oxyz$ tại $A(0; 0; 0)$ với tia $Ax$ chứa $B$, tia $Ay$ chứa $D$, tia $Az$ chứa $S$:
$$A(0; 0; 0), \quad B(1; 0; 0), \quad C(1; 1; 0), \quad D(0; 1; 0), \quad S(0; 0; \sqrt{2}).$$

- **Tính nhanh $d(BD, SC)$:**
  Ta có $\overrightarrow{BD} = (-1; 1; 0)$, $\overrightarrow{SC} = (1; 1; -\sqrt{2})$, $\overrightarrow{BS} = (-1; 0; \sqrt{2})$.
  Tích có hướng $\left[\overrightarrow{BD}, \overrightarrow{SC}\right] = (-\sqrt{2}; -\sqrt{2}; -2)$ có độ dài $\sqrt{2 + 2 + 4} = 2\sqrt{2}$.
  Áp dụng công thức khoảng cách hai đường chéo nhau:
  $$d(BD, SC) = \frac{\left|\left[\overrightarrow{BD}, \overrightarrow{SC}\right]\cdot \overrightarrow{BS}\right|}{\left|\left[\overrightarrow{BD}, \overrightarrow{SC}\right]\right|} = \frac{|(-\sqrt{2})(-1) + 0 + (-2)\sqrt{2}|}{2\sqrt{2}} = \frac{\sqrt{2}}{2\sqrt{2}} = \frac{1}{2} \implies \frac{a}{2}.$$

- **Tính nhanh góc nhị diện $[B, SC, D]$ bằng hai vectơ pháp tuyến hướng ra ngoài khối chóp:**
  - Vectơ pháp tuyến của $(SBC)$ hướng ra ngoài (kiểm tra $\vec{n}_1 \cdot \overrightarrow{BA} < 0$): $\vec{n}_1 = \left[\overrightarrow{SB}, \overrightarrow{BC}\right] = (\sqrt{2}; 0; 1)$.
  - Vectơ pháp tuyến của $(SCD)$ hướng ra ngoài (kiểm tra $\vec{n}_2 \cdot \overrightarrow{DA} < 0$): $\vec{n}_2 = \left[\overrightarrow{DC}, \overrightarrow{SD}\right] = (0; \sqrt{2}; 1)$.
  - Khi hai pháp tuyến cùng hướng ra ngoài khối chóp (hoặc cùng hướng vào trong), **góc phẳng nhị diện trong khối chóp bù với góc giữa hai pháp tuyến**:
    $$\cos[B, SC, D] = -\cos\left(\vec{n}_1, \vec{n}_2\right) = -\frac{\vec{n}_1 \cdot \vec{n}_2}{|\vec{n}_1|\cdot |\vec{n}_2|} = -\frac{1}{\sqrt{3}\cdot \sqrt{3}} = -\frac{1}{3}.$$

### Cách 3. Kiểm chứng số học và vectơ bằng Casio fx-580VN X (`MENU 5` Vector)

Bước 1. Vào chế độ Vector (`MENU 5`), gán:
- `VctA` $= (-1; 1; 0)$ ($\overrightarrow{BD}$), `VctB` $= (1; 1; -\sqrt{2})$ ($\overrightarrow{SC}$), `VctC` $= (-1; 0; \sqrt{2})$ ($\overrightarrow{BS}$).

Bước 2. Tính `Abs((VctA × VctB) · VctC) / Abs(VctA × VctB)`: máy trả về đúng `0.5` (khớp $\frac{a}{2}$).

Bước 3. Gán pháp tuyến $\vec{n}_1, \vec{n}_2$ vào `VctA`, `VctB`, bấm `OPTN -> Xuống -> 3 (Angle)` để ra góc giữa hai pháp tuyến $70,5288^\circ$, sau đó lấy $180^\circ - 70,5288^\circ = 109,4712^\circ \approx 109,5^\circ$ (nhớ đổi máy sang chế độ Độ `DEG`!).

### Bảng so sánh ba hướng tiếp cận

| Tiêu chí | Cách 1. Hình học tổng hợp | Cách 2. Tọa độ hóa $Oxyz$ | Cách 3. Casio Vector |
| --- | --- | --- | --- |
| Khi nào dùng | Bắt buộc trong bài tự luận lớp 11 (chưa học $Oxyz$) và bài hình đơn giản có sẵn tam giác vuông đẹp. | Thi trắc nghiệm THPT 2025+ và ĐGNL khi hình có gốc vuông góc (chóp $SA \perp$ đáy, lăng trụ đứng, hình hộp chữ nhật). | Kiểm chứng mọi phép tính tích có hướng, khoảng cách và đổi từ $\cos$ sang độ làm tròn ở Phần III. |
| Ưu điểm | Thấy rõ bản chất góc phẳng nhị diện $\widehat{BHD}$ là góc tù, không bao giờ nhầm dấu âm dương. | Không cần dựng hình chiếu phụ phức tạp cho các bài khoảng cách chéo nhau khó. | Tránh hoàn toàn sai sót nhân cộng căn bậc hai khi tính tích có hướng 3 chiều. |
| Giới hạn dễ sai | Dễ dựng sai điểm $H$ khi hai mặt bên không bằng nhau (lúc đó chân đường cao từ $B$ và $D$ xuống $SC$ không trùng nhau!). | Lỗi chí mạng nhất của Oxyz với góc nhị diện là lấy bừa $|\cos(\vec{n}_1, \vec{n}_2)|$ nên luôn ra góc nhọn $70,5^\circ$ thay vì góc tù $109,5^\circ$ nếu không kiểm tra chiều pháp tuyến! | Nhầm chế độ `RAD`/`DEG` khi bấm `SHIFT cos(-1/3)` sẽ ra `1.91` radian thay vì `109,5` độ. |

## 4. Các bẫy đề thi kinh điển

### Bẫy Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy sống còn của GDPT 2018: nhầm Góc nhị diện ($[0^\circ; 180^\circ]$) với Góc giữa hai mặt phẳng ($[0^\circ; 90^\circ]$).**
   Trong bài toán mẫu Mục 3, mệnh đề hay gài: "Số đo góc phẳng nhị diện $[B, SC, D]$ bằng $\arccos\frac{1}{3}$ (khoảng $70,5^\circ$)." Mệnh đề này **Sai** vì $[B, SC, D]$ là góc tù $\arccos\left(-\frac{1}{3}\right) \approx 109,5^\circ$. Khi hai nửa mặt phẳng tạo góc tù, góc nhị diện bằng $180^\circ - \varphi$ trong khi góc hai mặt phẳng bằng $\varphi$.

2. **Bẫy dựng sai góc phẳng nhị diện khi hai mặt bên không đối xứng.**
   Cho hình chóp $S.ABCD$ có đáy hình chữ nhật $AB = a, AD = 2a$ và $SA \perp (ABCD)$. Khi tìm góc nhị diện $[B, SC, D]$, chân đường cao từ $B$ xuống $SC$ và từ $D$ xuống $SC$ **không còn trùng nhau**! Nhiều học sinh vẫn nối $B$ và $D$ vào cùng một điểm $H$ trên $SC$ để tính $\widehat{BHD}$ rồi kết luận sai hoàn toàn.

3. **Bẫy nhầm mệnh đề "hai mặt phẳng cùng vuông góc với mặt phẳng thứ ba thì song song".**
   Sai! Hai bức tường kề nhau trong phòng cùng vuông góc với sàn nhà nhưng cắt nhau theo giao tuyến (cột góc tường) vuông góc với sàn nhà. Tương tự, "hai đường thẳng cùng vuông góc với một đường thẳng thứ ba thì song song" cũng **Sai** trong không gian 3D (trục $Ox$ và $Oy$ cùng vuông góc $Oz$ nhưng cắt nhau, hoặc một đường chéo với trục $Ox$).

4. **Bẫy bỏ sót giả thiết "hai đường thẳng cắt nhau" trong dấu hiệu $d \perp (P)$.**
   Mệnh đề hay gặp: "Nếu đường thẳng $d$ vuông góc với hai đường thẳng phân biệt nằm trong mặt phẳng $(P)$ thì $d \perp (P)$." Mệnh đề này **Sai** vì hai đường thẳng phân biệt trong $(P)$ có thể song song với nhau!

5. **Bẫy nhận diện chân đường cao của hình chóp có "các cạnh bên bằng nhau" vs "các mặt bên tạo góc bằng nhau với đáy".**
   - Các cạnh bên bằng nhau ($SA = SB = SC$) $\implies$ chân đường cao $H$ là **tâm đường tròn ngoại tiếp** đáy.
   - Các mặt bên tạo với đáy các góc bằng nhau (hình chiếu nằm trong đáy) $\implies$ chân đường cao $H$ là **tâm đường tròn nội tiếp** đáy.
   Học sinh rất hay đánh tráo hai khái niệm này khi đáy không phải tam giác đều.

### Bẫy Phần III (Trả lời ngắn)

1. **Bẫy quên hệ số $\frac{1}{3}$ trong thể tích khối chóp và khối chóp cụt đều.**
   Với hình lăng trụ thì $V = Bh$, còn với hình chóp phải có $\frac{1}{3}Bh$. Với chóp cụt đều $V = \frac{1}{3}h(B + B' + \sqrt{BB'})$, học sinh hay nhầm thành $\frac{1}{2}h(B + B')$ (nhầm sang công thức diện tích hình thang!) hoặc quên số hạng $\sqrt{BB'}$.
2. **Bẫy quên trung bình nhân diện tích khi đổi từ kích thước cạnh sang diện tích trong chóp cụt đều.**
   Đề cho cạnh đáy $a = 4, b = 2$, học sinh thay nhầm $B = 4, B' = 2$ thay vì $B = 16, B' = 4$ (hoặc với đáy tam giác đều cạnh $a$ quên $\frac{a^2\sqrt{3}}{4}$).
3. **Bẫy dùng nhầm độ dài cạnh bên làm chiều cao $h$ của lăng trụ xiên hoặc chóp đều.**
   Ví dụ hình chóp tứ giác đều có cạnh đáy $a$ và cạnh bên $a$, chiều cao không phải $a$ mà là $SO = \sqrt{a^2 - \left(\frac{a\sqrt{2}}{2}\right)^2} = \frac{a\sqrt{2}}{2}$.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

### Bốn mẫu sư phạm hóa giải nỗi sợ Hình học không gian Chương 8

1. **Bộ "5 mô hình gốc" (Canonical Archetypes) của hình chóp.** Thay vì dạy rời rạc 50 bài tập, Ahademy tổ chức toàn bộ Chương 8 quanh 5 mô hình chân đường cao chuẩn gặp trong 95% đề thi:
   - Mô hình 1: Có 1 cạnh bên vuông góc đáy ($SA \perp (ABCD)$).
   - Mô hình 2: Có 1 mặt bên vuông góc đáy ($(SAB) \perp (ABCD)$).
   - Mô hình 3: Có 2 mặt bên cùng vuông góc đáy (giao tuyến là đường cao).
   - Mô hình 4: Hình chóp đều (đáy đều, chân cao tại tâm đáy $O$).
   - Mô hình 5: Hình lăng trụ đứng và lăng trụ xiên biết hình chiếu của đỉnh $A'$.
2. **Quy tắc "3 nét kẻ vàng" cho góc nhị diện mặt bên và khoảng cách từ chân đường cao.**
   Đóng khung trực quan một quy trình đồ họa thống nhất lặp lại xuyên suốt từ bài Góc đến bài Khoảng cách:
   - Nét 1 (từ chân đường cao $H$): kẻ $HM \perp$ cạnh đáy $BC$.
   - Nét 2 (nối đỉnh $S$): nối $SM$ (tạo ngay góc phẳng nhị diện $\widehat{SMH}$!).
   - Nét 3 (trong tam giác vuông $SHM$): kẻ $HK \perp SM$ (tạo ngay khoảng cách $d(H, (SBC)) = HK$!).
   Cùng một hình 3 nét kẻ giải quyết đồng thời cả Góc nhị diện lẫn Khoảng cách!
3. **Thẻ cảnh báo đối chiếu "Nhị diện vs Hai mặt phẳng".** Luôn hiển thị sơ đồ hai mặt phẳng cắt nhau chia không gian thành 4 góc nhị diện (2 góc nhọn $\varphi$ và 2 góc tù $180^\circ - \varphi$) để học sinh hiểu ký hiệu $[B, SC, D]$ chọn **duy nhất 1 trong 4 góc** chứa hai điểm $B$ và $D$.
4. **Cây `BackwardTree` hai tầng cho bài khoảng cách khó.**
   - Tầng 1: Điểm cần tính $M$ đã phải chân đường cao $H$ chưa? Nếu chưa $\to$ Dời về $H$ bằng tỷ số đoạn thẳng (song song hoặc cắt mặt phẳng).
   - Tầng 2: Từ $H$ áp dụng đúng 3 nét kẻ vàng hoặc đảo sang công thức thể tích $d = \frac{3V}{S_{\text{đáy}}}$.

## 6. Các khối Markdown Render cần hỗ trợ

### 6.1. Đã có sẵn trong Ahademy và giới hạn thực tế

- `math-3d` có sẵn khung dây cho `pyramid_sabcd`, `tetrahedron_sabc`, `prism_abca1b1c1`, `axes_oxyz`.
- `StemMarkdownRenderer` hỗ trợ ký hiệu `\perp`, `\angle`, `\widehat{...}`, `\triangle`, `\vec`, `\sqrt`, `\frac`.

**Giới hạn thực tế phát hiện trong mã nguồn hiện tại:**
- `math-3d` hiện **thiếu hoàn toàn 5 thành phần sống còn của Chương 8**:
  1. Ký hiệu **góc vuông 3D** (ô vuông nhỏ góc $90^\circ$ gắn theo hai hướng vectơ trong không gian, ví dụ tại $SA \perp AB$, $BC \perp SB$, $BH \perp SC$, $OK \perp SC$).
  2. **Cung góc 3D tô màu** cho góc giữa đường và mặt (ví dụ $\widehat{SCA}$) và **cung góc phẳng nhị diện** (ví dụ cung góc tù $\widehat{BHD} \approx 109,5^\circ$) kèm hai nửa mặt phẳng tô bán trong suốt phân biệt màu.
  3. **Preset khối đa diện Chương 8**: thiếu `frustum_regular_square` (hình chóp cụt tứ giác đều), `cube` (hình lập phương), `cuboid` (hình hộp chữ nhật), `regular_pyramid_sabcd`.
  4. **Đoạn khoảng cách nổi bật** (mũi tên hai đầu màu nổi cho $d(BD, SC) = OK$ hoặc $HK$) và nút bật/tắt hệ trục tọa độ $Oxyz$ chồng lên đúng hình chóp để dạy song song Cách 1 và Cách 2!
  5. **Tương tác xoay 3D thực sự** (`pointerdrag` xoay azimuth/elevation) và che khuất nét đứt tự động theo mặt.
- Bộ LaTeX parser (`stem-math-tokens.ts`): `\widehat{...}` có đường gấp khúc SVG kéo ngang nhưng chưa tự điều chỉnh tỷ lệ hợp lý với biểu thức góc dài như `\widehat{(SC, (ABCD))}`. Đồng thời parser đang thiếu lệnh `\not\perp` (in thô chữ `not`), dù đã hỗ trợ tốt `\arccos` và ký hiệu tích có hướng `[\vec{u}, \vec{v}]`.

### 6.2. Cần xây mới hoặc nâng cấp kèm đặc tả cú pháp

1. **Nâng cấp `math-3d` lên chế độ Hình học vuông góc (Right-angle markers, Dihedral angle arc, Distance highlight, Oxyz overlay toggle, và Preset chóp cụt đều).**

````markdown
```math-3d
{
  "preset": "pyramid_sabcd",
  "interactiveOrbit": true,
  "showOxyzOverlayToggle": true,
  "vertices": [
    { "id": "A", "position": [0, 0, 0], "label": "A" },
    { "id": "B", "position": [2, 0, 0], "label": "B" },
    { "id": "C", "position": [2, 2, 0], "label": "C" },
    { "id": "D", "position": [0, 2, 0], "label": "D" },
    { "id": "S", "position": [0, 0, 2.828], "label": "S" },
    { "id": "H", "position": [1.5, 1.5, 0.707], "label": "H" },
    { "id": "O", "position": [1, 1, 0], "label": "O" },
    { "id": "K", "position": [1.5, 1.5, 0.707], "label": "K" }
  ],
  "faces": [
    { "id": "sbc", "vertices": ["S", "B", "C"], "fill": "accent", "opacity": 0.16, "step": 1 },
    { "id": "scd", "vertices": ["S", "C", "D"], "fill": "warning", "opacity": 0.16, "step": 1 }
  ],
  "rightAngles": [
    { "vertex": "A", "arm1": "S", "arm2": "B", "step": 0 },
    { "vertex": "B", "arm1": "S", "arm2": "C", "step": 1 },
    { "vertex": "H", "arm1": "B", "arm2": "S", "step": 2 },
    { "vertex": "H", "arm1": "D", "arm2": "S", "step": 2 }
  ],
  "angleArcs": [
    { "vertex": "H", "arm1": "B", "arm2": "D", "label": "109,5°", "kind": "dihedral", "step": 2 }
  ],
  "highlights": [
    { "from": "O", "to": "K", "kind": "distance", "label": "d(BD, SC) = a/2", "step": 3 }
  ]
}
```
````

2. **Khối mới `InteractiveLabBlock`: `DihedralBookLab` (Mô hình tương tác "cuốn sách mở góc nhị diện").**
   Cho học sinh kéo thanh trượt góc mở $\alpha \in [10^\circ; 170^\circ]$ giữa hai nửa mặt phẳng $(P)$ và $(Q)$, hiển thị song song hai chỉ số trên màn hình: **Góc nhị diện $[P, d, Q] = \alpha$** (chuyển màu đỏ cảnh báo khi $\alpha > 90^\circ$) và **Góc giữa hai mặt phẳng $((P), (Q)) = \min(\alpha, 180^\circ - \alpha)$**. Trải nghiệm 15 giây này xóa sạch sự nhầm lẫn của 90% học sinh.

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Cơ chế sinh bài tập tương tự

- **Xoay vòng 5 mô hình chân đường cao trên cùng 3 câu hỏi đích:** giữ nguyên cấu trúc hỏi (a) góc đường và mặt, (b) góc phẳng nhị diện, (c) khoảng cách hai đường chéo nhau hoặc thể tích, lần lượt thay đổi giả thiết chân đường cao từ $SA \perp$ đáy $\to$ $(SAB) \perp$ đáy ($\triangle SAB$ đều) $\to$ chóp tứ giác đều $\to$ lăng trụ đứng $\to$ lăng trụ xiên có $A'H \perp (ABC)$.
- **Chuỗi `whatIfTwist` kiểm tra bẫy góc nhị diện tù:** trong bài toán mẫu Mục 3, tăng hoặc giảm chiều cao $SA$ từ $a\sqrt{2}$ sang $SA = a$ (tính lại $\cos[B, SC, D]$) hoặc thay đổi yêu cầu từ góc nhị diện $[B, SC, D]$ sang góc nhị diện $[S, BC, A]$ (luôn nhọn) để học sinh nhận biết khi nào góc nhị diện có thể tù.
- **Chuỗi `checkpointSteps` chống sai hình chiếu:**
  - Checkpoint 1: Xác định chân đường cao $H$ của hình chóp trên đáy.
  - Checkpoint 2: Chọn đúng hình chiếu của đường thẳng (hoặc giao tuyến cạnh nhị diện) và 3 nét kẻ.
  - Checkpoint 3: Xác định tam giác vuông chứa đại lượng cần tính trước khi bấm máy.

### Liên kết đề thi chuẩn hóa

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | Phần I có 1 đến 2 câu (góc đường-mặt, thể tích chóp/lăng trụ/chóp cụt đều, khoảng cách cơ bản); Phần III Trả lời ngắn gần như chắc chắn có 1 đến 2 câu VD/VDC về **khoảng cách hai đường chéo nhau, góc nhị diện, hoặc thể tích thực tế** (chiếm 0,5 đến 1,0 điểm trọn vẹn). | 8% đến 14% (chương ăn điểm phân hóa lớn nhất của Toán 11 trong đề THPT!). |
| HSA (ĐHQG Hà Nội) | Hay ra câu tính khoảng cách điểm đến mặt, khoảng cách hai đường chéo nhau, góc nhị diện và thể tích khối chóp cụt/lăng trụ. | 10% đến 12% (mức TH đến VDC). |
| V-ACT (ĐHQG TP.HCM) | Xuất hiện đều đặn bài tính thể tích chóp, lăng trụ, hình hộp và góc trong không gian gắn vật thể thực tế (mái nhà, bể nước, hộp đựng). | 8% đến 10% (mức TH đến VD). |
| TSA (ĐH Bách khoa Hà Nội) | Rất chuộng bài toán cắt ghép khối đa diện, tối ưu thể tích thực tế (chóp cụt, lều trại), và câu hỏi Đúng/Sai kiểm chứng sâu góc nhị diện và quan hệ vuông góc. | 10% đến 14% (mức TH đến VDC). |

## 8. Những điểm có thể đang bỏ sót

### Sư phạm và nhận thức

- **Sự lệch nhịp giữa phương pháp Hình học tổng hợp (lớp 11) và Tọa độ hóa $Oxyz$ (lớp 12).** Khi học lớp 11, học sinh chưa được học $Oxyz$ nên bắt buộc phải thạo dựng hình tổng hợp (Cách 1). Nhưng khi ôn thi Tốt nghiệp THPT ở lớp 12, học sinh quay lại ôn chính Chương 8 này bằng công cụ $Oxyz$ (Cách 2). Ahademy nên có một công tắc ngữ cảnh trên bài giảng Chương 8: **"Chế độ học lớp 11 (Tổng hợp thuần)"** và **"Chế độ ôn thi THPT 12 (Mở khóa đối chiếu Oxyz)"** để không gây quá tải cho học sinh 11 mà vẫn phục vụ tối ưu thí sinh lớp 12!
- **Thiếu kỹ năng "rút mặt phẳng 2D riêng ra khỏi hình 3D".** Học sinh hay bị rối khi tính hệ thức lượng ngay trên hình chóp 3D bị méo góc (góc vuông nhìn như góc tù $135^\circ$). Mỗi bài giải mẫu nên đặt một hình phẳng 2D thu nhỏ của tam giác vuông tách riêng (ví dụ tách riêng $\triangle SBC$ vuông tại $B$ và $\triangle BHD$ cân tại $H$) ngay cạnh hình 3D.

### UX và hiển thị di động

- **Độ tương phản của nét đứt, góc vuông và mặt phẳng tô màu trong chế độ Dark Mode.** Trên nền tối, nếu hai mặt phẳng giao nhau $(SBC)$ và $(SCD)$ cùng tô màu quá đục hoặc trùng màu chữ nhãn đỉnh, học sinh sẽ không phân biệt được cạnh giao tuyến $SC$. Cần định nghĩa token màu bán trong suốt riêng (`opacity: 0.14 - 0.18`) và đường viền phát sáng nhẹ cho giao tuyến chính.

### Kỹ thuật dữ liệu và chấm điểm

- **Chuẩn hóa độ chính xác làm tròn độ và khoảng cách Phần III.** Các bài góc nhị diện hay ra góc lẻ như $109,471^\circ$. Nếu làm tròn đến hàng phần mười thành `109,5`, kết quả có đúng 5 ký tự gồm dấu phẩy nên vượt quá giới hạn 4 ô của phiếu tô THPT 2025. Đây là điểm mù lớn khi biên soạn đề thử THPT 2025. Với góc lớn hơn $100^\circ$, đề Phần III chuẩn Bộ GD&ĐT chỉ yêu cầu làm tròn đến **hàng đơn vị** (`109`, gồm 3 ký tự) hoặc hỏi giá trị $\cos\alpha$ làm tròn đến hàng phần chục (`-0,3`, gồm 4 ký tự vì `-0,33` có 5 ký tự) hoặc hỏi $a + b$ của phân số tối giản. Bộ kiểm định đề của Ahademy cần tự động kiểm tra `String(formattedAnswer).length <= 4` cho mọi câu `ShortResponseQuestion` gắn nhãn `thpt_2025`.

### Liên môn và cầu nối kiến thức

- **Cầu nối trực tiếp lên Toán 12 Chương II và Chương V ($Oxyz$).** Mọi bài tập mẫu Chương 8 nên gắn sẵn tọa độ gốc `anchorCoordinates` trong metadata (ẩn với học sinh 11, hiện khi học lớp 12) để học sinh lớp 12 giải lại đúng bài cũ bằng phương pháp $Oxyz$ và tự so sánh tốc độ giữa hai thế giới hình học.
