---
topicId: "chem-12-ch08-transition-metals-complexes"
subject: "chemistry"
grade: 12
chapterNumber: 8
title: "Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất"
gdpt2018Textbooks:
  kntt: "Chương 8: Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất (Bài 27: Đại cương về kim loại chuyển tiếp dãy thứ nhất; Bài 28: Sơ lược về phức chất; Bài 29: Một số tính chất và ứng dụng của phức chất)"
  ctst: "Chủ đề 8: Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất (Bài 19: Đại cương về kim loại chuyển tiếp thứ nhất; Bài 20: Sơ lược về phức chất và sự hình thành phức chất của ion kim loại chuyển tiếp trong dung dịch)"
  cd: "Chủ đề 8: Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất (Bài 19: Sơ lược về dãy kim loại chuyển tiếp thứ nhất; Bài 20: Sơ lược về phức chất)"
examWeight: "12% đến 15% tổng số câu Hóa học trong đề tốt nghiệp THPT (chương hoàn toàn mới trong GDPT 2018; thường gồm 3 đến 4 câu Phần I về cấu hình electron, màu ion, dạng hình học phức chất; 1 cụm Phần II Đúng/Sai về chuẩn độ Fe2+ bằng KMnO4 hoặc phản ứng thế phối tử đổi màu phức; 1 câu tính nồng độ chuẩn độ hoặc xác định công thức phức Phần III Trả lời ngắn)"
estimatedStudyHours: 12
prerequisites:
  - "chem-10-ch01-atomic-structure"
  - "chem-10-ch03-chemical-bonding"
  - "chem-10-ch04-redox-reactions"
  - "chem-12-ch05-electrochemistry-electrolysis"
  - "chem-12-ch06-ch07-metals-ia-iia"
unlocks:
  - "university-inorganic-coordination-chemistry"
  - "university-analytical-titration"
---

# Chương 8: Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nghe tới "kim loại chuyển tiếp dãy $3d$", "phức chất bát diện", "phối tử hai càng" hay "chuẩn độ $KMnO_4$", nhiều bạn tưởng đây là kiến thức đại học khó nhằn vừa được đưa xuống lớp 12. Nhưng thật ra Chương 8 lại giải thích mọi thứ gọn hơn rất nhiều so với chương trình cũ: thay vì học thuộc hàng chục phương trình rời rạc của sắt và chromium, em chỉ cần nắm **hai bức tranh trực giác** cực kỳ sáng sủa.

Hãy thử hình dung chương này qua hai câu chuyện quen thuộc sau:

- **Kim loại chuyển tiếp giống như người giữ hai chiếc ví sát cạnh nhau: ví ngoài ($4s$) và ví trong ($3d$).** Nhờ có nhiều electron tham gia liên kết ở cả hai ví, kim loại dãy $3d$ (từ $Sc$ đến $Cu$) đều rất cứng, nặng và khó nóng chảy hơn kim loại nhóm IA, IIA. Khi nhường electron để tiêu dùng (tạo cation), nguyên tử luôn **rút hết tiền ở ví ngoài ($4s$) trước rồi mới mở sang ví trong ($3d$)**. Chính khả năng rút linh hoạt số electron khác nhau và các electron độc thân trong phân lớp $3d$ tạo ra nhiều số oxi hóa và bảng màu sắc rực rỡ của ion kim loại chuyển tiếp trong dung dịch.
- **Phức chất giống như một ông chủ có sẵn $4$ hoặc $6$ chiếc ghế trống (orbital trống), mời các vị khách mang sẵn cặp electron tự do (phối tử như $H_2O, NH_3, Cl^-$) đến ngồi quanh bàn.** Tập hợp ngồi trong ngoặc vuông `[...]` gọi là cầu nội. Khi em đổi một vài vị khách quanh bàn (phản ứng thế phối tử, như nhỏ $NH_3$ hay $HCl$ đặc vào dung dịch đồng hoặc cobalt), không khí bữa tiệc đổi màu ngay lập tức: xanh lam thành xanh lam thẫm hoặc vàng lục, hồng chuyển sang xanh lam!

Thậm chí em đã gặp phức chất từ hồi học Chương 2 và Chương 3 rồi (thuốc thử Tollens $[Ag(NH_3)_2]^+$, nước Schweizer $[Cu(NH_3)_4](OH)_2$, phức đồng-alkylamine, phức màu tím biuret). Chương 8 chỉ đặt tên gọi chuẩn và giải thích rõ cấu trúc của chính những người quen đó.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều thống nhất định nghĩa dãy kim loại chuyển tiếp thứ nhất gồm **9 nguyên tố từ $Sc$ ($Z = 21$) đến $Cu$ ($Z = 29$)** (tách riêng $Zn$, $Z = 30$) và trình bày cấu tạo, hình học, ứng dụng của phức chất:

- **Kết nối tri thức (KNTT):** Tách phức chất thành 2 bài (Bài 28 và Bài 29); giới thiệu sơ lược thuyết liên kết hóa trị (VB) giải thích liên kết cho-nhận và viết đầy đủ phức đồng-ammonia là $[Cu(NH_3)_4(H_2O)_2]^{2+}$; hướng dẫn chi tiết từng bước thực hành chuẩn độ $FeSO_4$ bằng $KMnO_4$ trong $H_2SO_4$ loãng.
- **Chân trời sáng tạo (CTST):** Gộp phức chất vào Bài 20, nhấn mạnh hình ảnh 3D của phức tứ diện, vuông phẳng, bát diện và cặp cân bằng chuyển màu $[Co(H_2O)_6]^{2+}$ (hồng) $\rightleftharpoons$ $[CoCl_4]^{2-}$ (xanh lam); bổ sung bài tập chuẩn độ muối Mohr / $FeSO_4 \cdot 7H_2O$ kèm phân tích sai số thí nghiệm.
- **Cánh diều (CD):** Trình bày rõ khái niệm cầu nội, cầu ngoại, phức aqua và các ứng dụng sinh y học (nhân heme của hemoglobin, chlorophyll, vitamin $B_{12}$, thuốc trị ung thư cisplatin); nhấn mạnh vai trò tự chỉ thị của $KMnO_4$ trong chuẩn độ.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi thẻ bài tập dưới đây kết hợp bản chất hóa học và kỹ năng thực hành thí nghiệm chuẩn độ, nhận diện phức chất theo đúng hướng ra đề THPT 2025. Em hãy đi từ Ví dụ 1 lên Ví dụ 3 để làm chủ trọn vẹn chương mới này.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Cấu hình electron dãy 3d và màu sắc ion chuyển tiếp" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi viết cấu hình electron nguyên tử dãy $3d$ ($Z = 21 \to 29$), mức năng lượng $4s$ thấp hơn $3d$ một chút nên $4s$ được điền trước, nhưng nhớ hai ngoại lệ bán bão hòa và bão hòa bền vững: **$Cr$ ($[Ar]3d^54s^1$)** và **$Cu$ ($[Ar]3d^{10}4s^1$)**.
Nhưng khi nguyên tử biến thành cation, electron lớp ngoài cùng ($4s$) nằm xa hạt nhân hơn nên **luôn bị bứt ra trước khỏi $4s$, sau đó mới bứt đến $3d$**! Hiểu quy tắc "điền $4s$ trước, mất $4s$ trước" này, em sẽ không bao giờ viết nhầm $Fe^{2+}$ thành $[Ar]3d^44s^2$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Viết cấu hình electron của các nguyên tử $Cr$ ($Z = 24$), $Fe$ ($Z = 26$), $Cu$ ($Z = 29$) và các ion $Fe^{2+}$, $Fe^{3+}$, $Cu^{2+}$. Xác định số electron độc thân của ion $Fe^{2+}$ và $Fe^{3+}$.

**Cùng nghĩ trước khi làm.** Hãy viết cấu hình nguyên tử trung hòa trước, rồi xóa lần lượt các electron ở phân lớp $4s$ xong mới đụng tới $3d$!

:::step-walkthrough
::step{number="1" title="Viết cấu hình nguyên tử trung hòa và chú ý 2 ngoại lệ"}
- $Cr$ ($Z = 24$): $[Ar]3d^54s^1$ (chuyển $1e$ từ $4s$ sang $3d$ để đạt phân lớp bán bão hòa $3d^5$ bền vững).
- $Fe$ ($Z = 26$): $[Ar]3d^64s^2$.
- $Cu$ ($Z = 29$): $[Ar]3d^{10}4s^1$ (chuyển $1e$ sang đạt $3d^{10}$ bão hòa).
::
::step{number="2" title="Bứt electron từ $4s$ trước để viết cấu hình cation và đếm electron độc thân"}
- $Fe^{2+}$ (mất $2e$ ở $4s$): **$[Ar]3d^6$** $\to$ phân bố vào $5$ orbital $3d$ gồm 1 cặp ghép đôi và **$4$ electron độc thân**.
- $Fe^{3+}$ (mất tiếp $1e$ ở $3d$): **$[Ar]3d^5$** $\to$ mỗi orbital có 1 electron cùng chiều nên có **$5$ electron độc thân** (bán bão hòa rất bền).
- $Cu^{2+}$ (mất $1e$ ở $4s$ và $1e$ ở $3d$): **$[Ar]3d^9$** (còn $1$ electron độc thân).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho 4 ống nghiệm không nhãn chứa riêng rẽ các dung dịch loãng: $CuSO_4$, $FeSO_4$, $FeCl_3$ và $ZnSO_4$.
1. Nêu màu sắc ban đầu của từng dung dịch.
2. Khi nhỏ dung dịch $NaOH$ dư vào 4 ống nghiệm rồi để yên trong không khí vài phút, hiện tượng quan sát được ở mỗi ống nghiệm là gì?

:::step-walkthrough
::step{number="1" title="Nhận diện màu sắc dung dịch ion chuyển tiếp và ion $d^{10}$"}
- $CuSO_4$ ($[Cu(H_2O)_6]^{2+}$): **màu xanh lam**.
- $FeSO_4$ ($[Fe(H_2O)_6]^{2+}$): **màu xanh lục nhạt** (gần như không màu nếu rất loãng).
- $FeCl_3$ ($Fe^{3+}$ thủy phân một phần): **màu vàng nâu**.
- $ZnSO_4$ ($Zn^{2+}$ có cấu hình $3d^{10}$ bão hòa, không còn $e$ độc thân): **không màu**.
::
::step{number="2" title="Hiện tượng khi nhỏ dung dịch $NaOH$ dư"}
- $CuSO_4$: xuất hiện kết tủa **xanh lam nhạt** $Cu(OH)_2$ không tan trong $NaOH$ dư.
- $FeSO_4$: xuất hiện kết tủa **trắng hơi xanh** $Fe(OH)_2$, nhanh chóng hóa **nâu đỏ** ngoài không khí do bị oxi hóa thành $Fe(OH)_3$.
- $FeCl_3$: xuất hiện ngay kết tủa **nâu đỏ** $Fe(OH)_3$.
- $ZnSO_4$: xuất hiện kết tủa keo **trắng** $Zn(OH)_2$, sau đó kết tủa **tan dần** trong $NaOH$ dư tạo dung dịch không màu chứa $[Zn(OH)_4]^{2-}$ (lưỡng tính).
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Xét dãy nguyên tố từ scandium ($Sc, Z = 21$) đến zinc ($Zn, Z = 30$). Đánh giá tính đúng sai của bốn phát biểu sau:
- a) Theo quy ước IUPAC, nguyên tố zinc ($Zn$) được xếp vào dãy kim loại chuyển tiếp thứ nhất vì thuộc khối $d$.
- b) Kim loại chuyển tiếp dãy thứ nhất có nhiệt độ nóng chảy và độ cứng cao hơn hẳn kim loại kiềm thổ ở cùng chu kì 4 (như $Ca$) vì cả electron $3d$ và $4s$ đều tham gia liên kết kim loại.
- c) Nguyên tử $Cr$ ($Z = 24$) có tất cả $6$ electron độc thân ở trạng thái cơ bản.
- d) Trong dung dịch nước, ion $Sc^{3+}$ có màu sắc rực rỡ giống ion $Fe^{3+}$ và $Cu^{2+}$.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra định nghĩa IUPAC và cấu hình electron"}
- **Ý a) Sai.** Kim loại chuyển tiếp phải có phân lớp $d$ **chưa bão hòa** ở trạng thái nguyên tử hoặc ở ít nhất một dạng ion phổ biến. Zinc có phân lớp $3d^{10}$ đã bão hòa hoàn toàn ở cả nguyên tử $Zn$ ($3d^{10}4s^2$) lẫn ion duy nhất $Zn^{2+}$ ($3d^{10}$), nên không tính là kim loại chuyển tiếp. (Dãy chuyển tiếp thứ nhất gồm 9 nguyên tố $Sc \to Cu$).
- **Ý b) Đúng.** Sự góp mặt của các electron $3d$ làm mật độ electron trong liên kết kim loại tăng mạnh, khiến tinh thể cứng và khó nóng chảy hơn $Ca$.
- **Ý c) Đúng.** $Cr$ có cấu hình $[Ar]3d^54s^1$, gồm $5$ electron độc thân ở $3d$ và $1$ electron độc thân ở $4s$, tổng cộng **$6$ electron độc thân**.
- **Ý d) Sai.** $Sc$ ($Z = 21$) có cấu hình $[Ar]3d^14s^2 \implies Sc^{3+}$ có cấu hình $[Ar]3d^0$ (không còn electron $d$ nào nên không hấp thụ ánh sáng nhìn thấy, dung dịch $Sc^{3+}$ **không màu**!).
::
::method-tab{title="Góc nhìn 2: Quy tắc nhớ nhanh về màu ion họ $d$"}
Ion họ $d$ chỉ có màu trong dung dịch khi phân lớp $3d$ có từ $1$ đến $9$ electron ($3d^1$ đến $3d^9$). Hai đầu mút **$3d^0$ ($Sc^{3+}$, $Ti^{4+}$)** và **$3d^{10}$ ($Cu^+$, $Zn^{2+}$)** đều không màu trong dung dịch nước!
::
:::

::::

::::problem-type-tab{title="Dạng 2: Chuẩn độ Fe2+ bằng KMnO4 và phân tích sai số thí nghiệm" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Phép chuẩn độ dung dịch $Fe^{2+}$ bằng $KMnO_4$ trong môi trường $H_2SO_4$ loãng thực chất là một cân bằng bảo toàn electron đơn giản: mỗi ion $Fe^{2+}$ chỉ nhường **$1e$** (lên $Fe^{3+}$), còn mỗi ion $MnO_4^-$ trong môi trường acid nhận **$5e$** (xuống $Mn^{2+}$ gần như không màu). Vì vậy tỉ lệ phản ứng luôn cố định **$5Fe^{2+} : 1MnO_4^-$**, tức là:
$$n_{Fe^{2+}} = 5 \cdot n_{KMnO_4}.$$
Thú vị ở chỗ chính $KMnO_4$ đóng vai **chất tự chỉ thị**: khi còn $Fe^{2+}$, giọt tím $KMnO_4$ rơi xuống lập tức mất màu; ngay khi hết sạch $Fe^{2+}$, chỉ $1$ giọt $KMnO_4$ dư làm cả bình chuyển sang **màu hồng nhạt bền khoảng 20 giây** báo hiệu điểm tương đương. Mọi yêu cầu thao tác (chọn $H_2SO_4$ thay vì $HCl/HNO_3$, đặt $KMnO_4$ lên burette, đọc mép trên mặt thoáng) đều xuất phát từ tính oxi hóa mạnh và màu tím đậm của $MnO_4^-$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Lấy $10{,}0\text{ mL}$ dung dịch $FeSO_4$ cho vào bình tam giác, thêm $5\text{ mL}$ dung dịch $H_2SO_4$ loãng dư rồi chuẩn độ bằng dung dịch $KMnO_4\ 0{,}020\text{ M}$ cho đến khi xuất hiện màu hồng nhạt bền. Thể tích $KMnO_4$ tiêu tốn là $15{,}0\text{ mL}$. Tính nồng độ mol của dung dịch $FeSO_4$ ban đầu.

**Cùng nghĩ trước khi làm.** Hãy nhớ $n_{Fe^{2+}}$ gấp $5$ lần $n_{KMnO_4}$, đừng chia nhầm cho $5$ nhé!

:::step-walkthrough
::step{number="1" title="Tính số mol $KMnO_4$ và suy ra số mol $Fe^{2+}$"}
$n_{KMnO_4} = 0{,}015 \times 0{,}020 = 3{,}0 \times 10^{-4}\text{ mol}$.
Theo phương trình $5Fe^{2+} + MnO_4^- + 8H^+ \to 5Fe^{3+} + Mn^{2+} + 4H_2O$:
$$n_{Fe^{2+}} = 5 \times 3{,}0 \times 10^{-4} = 1{,}5 \times 10^{-3}\text{ mol}.$$
::
::step{number="2" title="Tính nồng độ mol của dung dịch $FeSO_4$"}
$$C_M(FeSO_4) = \frac{1{,}5 \times 10^{-3}}{0{,}010} = \mathbf{0{,}15\text{ M}}.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một học sinh tiến hành chuẩn độ $10{,}0\text{ mL}$ dung dịch muối Mohr $(NH_4)_2Fe(SO_4)_2 \cdot 6H_2O$ bằng dung dịch $KMnO_4\ 0{,}020\text{ M}$ thu được bảng kết quả 4 lần đo như sau:
- Lần 1 (thăm dò nhanh): $12{,}80\text{ mL}$
- Lần 2: $12{,}15\text{ mL}$
- Lần 3: $12{,}10\text{ mL}$
- Lần 4: $12{,}20\text{ mL}$
1. Tính giá trị thể tích $KMnO_4$ trung bình hợp lí để tính kết quả chuẩn độ.
2. Nêu lý do tại sao phải đọc vạch burette chứa $KMnO_4$ ở **mép trên** mặt thoáng và lý do không dùng $HCl$ thay cho $H_2SO_4$ loãng.

:::step-walkthrough
::step{number="1" title="Loại bỏ giá trị ngoại lai và tính trung bình 3 lần lặp ổn định"}
Lần 1 là phép đo thăm dò bị lố điểm tương đương (lệch hơn $0{,}6\text{ mL}$ so với các lần sau), nên ta loại bỏ lần 1 và lấy trung bình của 3 lần đo lặp ổn định:
$$V_{\text{tb}} = \frac{12{,}15 + 12{,}10 + 12{,}20}{3} = \mathbf{12{,}15\text{ mL}}.$$
::
::step{number="2" title="Giải thích hai kỹ thuật thao tác chuẩn độ"}
- Dung dịch $KMnO_4$ có **màu tím đậm** không nhìn xuyên qua được đáy mặt khum, nên bắt buộc đọc ở **mép trên** của mặt thoáng dung dịch (ngược với dung dịch không màu đọc ở đáy mặt khum).
- Không dùng $HCl$ vì ion $Cl^-$ bị $MnO_4^-$ oxi hóa thành khí $Cl_2$ làm tiêu tốn dư $KMnO_4$, gây sai lệch kết quả.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một mẫu muối $FeSO_4 \cdot 7H_2O$ ($M = 278\text{ g/mol}$) bảo quản lâu ngày ngoài không khí bị oxi hóa một phần thành hợp chất sắt(III). Cân chính xác $5{,}56\text{ gam}$ mẫu muối trên, hòa tan hoàn toàn vào nước có chứa sẵn $H_2SO_4$ loãng rồi định mức thành đúng $100{,}0\text{ mL}$ dung dịch $X$. Lấy chính xác $10{,}0\text{ mL}$ dung dịch $X$ cho vào bình tam giác, thêm tiếp $5\text{ mL}$ dung dịch $H_2SO_4\ 2\text{ M}$ rồi chuẩn độ bằng dung dịch $KMnO_4\ 0{,}020\text{ M}$. Thể tích $KMnO_4$ tiêu tốn sau 3 lần chuẩn độ lặp lại lần lượt là $17{,}95\text{ mL}$, $18{,}00\text{ mL}$ và $18{,}05\text{ mL}$.
1. Tính phần trăm số mol $Fe^{2+}$ trong mẫu ban đầu đã bị oxi hóa thành $Fe^{3+}$ (giả sử khối lượng mẫu hầu như không đổi đáng kể so với $FeSO_4 \cdot 7H_2O$).
2. Nếu học sinh lỡ dùng $5\text{ mL}$ dung dịch $HCl\ 2\text{ M}$ thay cho $H_2SO_4\ 2\text{ M}$ thì phần trăm $Fe^{2+}$ bị oxi hóa tính được sẽ lớn hơn hay nhỏ hơn giá trị thực?

:::method-compare
::method-tab{title="Góc nhìn 1: Tính tuần tự theo số mol và nhân hệ số pha loãng"}
- Thể tích chuẩn độ trung bình: $V_{\text{tb}} = \frac{17{,}95 + 18{,}00 + 18{,}05}{3} = 18{,}00\text{ mL}$.
- Số mol $KMnO_4$ cho $10{,}0\text{ mL}$ dung dịch $X$: $n_{KMnO_4} = 0{,}020 \times 0{,}018 = 3{,}6 \times 10^{-4}\text{ mol}$.
- Số mol $Fe^{2+}$ trong $10{,}0\text{ mL}$: $5 \times 3{,}6 \times 10^{-4} = 1{,}8 \times 10^{-3}\text{ mol}$.
- Nhân hệ số pha loãng $\frac{100{,}0}{10{,}0} = 10$ cho cả bình định mức $100\text{ mL}$: $n_{Fe^{2+}\text{ còn lại}} = 0{,}018\text{ mol}$.
- Tổng số mol sắt ban đầu trong $5{,}56\text{ gam}$: $n_{\text{tổng}} = \frac{5{,}56}{278} = 0{,}020\text{ mol}$.
- Phần trăm $Fe^{2+}$ đã bị oxi hóa: $\frac{0{,}020 - 0{,}018}{0{,}020} \times 100\% = \mathbf{10\%}$.
- **Ý 2 (Phân tích sai số):** Dùng $HCl$ làm $MnO_4^-$ oxi hóa thêm $Cl^-$, khiến $V_{KMnO_4}$ đo được **tăng giả tạo**, suy ra $n_{Fe^{2+}\text{ còn lại}}$ tính được **lớn hơn thực tế**, kéo theo phần trăm $Fe^{2+}$ **đã bị oxi hóa** tính được sẽ **nhỏ hơn thực tế**!
::
::method-tab{title="Góc nhìn 2: Bảo toàn electron trực tiếp theo nồng độ trên mL"}
Áp dụng đẳng thức $C_M(Fe^{2+}) \cdot V_{Fe^{2+}} \cdot 1 = C_M(KMnO_4) \cdot V_{KMnO_4} \cdot 5$:
$$C_M(Fe^{2+}) = \frac{5 \times 0{,}020 \times 18{,}00}{10{,}0} = 0{,}18\text{ M}.$$
Nồng độ sắt ban đầu trong bình $0{,}1\text{ L}$ là $C_0 = \frac{0{,}020}{0{,}1} = 0{,}20\text{ M}$.
Tỉ lệ phần trăm đã bị oxi hóa tính ngay từ nồng độ:
$$\frac{0{,}20 - 0{,}18}{0{,}20} \times 100\% = \mathbf{10\%}.$$
::
:::

::::

::::problem-type-tab{title="Dạng 3: Cấu tạo phức chất, số phối trí và hình học không gian" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đọc cấu tạo một phức chất giống như bóc vỏ một hộp quà:
- Mọi thứ nằm **bên ngoài ngoặc vuông `[...]`** gọi là **cầu ngoại** (ion hóa hoàn toàn khi hòa tan vào nước).
- Toàn bộ cụm nằm **trong ngoặc vuông `[...]`** là **cầu nội**, gồm một **nguyên tử trung tâm** (cation kim loại hoặc nguyên tử kim loại) liên kết cho-nhận với các **phối tử (ligand)**.
- **Số phối trí** là **tổng số liên kết cho-nhận (liên kết $\sigma$)** mà các phối tử tạo với nguyên tử trung tâm. Nếu mọi phối tử là **1 càng** ($H_2O, NH_3, Cl^-, OH^-, CN^-$) thì số phối trí bằng đúng số lượng phối tử; nhưng nếu gặp phối tử **2 càng** như ethylenediamine (`en`: $H_2N-CH_2-CH_2-NH_2$) hoặc oxalate ($C_2O_4^{2-}$), mỗi phân tử đóng góp **2** liên kết phối trí vào số phối trí!
- Còn về **đồng phân hình học *cis*/*trans***: phức vuông phẳng $MA_2B_2$ có 2 đỉnh đối diện góc $180^\circ$ và 2 đỉnh kề góc $90^\circ$ nên **có đồng phân *cis*/*trans*** (như cisplatin); ngược lại, phức tứ diện $MA_2B_2$ có 4 đỉnh hoàn toàn tương đương nhau (đều cách nhau $109{,}5^\circ$) nên **không có đồng phân hình học *cis*/*trans***.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Xác định nguyên tử trung tâm, phối tử, số phối trí, điện tích ion phức và số oxi hóa của nguyên tử trung tâm trong hai phức chất sau: $K_4[Fe(CN)_6]$ và $[Cu(NH_3)_4(H_2O)_2]SO_4$.

**Cùng nghĩ trước khi làm.** Hãy nhớ tổng số oxi hóa của nguyên tử trung tâm cộng tổng điện tích các phối tử bên trong ngoặc vuông phải bằng đúng điện tích của cả ion phức!

:::step-walkthrough
::step{number="1" title="Phân tích $K_4[Fe(CN)_6]$"}
- Ion phức là $[Fe(CN)_6]^{4-}$ (điện tích $-4$ vì đi với $4 K^+$ cầu ngoại).
- Nguyên tử trung tâm: $Fe$ (số oxi hóa $+2$, vì $x + 6(-1) = -4 \implies x = +2$).
- Phối tử: $CN^-$ (6 phối tử 1 càng), nên **số phối trí bằng $6$**.
::
::step{number="2" title="Phân tích $[Cu(NH_3)_4(H_2O)_2]SO_4$"}
- Ion phức là $[Cu(NH_3)_4(H_2O)_2]^{2+}$ (điện tích $+2$ vì đi với $SO_4^{2-}$ cầu ngoại).
- Nguyên tử trung tâm: $Cu$ (số oxi hóa $+2$, vì $NH_3$ và $H_2O$ đều trung hòa điện).
- Phối tử: 4 phân tử $NH_3$ và 2 phân tử $H_2O$ (đều 1 càng), tổng cộng **số phối trí bằng $6$**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho các phức chất: $[CoCl_4]^{2-}$, $[PtCl_2(NH_3)_2]$, $[Fe(H_2O)_6]^{3+}$ và $[CoCl_2(NH_3)_2]$.
1. Xác định dạng hình học không gian của mỗi phức chất trên.
2. Tại sao $[PtCl_2(NH_3)_2]$ tồn tại hai đồng phân hình học *cis*/*trans* (trong đó đồng phân *cis* là thuốc trị ung thư cisplatin), còn phức tứ diện $[CoCl_2(NH_3)_2]$ lại không có đồng phân hình học?

:::step-walkthrough
::step{number="1" title="Gán dạng hình học dựa vào số phối trí và bản chất kim loại"}
- $[CoCl_4]^{2-}$ và $[CoCl_2(NH_3)_2]$ (số phối trí $4$): dạng **tứ diện**.
- $[PtCl_2(NH_3)_2]$ (ngoại lệ phổ biến của $Pt^{2+}$ số phối trí $4$): dạng **vuông phẳng**.
- $[Fe(H_2O)_6]^{3+}$ (số phối trí $6$): dạng **bát diện**.
::
::step{number="2" title="Giải thích tính xuất hiện đồng phân hình học"}
Trong hình vuông phẳng, hai phối tử $Cl^-$ có thể đặt ở hai đỉnh kề nhau (góc $90^\circ$, đồng phân *cis*) hoặc ở hai đỉnh đối diện nhau (góc $180^\circ$, đồng phân *trans*). Ngược lại, trong hình tứ diện đều, cả 4 đỉnh đều kề nhau một góc như nhau ($\approx 109{,}5^\circ$), nên dù đổi chỗ hai phối tử nào thì sau khi xoay vẫn trùng khít nhau.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Xét hai phức chất chứa phối tử hai càng là $[Fe(C_2O_4)_3]^{3-}$ (với $C_2O_4^{2-}$ là ion oxalate) và $[Co(en)_2Cl_2]Cl$ (với `en` là ethylenediamine $H_2N-CH_2-CH_2-NH_2$).
1. Xác định số lượng phối tử, số phối trí, số oxi hóa của nguyên tử trung tâm và dạng hình học của cả hai phức chất trên.
2. Ion phức $[Co(en)_2Cl_2]^+$ có đồng phân hình học *cis*/*trans* không? Mô tả vị trí của hai phối tử $Cl^-$ trong không gian ở mỗi đồng phân.

:::method-compare
::method-tab{title="Góc nhìn 1: Phân tích theo số càng của phối tử"}
- Trong $[Fe(C_2O_4)_3]^{3-}$: có **$3$ phối tử** $C_2O_4^{2-}$ (mỗi phối tử 2 càng dùng 2 nguyên tử O tạo 2 liên kết phối trí), nên **số phối trí của $Fe$ bằng $3 \times 2 = 6$** (dạng **bát diện**). Số oxi hóa của $Fe$: $x + 3(-2) = -3 \implies \mathbf{+3}$.
- Trong $[Co(en)_2Cl_2]Cl$: cầu nội là $[Co(en)_2Cl_2]^+$ gồm **$4$ phối tử** ($2$ `en` trung hòa 2 càng và $2$ $Cl^-$ 1 càng), tổng **số phối trí bằng $2 \times 2 + 2 \times 1 = 6$** (dạng **bát diện**). Số oxi hóa của $Co$: $x + 2(0) + 2(-1) = +1 \implies \mathbf{+3}$.
::
::method-tab{title="Góc nhìn 2: Hình dung cấu trúc bát diện xét đồng phân *cis*/*trans*"}
Coi $Co^{3+}$ nằm ở tâm của khối bát diện có $6$ đỉnh:
- Nếu đặt hai phối tử $Cl^-$ ở hai đỉnh đối diện xuyên qua tâm (góc $Cl-Co-Cl$ bằng $180^\circ$), hai vòng `en` còn lại ôm quanh mặt phẳng vuông góc $\to$ thu được đồng phân ***trans*** (đối xứng).
- Nếu đặt hai phối tử $Cl^-$ ở hai đỉnh kề nhau (góc $Cl-Co-Cl$ bằng $90^\circ$), thu được đồng phân ***cis***.
Vậy $[Co(en)_2Cl_2]^+$ **có tồn tại đồng phân hình học *cis*/*trans***.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Phức aqua, thế phối tử đổi màu và giải mã cầu nội" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi hòa tan muối kim loại chuyển tiếp vào nước, các ion kim loại lập tức kết hợp với nước tạo **phức aqua** (như $[Cu(H_2O)_6]^{2+}$ màu xanh lam, $[Co(H_2O)_6]^{2+}$ màu hồng). Khi thêm tác nhân mới chứa phối tử mạnh hơn hoặc nồng độ rất lớn ($NH_3$, $Cl^-$ từ $HCl$ đặc), các phối tử mới đẩy một phần hoặc toàn bộ phân tử $H_2O$ ra ngoài tạo **phản ứng thế phối tử** kèm theo sự biến đổi màu sắc rất đẹp.
Còn với bài toán xác định công thức cầu nội từ kết tủa $AgCl$ hay $BaSO_4$: chỉ những ion nằm tự do ở **cầu ngoại** (ngoài ngoặc vuông) mới phân li ngay ra dung dịch để kết tủa với $Ag^+$ hay $Ba^{2+}$; những ion đã bị giữ chặt trong **cầu nội** (trong ngoặc vuông) không tham gia kết tủa tức thì!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Mô tả hiện tượng và viết phương trình phản ứng xảy ra trong hai thí nghiệm sau:
1. Nhỏ từ từ đến dư dung dịch $NH_3$ vào ống nghiệm chứa dung dịch $CuSO_4$.
2. Nhỏ vài giọt dung dịch $HCl$ đặc vào ống nghiệm chứa dung dịch $CuSO_4$.

**Cùng nghĩ trước khi làm.** Hãy nhớ hiện tượng nhỏ $NH_3$ vào $CuSO_4$ không đổi màu ngay một bước đâu nhé, nó đi qua hai bước rất rõ rệt!

:::step-walkthrough
::step{number="1" title="Hiện tượng hai giai đoạn với dung dịch $NH_3$"}
- Ban đầu (khi $NH_3$ còn ít): tính base của $NH_3$ tạo ra **kết tủa màu xanh lam nhạt $Cu(OH)_2$**:
  $[Cu(H_2O)_6]^{2+} + 2NH_3 \to [Cu(H_2O)_4(OH)_2]\downarrow + 2NH_4^+$ (hoặc viết gọn $Cu(OH)_2\downarrow$).
- Tiếp tục nhỏ $NH_3$ đến dư: kết tủa tan dần, tạo thành dung dịch trong suốt màu **xanh lam thẫm** do phản ứng thế phối tử:
  $$Cu(OH)_2 + 4NH_3 + 2H_2O \to [Cu(NH_3)_4(H_2O)_2](OH)_2.$$
::
::step{number="2" title="Phản ứng thế phối tử với dung dịch $HCl$ đặc"}
Dung dịch chuyển từ màu xanh lam sang màu **vàng lục** (hoặc vàng) do $Cl^-$ thế chỗ các phối tử $H_2O$:
$$[Cu(H_2O)_6]^{2+}\ (\text{xanh lam}) + 4Cl^- \rightleftharpoons [CuCl_4]^{2-}\ (\text{vàng}) + 6H_2O.$$
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.**
1. Khi thêm $HCl$ đặc vào dung dịch $CoCl_2$ màu hồng, dung dịch chuyển sang màu xanh lam. Nếu thêm tiếp nước cất để pha loãng, dung dịch lại quay trở về màu hồng. Giải thích hiện tượng trên bằng nguyên lí chuyển dịch cân bằng Le Chatelier.
2. Vì sao hít phải khí $CO$ (khi đốt than trong phòng kín) lại gây ngộ độc nghiêm trọng, thậm chí tử vong rất nhanh?

:::step-walkthrough
::step{number="1" title="Giải thích cân bằng đổi màu của phức cobalt(II)"}
Trong dung dịch tồn tại cân bằng thế phối tử:
$$[Co(H_2O)_6]^{2+}\ (\text{hồng}) + 4Cl^- \rightleftharpoons [CoCl_4]^{2-}\ (\text{xanh lam}) + 6H_2O.$$
Khi thêm $HCl$ đặc (tăng mạnh nồng độ $Cl^-$), cân bằng chuyển dịch sang phải tạo phức $[CoCl_4]^{2-}$ màu xanh lam. Khi thêm nước cất pha loãng (tăng nồng độ $H_2O$ và giảm nồng độ $Cl^-$), cân bằng dịch chuyển ngược sang trái trả lại màu hồng của phức aqua.
::
::step{number="2" title="Giải thích cơ chế ngộ độc khí $CO$ qua phản ứng thế phối tử"}
Trong máu, ion $Fe^{2+}$ của nhân heme thuộc hemoglobin liên kết thuận nghịch với phối tử $O_2$ để chở oxygen đi nuôi tế bào. Khí $CO$ là phối tử liên kết với $Fe^{2+}$ **mạnh gấp khoảng 200 lần** so với $O_2$, nên $CO$ đẩy $O_2$ ra khỏi nhân heme tạo phức carboxyhemoglobin cực bền, làm hồng cầu mất khả năng vận chuyển oxygen cho cơ thể.
::
:::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Muối phức chromium(III) có công thức phân tử chung $CrCl_3 \cdot 6H_2O$ tồn tại dưới ba dạng đồng phân có màu sắc khác nhau lần lượt là tím ($X$), xanh lục nhạt ($Y$) và xanh lục đậm ($Z$). Khi cho $0{,}01\text{ mol}$ mỗi đồng phân tác dụng hoàn toàn với dung dịch $AgNO_3$ dư thì lượng kết tủa trắng $AgCl$ thu được lần lượt là $0{,}03\text{ mol}$ (từ $X$), $0{,}02\text{ mol}$ (từ $Y$) và $0{,}01\text{ mol}$ (từ $Z$). Biết ion $Cr^{3+}$ luôn có số phối trí bằng $6$. Xác định công thức cấu tạo (cầu nội, cầu ngoại và nước kết tinh nếu có) của $X, Y, Z$.

:::method-compare
::method-tab{title="Góc nhìn 1: Quy tắc 2 bước chốt cầu ngoại trước, lấp đầy cầu nội sau"}
- Số mol $AgCl$ thu được trên $1\text{ mol}$ phức chất chính bằng **số ion $Cl^-$ tự do nằm ở cầu ngoại** (ngoài ngoặc vuông):
  + $X$ tạo $3\text{ mol } AgCl \implies$ cả $3\text{ Cl}^-$ nằm ở cầu ngoại ($0\text{ Cl}^-$ trong cầu nội). Vì số phối trí của $Cr^{3+}$ là $6$, cầu nội nhận đủ $6$ phân tử $H_2O$: **$[Cr(H_2O)_6]Cl_3$**.
  + $Y$ tạo $2\text{ mol } AgCl \implies$ có $2\text{ Cl}^-$ ở cầu ngoại, còn $1\text{ Cl}^-$ nằm trong cầu nội. Để đủ số phối trí $6$, cầu nội chỉ lấy $5\text{ H}_2O$, còn $1\text{ H}_2O$ nằm ngoài làm nước kết tinh: **$[Cr(H_2O)_5Cl]Cl_2 \cdot H_2O$**.
  + $Z$ tạo $1\text{ mol } AgCl \implies$ có $1\text{ Cl}^-$ ở cầu ngoại, $2\text{ Cl}^-$ nằm trong cầu nội, nên cầu nội lấy $4\text{ H}_2O$ và còn $2\text{ H}_2O$ kết tinh ngoài: **$[Cr(H_2O)_4Cl_2]Cl \cdot 2H_2O$**.
::
::method-tab{title="Góc nhìn 2: Kiểm tra chéo bằng độ dẫn điện mol của dung dịch"}
Khi hòa tan vào nước, mỗi phân tử phức phân li thành:
- $X$: $1\text{ ion } [Cr(H_2O)_6]^{3+} + 3\text{ Cl}^- \implies 4\text{ ion}$ (dẫn điện mạnh nhất).
- $Y$: $1\text{ ion } [Cr(H_2O)_5Cl]^{2+} + 2\text{ Cl}^- \implies 3\text{ ion}$.
- $Z$: $1\text{ ion } [Cr(H_2O)_4Cl_2]^+ + 1\text{ Cl}^- \implies 2\text{ ion}$ (dẫn điện yếu nhất).
Chú ý giữ chặt tổng trong ngoặc vuông luôn đúng bằng **$6$**, tuyệt đối không viết thừa phân tử nước thành $[Cr(H_2O)_6Cl]Cl_2$ làm số phối trí nhảy lên $7$!
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Ở Chương 8, chỉ cần lệch 1 electron hoặc nhầm 1 chi tiết thao tác burette là dễ mất trọn điểm cả cụm câu Đúng/Sai. Hãy rà soát nhanh 4 chốt sau trước khi chốt đáp án.

::trap-alert{title="Vướng 1: Bớt electron ở phân lớp $3d$ trước $4s$ khi viết cấu hình cation"}
Với $Fe$ ($[Ar]3d^64s^2$), không ít bạn viết $Fe^{2+}$ là $[Ar]3d^44s^2$! Quy tắc bất biến là: điền mức năng lượng vào $4s$ trước, nhưng khi mất electron tạo cation thì **luôn mất ở lớp ngoài $4s$ trước**. Vì thế $Fe^{2+}$ là **$[Ar]3d^6$**, $Fe^{3+}$ là **$[Ar]3d^5$**, và $Cu^{2+}$ là **$[Ar]3d^9$**.
::

::trap-alert{title="Vướng 2: Đọc sai mép burette, dùng nhầm $HCl$ và quên hệ số pha loãng khi chuẩn độ"}
- Dung dịch $KMnO_4$ có màu tím đậm nên đọc thể tích ở **mép trên** mặt thoáng (không đọc đáy mặt khum như dung dịch không màu).
- Tuyệt đối dùng **$H_2SO_4$ loãng dư**, không thay bằng $HCl$ (vì $Cl^-$ khử $MnO_4^-$) hay $HNO_3$ (tự oxi hóa $Fe^{2+}$ trước).
- Nếu bài toán hòa tan mẫu vào bình định mức $100\text{ mL}$ rồi hút $10\text{ mL}$ đi chuẩn độ, **đừng bao giờ quên nhân ngược lại hệ số pha loãng ($10$)** cho toàn bộ mẫu ban đầu!
::

::trap-alert{title="Vướng 3: Nhầm điện tích ion phức với số oxi hóa kim loại trung tâm và quên độ càng phối tử"}
- Trong $[Fe(CN)_6]^{3-}$, số `3-` ngoài ngoặc là điện tích của **cả ion phức**, còn số oxi hóa của $Fe$ là $+3$ (vì $+3 + 6(-1) = -3$).
- Khi gặp phối tử hai càng như `en` hay $C_2O_4^{2-}$, mỗi phân tử chiếm **2** vị trí phối trí, nên $[Fe(C_2O_4)_3]^{3-}$ chỉ có 3 phối tử nhưng có **số phối trí bằng 6** (bát diện).
::

::trap-alert{title="Vướng 4: Đánh đồng tất cả phức số phối trí 4 là tứ diện và quên kết tủa ban đầu khi nhỏ $NH_3$"}
- Nhóm phức của $Pt(II)$ và $Ni(II)$ như $[PtCl_2(NH_3)_2]$, $[PtCl_4]^{2-}$, $[Ni(CN)_4]^{2-}$ có dạng **vuông phẳng** (nên có đồng phân *cis*/*trans*), khác với $[CoCl_4]^{2-}$ hay $[Zn(OH)_4]^{2-}$ dạng **tứ diện** (không có *cis*/*trans*).
- Khi nhỏ từ từ $NH_3$ vào $CuSO_4$, phải có **kết tủa xanh lam nhạt $Cu(OH)_2$ xuất hiện trước**, rồi thêm dư $NH_3$ kết tủa mới tan thành dung dịch xanh lam thẫm $[Cu(NH_3)_4(H_2O)_2]^{2+}$.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng và hệ thống luyện tập Chương 8:

### Mẫu trình bày nội dung tối ưu cho chủ đề này (Content Patterns)

1. **Bảng cấu hình electron dãy $3d$ có tô nổi 2 ngoại lệ và quy tắc bóc vỏ $4s$ (3d-Block Configuration Matrix):** Liệt kê 9 nguyên tố $Sc \to Cu$, đánh dấu ngoại lệ $Cr, Cu$ và cột cấu hình ion $M^{2+}, M^{3+}$ cùng số electron độc thân.
2. **Bảng màu ion chuyển tiếp và cặp thế phối tử chuyển màu (Color Transformation Strip):** Gắn mẫu màu kèm công thức trước/sau phản ứng (ví dụ $[Cu(H_2O)_6]^{2+} \to [Cu(NH_3)_4(H_2O)_2]^{2+}$, $[Co(H_2O)_6]^{2+} \rightleftharpoons [CoCl_4]^{2-}$).
3. **Bộ 3 mô hình hình học phức chất (Geometry Triad) và hộp giải phẫu công thức phức (Complex Anatomy Callout):** Tứ diện ($109{,}5^\circ$, không có *cis*/*trans*), Vuông phẳng ($90^\circ$, có *cis*/*trans*) và Bát diện ($90^\circ$, 6 đỉnh).
4. **Thẻ quy trình chuẩn độ $KMnO_4$ kèm bảng 5 lỗi thao tác gây sai số tăng/giảm nồng độ $Fe^{2+}$.**

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (GFM Tables, 5 alert callout), `LogicTileSorterManipulative` (kéo thả phân loại Tứ diện / Vuông phẳng / Bát diện hoặc phân loại màu dung dịch cation), và `StemMarkdownRenderer` (viết ngoặc vuông phức chất, điện tích mũ, `\rightleftharpoons`).
- **Lưu ý kỹ thuật cần vá trong `packages/ui/src/stem/chem-2d-layout.ts`:** Tập hợp `TWO_LETTER_ELEMENTS` ở dòng 252 hiện thiếu `Sc, Ti, Co, Ni, Pt` (khiến parser tách nhầm `Co` thành `C` và `o`).
- **Cần nâng cấp `StemMarkdownRenderer` (Ưu tiên P0):** Hỗ trợ `\ce{...}` cho phức chất nhiều ngoặc vuông và chữ số La Mã số oxi hóa (`Fe(II)`, `Pt(II)`).

```markdown
$$\ce{[Cu(H2O)6]^{2+} (aq) + 4NH3 (aq) <=> [Cu(NH3)4(H2O)2]^{2+} (aq) + 4H2O (l)}$$
```

- **Khối mới đề xuất (`chem-complex-3d` fence, `titration-sim` fence, `::orbital-box`):**

````markdown
```chem-complex-3d
{
  "name": "Cisplatin vs Transplatin",
  "formula": "[PtCl2(NH3)2]",
  "geometry": "square_planar",
  "center": { "symbol": "Pt", "oxidationState": "+2" },
  "ligands": [
    { "pos": "top-left", "label": "Cl", "donorAtom": "Cl", "color": "#16A34A" },
    { "pos": "top-right", "label": "Cl", "donorAtom": "Cl", "color": "#16A34A" },
    { "pos": "bottom-left", "label": "NH3", "donorAtom": "N", "color": "#2563EB" },
    { "pos": "bottom-right", "label": "NH3", "donorAtom": "N", "color": "#2563EB" }
  ],
  "isomerToggle": ["cis", "trans"],
  "showDativeArrows": true,
  "charge": "0"
}
```
````

````markdown
```titration-sim
{
  "title": "Chuẩn độ dung dịch FeSO4 bằng KMnO4 trong H2SO4 loãng",
  "burette": { "reagent": "KMnO4", "molarity": 0.02, "colorHex": "#6B21A8", "readMeniscus": "top" },
  "flask": { "analyte": "FeSO4", "volumeMl": 10.0, "acidMedium": "H2SO4 loãng dư", "initialHex": "#F8FAFC" },
  "equivalenceVolumeMl": 18.0,
  "endpointColorHex": "#FBCFE8",
  "overtitratedColorHex": "#A855F7",
  "stoichiometryRatio": "5 Fe2+ : 1 MnO4-"
}
```
````

````markdown
```markdown
::orbital-box{species="Fe3+" config="[Ar] 3d5" unpaired="5"}
- subshell: "3d"
  boxes: ["up", "up", "up", "up", "up"]
- subshell: "4s"
  boxes: ["empty"]
::
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài chủ đạo của Chương 8 | Tỉ trọng ước tính | Đặc thù đề thi cần chú ý |
| --- | --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | Phần I: Cấu hình electron $3d$, màu ion, số phối trí, hình học phức. Phần II: Quy trình chuẩn độ $KMnO_4$ hoặc thế phối tử đổi màu phức $Cu^{2+}/Co^{2+}$. Phần III: Tính nồng độ/độ tinh khiết từ 3 lần chuẩn độ $KMnO_4$, số oxi hóa/số phối trí/công thức phức. | 12% đến 15% (chương điểm nhấn đổi mới GDPT 2018) | Trọng tâm rất lớn vào kỹ năng chuẩn độ $KMnO_4$ (gồm định mức pha loãng và phân tích sai số) và thế phối tử đổi màu. |
| ĐGNL ĐHQG Hà Nội (HSA) | Bài đọc ứng dụng phức chất trong y sinh (hemoglobin, ngộ độc khí $CO$, thuốc cisplatin, EDTA thải độc chì) kèm chuẩn độ mẫu nước/thuốc bổ sắt. | 2 đến 3 câu | Khai thác cơ chế ngộ độc $CO$ như phản ứng thế phối tử thực tế trong máu (liên môn Hóa-Sinh). |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Phổ hấp thụ ánh sáng và màu bổ sung, cân bằng nhiệt động hệ $[Co(H_2O)_6]^{2+} \rightleftharpoons [CoCl_4]^{2-}$ theo nhiệt độ và nồng độ $Cl^-$. | 1 cụm 3 câu | Cung cấp bánh xe màu bổ sung và phổ hấp thụ ngay trong đề để đánh giá suy luận khoa học. |
| ĐGTD ĐHBK Hà Nội (TSA) | Xác định cầu nội/cầu ngoại từ kết tủa $AgCl$ và độ dẫn điện mol, phân tích đồng phân *cis*/*trans* phức bát diện $[MA_4B_2]$, $[MA_3B_3]$. | 1 đến 2 câu Tư duy Khoa học | Rất hay hỏi phân loại đồng phân phức bát diện và tác động từng lỗi thao tác chuẩn độ đến sai số đo. |

- **Khung sinh đề biến thể (Similar Exercises Engine):** (1) Chuẩn độ $KMnO_4$ trên 4 bối cảnh ($FeSO_4$, muối Mohr $M = 392$, viên nén bổ sung sắt, mẫu $FeSO_4 \cdot 7H_2O$ bị oxi hóa); (2) Phân tích sai số 8 lỗi thao tác burette/bình tam giác; (3) Giải mã cầu nội họ phức $CrCl_3 \cdot 6H_2O$, $CoCl_3 \cdot xNH_3$, $PtCl_4 \cdot yNH_3$.

### Điểm mù kỹ thuật cần lưu ý

1. **Bỏ sót mảng "phân tích sai số thao tác chuẩn độ":** Ví dụ còn bọt khí ở đầu khóa burette làm thể tích đọc lớn hơn thực tế, khiến $C_M(Fe^{2+})$ tính được cao hơn thực tế. Cần đưa bảng 8 lỗi sai chuẩn độ làm trọng tâm chương.
2. **Thiếu liên kết kiến thức "phức chất nằm ẩn" từ Chương 2 và Chương 3:** Nối lại Tollens $[Ag(NH_3)_2]^+$, nước Schweizer $[Cu(NH_3)_4](OH)_2$, phức đồng-glucose, phức đồng-alkylamine và biuret.
3. **Chưa giải thích cơ chế ngộ độc khí $CO$ và phức chất thải độc kim loại nặng (liên môn Sinh-Y học).**
4. **Hạn chế trong `chem-2d-layout.ts`:** Thiếu `Sc, Ti, Co, Ni, Pt` trong `TWO_LETTER_ELEMENTS` và không hỗ trợ liên kết phối trí dative bond.
5. **Thiếu quy ước khả năng tiếp cận cho người khiếm khuyết phân biệt màu (Colorblind Accessibility):** Mọi khối `::chem-color-swatch` và `titration-sim` bắt buộc đi kèm nhãn chữ sắc độ chuẩn và trạng thái (kết tủa vs dung dịch trong suốt).
6. **Chưa có công cụ trực quan giải thích vì sao tứ diện $MA_2B_2$ không có đồng phân hình học còn vuông phẳng $MA_2B_2$ thì có:** Cần nút "Xoay trùng khít" trong `chem-complex-3d`.
