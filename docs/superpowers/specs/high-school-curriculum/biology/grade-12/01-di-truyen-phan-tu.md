---
topicId: bio-12-01
subject: biology
grade: 12
chapterNumber: 1
title: "Di truyền phân tử"
gdpt2018Textbooks:
  - "Kết nối tri thức với cuộc sống (KNTT)"
  - "Chân trời sáng tạo (CTST)"
  - "Cánh diều (CD)"
examWeight:
  thptQuocGia2025: "15% đến 20% (Phần I từ 2 đến 3 câu, Phần II thường có 1 câu 4 ý thực nghiệm về Operon Lac hoặc đột biến điểm, Phần III từ 1 đến 2 câu)"
  dgnl: "Cao (HSA, V-ACT và TSA thường khai thác đọc bảng mã di truyền, điện di PCR, phiên mã ngược và phân tích sai hỏng tái bản DNA)"
estimatedStudyHours: 14
prerequisites:
  - bio-10-01
  - bio-10-03
  - bio-10-04
unlocks:
  - bio-12-02
  - bio-12-03
  - bio-12-04
  - bio-12-05
---

# Chương 1: Di truyền phân tử

## 1. Bắt đầu nhẹ nhàng: Mật mã sự sống thực ra rất có trật tự

Nếu mở đầu sách Sinh học 12 em thấy hàng loạt thuật ngữ như tái bản DNA, đoạn Okazaki, phiên mã ngược, codon, Operon Lac hay đột biến dịch khung xuất hiện cùng lúc, cảm giác hơi ngợp là điều hoàn toàn tự nhiên. Tin vui là toàn bộ Chương 1 không đòi hỏi em phải học thuộc lòng rời rạc từng chi tiết. Mọi cơ chế trong tế bào đều vận hành theo một dây chuyền cực kỳ hợp lý, giống hệt cách một nhà bếp lớn bảo quản và sử dụng công thức nấu ăn.

Hãy thử hình dung dây chuyền đó qua ba hình ảnh quen thuộc:

- **DNA giống như cuốn sách công thức gốc cất trong thư viện (nhân tế bào).** Cuốn sách này quá quý nên không bao giờ được mang ra khỏi thư viện. Trước khi tế bào phân chia thành hai tế bào mới, nó phải photocopy toàn bộ cuốn sách gốc thành hai bản giống hệt nhau (gọi là **tái bản DNA**).
- **mRNA giống như tờ giấy nháp chép lại đúng một món ăn.** Khi cần nấu món protein nào, tế bào chép riêng công thức của gene đó ra một bản sao tạm thời (gọi là **phiên mã**) rồi mang ra nhà bếp (tế bào chất). Tại đây, đầu bếp (ribosome) đọc từng cụm 3 chữ cái (codon) trên tờ giấy nháp để gắp đúng từng nguyên liệu (amino acid) ghép thành chuỗi polypeptide (gọi là **dịch mã**).
- **Điều hòa biểu hiện gene giống như công tắc bật tắt bếp.** Vi khuẩn *E. coli* không ngu gì nấu sẵn enzyme tiêu hóa đường lactose khi xung quanh chẳng có giọt lactose nào. Chỉ khi thức ăn lactose xuất hiện, công tắc Operon Lac mới bật lên để tiết kiệm năng lượng.

Điều tuyệt vời nhất của chương này là chỉ cần nắm chắc đúng hai quy tắc nền: mọi enzyme tổng hợp nucleic acid luôn kéo dài mạch mới theo chiều $5' \to 3'$ (đọc mạch khuôn theo chiều $3' \to 5'$), và các nucleotide luôn bắt cặp bổ sung ($A$ với $T$ hoặc $U$ bằng $2$ liên kết hydrogen; $G$ với $C$ bằng $3$ liên kết hydrogen). Hiểu hai quy tắc này, em sẽ tự suy ra được mọi câu hỏi từ xét nghiệm RT-PCR chẩn đoán virus, bệnh hồng cầu hình liềm cho đến công nghệ tạo insulin tái tổ hợp.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách GDPT 2018 đều thống nhất dùng ký hiệu quốc tế (`DNA`, `RNA`, `A-T-G-C`, `lacI`), giảm tải bài tập cộng trừ cơ học cũ và tăng mạnh đọc hiểu thí nghiệm phân tử:

- **Kết nối tri thức (KNTT):** Dùng `lacI` (gene điều hòa nằm ngoài operon), `P`, `O`, `lacZ`, `lacY`, `lacA`. Tách rõ mục phiên mã ngược (gắn với retrovirus và telomerase) và bài Hệ gene, đột biến gene, công nghệ DNA tái tổ hợp (dự án Hệ gene người HGP, chỉnh sửa gene).
- **Chân trời sáng tạo (CTST):** Bổ sung thí nghiệm đột biến Operon Lac của Jacob và Monod để học sinh tự suy luận chức năng từng vùng; lồng ghép hệ gene vào bài tái bản DNA kèm quy trình tách plasmid, biến nạp và thí nghiệm Meselson-Stahl.
- **Cánh diều (CD):** Nhấn mạnh chiều tổng hợp cDNA $5' \to 3'$ từ khuôn RNA $3' \to 5'$, tách rõ ý nghĩa điều hòa biểu hiện gene ở nhân sơ và nhân thực, gắn công nghệ DNA tái tổ hợp với cây trồng, vật nuôi biến đổi gene (lúa gạo vàng, bông Bt) và giữ các công thức tỷ lệ $N, H$ cơ bản để hỗ trợ đọc cấu trúc DNA.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi thẻ dạng bài bên dưới, em hãy đọc kỹ phần **Hiểu gốc vấn đề** trước để nắm mạch suy luận tự nhiên, rồi đi từ Ví dụ 1 (khởi động nhẹ nhàng) tới Ví dụ 3 (mức độ đề thi thật). Làm chậm và chắc ở bước đầu sẽ giúp em xử lý rất gọn các câu Đúng/Sai thực nghiệm trong đề THPT từ 2025 và ĐGNL.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Cấu trúc DNA và thí nghiệm tái bản bán bảo toàn" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Phân tử DNA mạch kép gồm hai mạch polynucleotide chạy ngược chiều nhau (một mạch $5' \to 3'$, mạch kia $3' \to 5'$) và dính với nhau qua các bậc thang base nitơ theo cặp $A=T$ ($2$ liên kết hydrogen) và $G \equiv C$ ($3$ liên kết hydrogen). Vì mỗi nucleotide dài $3{,}4\text{ \AA}$ (tức $0{,}34\text{ nm}$), nên chiều dài $L$ của đoạn DNA mạch kép chính là độ dài của một mạch: $L = \frac{N}{2} \cdot 3{,}4\text{ \AA}$. Từ quy tắc $A = T$ và $G = C$, tổng số nucleotide luôn là $N = 2A + 2G$ và tổng liên kết hydrogen là $H = 2A + 3G$. Cặp $G-C$ bền nhiệt hơn cặp $A-T$ vì có nhiều hơn $1$ liên kết hydrogen.

Khi tế bào tái bản DNA theo nguyên tắc **bán bảo toàn**, hai mạch cũ tách ra làm khuôn để mỗi mạch đắp thêm một mạch mới. Hình dung $a$ phân tử DNA mẹ toàn mạch nặng $^{15}\text{N}$ giống như $a$ cặp găng tay màu đỏ ($2a$ chiếc găng đỏ). Cho tái bản $k$ lần trong môi trường chỉ có $^{14}\text{N}$ (găng trắng), tổng số cặp găng tạo thành là $a \cdot 2^k$. Nhưng số chiếc găng đỏ ban đầu không hề biến mất hay sinh thêm, chúng vẫn là $2a$ chiếc và mỗi chiếc bắt cặp với một chiếc găng trắng. Vì vậy luôn có đúng $2a$ phân tử DNA lai ($^{15}\text{N}/^{14}\text{N}$), phần còn lại $a(2^k - 2)$ là phân tử nhẹ hoàn toàn ($^{14}\text{N}/^{14}\text{N}$).

Tại mỗi đơn vị tái bản có $2$ chạc chữ Y mở về hai phía ngược nhau. Vì DNA polymerase chỉ kéo dài mạch mới theo chiều $5' \to 3'$, nên trên mỗi chạc chữ Y có $1$ mạch mới tổng hợp liên tục hướng vào chạc (chỉ cần $1$ đoạn mồi RNA) và $1$ mạch tổng hợp gián đoạn từng đoạn Okazaki hướng ra khỏi chạc (mỗi đoạn Okazaki cần $1$ đoạn mồi RNA riêng).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một đoạn phân tử DNA mạch kép có chiều dài $510\text{ nm}$ và chứa $900$ nucleotide loại Adenine ($A$). Hãy tính tổng số nucleotide ($N$), số lượng từng loại nucleotide còn lại và tổng số liên kết hydrogen ($H$) của đoạn DNA này.

**Cùng nghĩ trước khi làm.** Đổi $510\text{ nm}$ ra đơn vị Angstrom ($\text{\AA}$, nhớ $1\text{ nm} = 10\text{ \AA}$), tìm số nucleotide trên một mạch trước rồi nhân đôi.

:::step-walkthrough
::step{number="1" title="Tính tổng số nucleotide N từ chiều dài"}
Đổi $L = 510\text{ nm} = 5100\text{ \AA}$. Số cặp nucleotide của đoạn DNA là $\frac{5100}{3{,}4} = 1500$ cặp.
Suy ra tổng số nucleotide trên cả hai mạch là $N = 1500 \times 2 = 3000$ nucleotide.
::
::step{number="2" title="Tìm số lượng từng loại nucleotide và số liên kết hydrogen"}
Theo nguyên tắc bổ sung, $T = A = 900$.
Vì $A + G = \frac{N}{2} = 1500$, ta có $G = C = 1500 - 900 = 600$.
Tổng số liên kết hydrogen là $H = 2A + 3G = 2(900) + 3(600) = 3600$ liên kết.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong thí nghiệm tương tự Meselson và Stahl, người ta lấy $2$ phân tử DNA vùng nhân của vi khuẩn *E. coli* chứa hoàn toàn đồng vị nặng $^{15}\text{N}$ chuyển sang nuôi cấy trong môi trường chỉ chứa đồng vị nhẹ $^{14}\text{N}$. Sau $4$ thế hệ tái bản liên tiếp, hãy xác định: (a) số phân tử DNA lai ($^{15}\text{N}/^{14}\text{N}$), (b) tỷ lệ phần trăm phân tử DNA nhẹ hoàn toàn ($^{14}\text{N}/^{14}\text{N}$), và (c) tỷ lệ phần trăm mạch đơn chứa $^{15}\text{N}$.

:::step-walkthrough
::step{number="1" title="Tính tổng số phân tử DNA và tổng số mạch đơn"}
Từ $a = 2$ phân tử ban đầu tái bản $k = 4$ lần, tổng số phân tử DNA con thu được là $2 \times 2^4 = 32$ phân tử.
Mỗi phân tử có $2$ mạch, nên tổng số mạch đơn là $32 \times 2 = 64$ mạch.
::
::step{number="2" title="Theo dõi số mạch $^{15}\text{N}$ ban đầu được bảo toàn"}
Hai phân tử DNA ban đầu có tổng cộng $2 \times 2 = 4$ mạch $^{15}\text{N}$. Qua các thế hệ trong môi trường $^{14}\text{N}$, cả $4$ mạch này tách rời nhau nằm trong $4$ phân tử DNA lai ($^{15}\text{N}/^{14}\text{N}$).
Số phân tử nhẹ hoàn toàn là $32 - 4 = 28$ phân tử, chiếm tỷ lệ $\frac{28}{32} = 87{,}5\%$.
::
::step{number="3" title="Phân biệt tỷ lệ phân tử với tỷ lệ mạch đơn"}
Số mạch đơn chứa $^{15}\text{N}$ vẫn là $4$ mạch trên tổng số $64$ mạch đơn, nên tỷ lệ mạch đơn $^{15}\text{N}$ là $\frac{4}{64} = 6{,}25\%$ (nhỏ hơn một nửa so với tỷ lệ phân tử lai $\frac{4}{32} = 12{,}5\%$).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề đổi thành 'giữ nguyên trong $^{14}\text{N}$ 3 thế hệ rồi chuyển về $^{15}\text{N}$ 1 thế hệ' thì tư duy thế nào?"}
Cứ đếm tổng số mạch $^{15}\text{N}$ ban đầu ($4$ mạch). Sau $3$ thế hệ trong $^{14}\text{N}$ có $32$ phân tử ($4$ lai và $28$ toàn $^{14}\text{N}$), tức có $4$ mạch $^{15}\text{N}$ và $60$ mạch $^{14}\text{N}$. Sang thế hệ thứ $4$ trong $^{15}\text{N}$, cả $64$ mạch đó làm khuôn đắp thêm $64$ mạch mới toàn $^{15}\text{N}$: $4$ mạch $^{15}\text{N}$ cũ bắt cặp với $^{15}\text{N}$ mới thành $4$ phân tử nặng hoàn toàn, còn $60$ mạch $^{14}\text{N}$ bắt cặp với $^{15}\text{N}$ mới thành $60$ phân tử lai. Không cần công thức phức tạp vẫn ra đáp án chính xác tuyệt đối!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một phân tử DNA nhân thực có $2$ đơn vị tái bản giống hệt nhau. Trong mỗi đơn vị tái bản, người ta đếm được tổng cộng $18$ đoạn Okazaki được tổng hợp trên cả hai chạc chữ Y trong một lần nhân đôi. Nếu phân tử DNA này thực hiện tái bản liên tiếp $3$ lần, tổng số đoạn mồi RNA đã được tổng hợp qua toàn bộ quá trình là bao nhiêu?

:::method-compare
::method-tab{title="Góc nhìn 1: Đếm trực tiếp số đoạn mồi ở từng đơn vị tái bản"}
Xét $1$ đơn vị tái bản gồm $2$ chạc chữ Y:
- Có $2$ mạch tổng hợp liên tục (mạch dẫn đầu), mỗi mạch cần đúng $1$ đoạn mồi RNA $\implies 2$ đoạn mồi.
- Có $18$ đoạn Okazaki ở hai mạch theo sau, mỗi đoạn Okazaki cần $1$ đoạn mồi riêng $\implies 18$ đoạn mồi.
Vậy $1$ đơn vị tái bản cần $2 + 18 = 20$ đoạn mồi trong $1$ lần nhân đôi.
Vì phân tử DNA có $2$ đơn vị tái bản, một phân tử tái bản $1$ lần cần $2 \times 20 = 40$ đoạn mồi.
Qua $3$ lần tái bản liên tiếp:
- Lần 1 ($1$ phân tử tái bản): $1 \times 40 = 40$ mồi.
- Lần 2 ($2$ phân tử tái bản): $2 \times 40 = 80$ mồi.
- Lần 3 ($4$ phân tử tái bản): $4 \times 40 = 160$ mồi.
Tổng cộng: $40 + 80 + 160 = 280$ đoạn mồi.
::
::method-tab{title="Góc nhìn 2: Dùng số phân tử DNA mới tạo thành"}
Mỗi lần một phân tử DNA nhân đôi, thực chất tạo ra **thêm $1$ phân tử DNA mới** về mặt số lượng vật chất được tổng hợp.
Từ $1$ phân tử DNA ban đầu qua $3$ lần tái bản thu được $2^3 = 8$ phân tử DNA con, tức tổng số lượt nhân đôi đơn lẻ của từng phân tử DNA là $2^3 - 1 = 7$ lượt.
Vì mỗi lượt nhân đôi của $1$ phân tử DNA cần $2 \times (18 + 2) = 40$ đoạn mồi, tổng số đoạn mồi tạo ra trong cả $3$ thế hệ là:
$$7 \times 40 = 280\text{ đoạn mồi.}$$
Cách nhìn này giúp em kiểm tra đáp án chỉ trong $5$ giây!
::
:::

::::

::::problem-type-tab{title="Dạng 2: Phiên mã, phiên mã ngược và dịch mã" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng cố học thuộc mẹo biến đổi chữ cái rời rạc giữa hai mạch DNA, mRNA và tRNA. Hãy bám đúng hai sự thật sinh học:
1. **Mạch khuôn DNA được đọc theo chiều $3' \to 5'$** để tổng hợp mRNA theo chiều $5' \to 3'$. Do đó, mạch còn lại của DNA (gọi là **mạch mã hóa**, có chiều $5' \to 3'$) bắt cặp bổ sung với mạch khuôn y như mRNA, chỉ khác mỗi chỗ mRNA dùng $U$ thay cho $T$. Vì vậy, nếu em nhìn thấy trình tự mạch $5' \to 3'$ của DNA, chỉ cần thay `T` thành `U` là ra ngay trình tự mRNA $5' \to 3'$!
2. **Ribosome đọc mRNA theo chiều $5' \to 3'$**, chỉ bắt đầu dịch từ codon mở đầu `5'-AUG-3'` (mã hóa Methionine ở nhân thực hoặc fMet ở nhân sơ) và dừng ngay khi chạm bất kỳ codon kết thúc nào trong ba mã `5'-UAA-3'`, `5'-UAG-3'`, `5'-UGA-3'` (các mã kết thúc không gắn với tRNA nào nên không có amino acid tương ứng). Còn anticodon trên tRNA đặt ngược chiều $3' \to 5'$ để khớp bổ sung với codon $5' \to 3'$ trên mRNA.

Ở sinh vật nhân thực, gene có các đoạn không mã hóa (**intron**) xen giữa các đoạn mã hóa (**exon**), nên tiền mRNA phải cắt bỏ intron và ghép nối exon tạo mRNA trưởng thành trước khi dịch mã. Khi cần đưa gene người vào vi khuẩn *E. coli* để sản xuất protein, vi khuẩn không biết cắt intron nên các nhà khoa học phải dùng enzyme **phiên mã ngược** chép từ mRNA trưởng thành thành **cDNA** (mạch kép không chứa intron).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một đoạn mạch khuôn của gene ở sinh vật nhân sơ có trình tự: `3'-TAC GGA TTC ACT-5'`. Hãy viết trình tự đoạn mRNA tương ứng, các bộ ba đối mã (anticodon) của tRNA tham gia dịch mã và cho biết số amino acid trong chuỗi polypeptide mới tổng hợp cũng như trong phân tử protein hoàn chỉnh.

:::step-walkthrough
::step{number="1" title="Viết trình tự mRNA theo chiều 5' đến 3'"}
Đọc mạch khuôn theo chiều $3' \to 5'$ và bắt cặp bổ sung ($A \to U, T \to A, G \to C, C \to G$):
- Khuôn: `3'-TAC GGA TTC ACT-5'`
- mRNA: `5'-AUG CCU AAG UGA-3'`
::
::step{number="2" title="Xác định anticodon của tRNA và số amino acid"}
Codon `5'-AUG-3'` là bộ ba mở đầu, `CCU` và `AAG` là hai bộ ba mã hóa tiếp theo, còn `5'-UGA-3'` là bộ ba kết thúc nên dừng dịch mã.
Ba phân tử tRNA tham gia mang các anticodon tương ứng (viết theo chiều $3' \to 5'$ để đối song với codon $5' \to 3'$): `3'-UAC-5'`, `3'-GGA-5'`, `3'-UUC-5'`.
Chuỗi polypeptide mới tổng hợp có $3$ amino acid (gồm cả Met mở đầu). Sau khi cắt bỏ amino acid mở đầu, phân tử protein hoàn chỉnh còn $2$ amino acid.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một gene không phân mảnh có chiều dài vùng mã hóa là $408\text{ nm}$. Gene này phiên mã liên tiếp $4$ lần, sau đó trên mỗi phân tử mRNA được tạo ra có $5$ ribosome cùng trượt qua một lần để tổng hợp protein. Tính tổng số amino acid môi trường nội bào phải cung cấp cho quá trình dịch mã nói trên.

:::step-walkthrough
::step{number="1" title="Tìm số codon trên mỗi phân tử mRNA"}
Chiều dài $L = 408\text{ nm} = 4080\text{ \AA}$.
Tổng số nucleotide của vùng mã hóa DNA là $N = \frac{2 \times 4080}{3{,}4} = 2400$.
Phân tử mRNA chỉ có $1$ mạch nên có số ribonucleotide là $rN = \frac{N}{2} = 1200$, tương ứng $\frac{1200}{3} = 400$ bộ ba (codon).
::
::step{number="2" title="Tính số amino acid cho 1 chuỗi polypeptide rồi nhân tổng số lượt dịch mã"}
Codon kết thúc không mã hóa amino acid, nên để tổng hợp $1$ chuỗi polypeptide mới, môi trường cung cấp $400 - 1 = 399$ amino acid (tính cả amino acid mở đầu vì mở đầu vẫn phải lấy từ môi trường trước khi có thể bị cắt sau này).
Tổng số chuỗi polypeptide được tạo ra từ $4$ mRNA, mỗi mRNA có $5$ ribosome trượt qua là $4 \times 5 = 20$ chuỗi.
Tổng số amino acid môi trường cần cung cấp là $20 \times 399 = 7980$ amino acid.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi đề hỏi số phân tử nước giải phóng thì lấy 399 hay 398?"}
Để nối $399$ amino acid thành một chuỗi polypeptide thẳng, có $399 - 1 = 398$ liên kết peptide được hình thành, nên giải phóng $398$ phân tử $\text{H}_2\text{O}$ cho mỗi chuỗi (tổng $20 \times 398 = 7960$ phân tử $\text{H}_2\text{O}$).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một gene phân mảnh ở sinh vật nhân thực có vùng mã hóa dài $510\text{ nm}$ (tính cả các đoạn exon và intron). Khi tách chiết mRNA trưởng thành của gene này rồi dùng enzyme phiên mã ngược để tổng hợp cDNA mạch kép, người ta đo được cDNA chỉ dài $306\text{ nm}$. Biết trong mRNA trưởng thành có $1$ bộ ba mở đầu và $1$ bộ ba kết thúc.
1. Tính tổng chiều dài các đoạn intron đã bị cắt bỏ và số amino acid trong phân tử protein hoàn chỉnh (sau khi cắt Met mở đầu).
2. Vì sao khi chuyển gene người vào vi khuẩn *E. coli* để sản xuất protein trị liệu, kỹ thuật viên phải dùng cDNA chứ không chèn trực tiếp gene gốc tách từ nhân tế bào người?

:::method-compare
::method-tab{title="Góc nhìn 1: Tính qua chiều dài và số nucleotide từng giai đoạn"}
- Vùng mã hóa gene gốc dài $510\text{ nm} = 5100\text{ \AA}$, tổng nucleotide $N_{\text{gốc}} = \frac{2 \times 5100}{3{,}4} = 3000$.
- cDNA được chép từ mRNA trưởng thành (chỉ còn các exon nối lại) dài $306\text{ nm} = 3060\text{ \AA}$, tổng nucleotide $N_{\text{cDNA}} = \frac{2 \times 3060}{3{,}4} = 1800$.
- Tổng chiều dài các intron bị cắt bỏ trên gene gốc là $510 - 306 = 204\text{ nm}$ (tương ứng $1200$ nucleotide, chiếm $40\%$ vùng mã hóa).
- Số ribonucleotide trên mRNA trưởng thành là $rN = \frac{1800}{2} = 900$, gồm $\frac{900}{3} = 300$ codon.
- Chuỗi polypeptide mới có $300 - 1 = 299$ amino acid; phân tử protein hoàn chỉnh cắt Met mở đầu còn $299 - 1 = 298$ amino acid.
- Về kỹ thuật chuyển gene: tế bào vi khuẩn *E. coli* (nhân sơ) không có hệ thống cắt bỏ intron (spliceosome). Nếu chèn gene gốc chứa intron vào *E. coli*, vi khuẩn sẽ dịch luôn cả đoạn intron tạo ra chuỗi polypeptide sai lệch hoàn toàn và mất chức năng. Dùng cDNA (đã bỏ sạch intron) giúp *E. coli* dịch mã tạo ra đúng protein người.
::
::method-tab{title="Góc nhìn 2: Tỷ lệ trực tiếp trên chiều dài 10,2 Å mỗi codon"}
Vì $1$ codon có $3$ cặp nucleotide và mỗi cặp dài $0{,}34\text{ nm}$, mỗi codon trên phân tử DNA mạch kép chiếm đúng $3 \times 0{,}34 = 1{,}02\text{ nm}$.
- Chia trực tiếp chiều dài cDNA cho độ dài $1$ codon: số codon trên mRNA trưởng thành là $\frac{306}{1{,}02} = 300$ codon.
- Trừ ngay $1$ codon mở đầu (sẽ bị cắt khỏi protein hoàn chỉnh) và $1$ codon kết thúc (không mã hóa amino acid): số amino acid của protein hoàn chỉnh là $300 - 2 = 298$.
- Tỷ lệ intron trong vùng mã hóa là $\frac{510 - 306}{510} = \frac{204}{510} = 40\%$.
Cách tính theo đơn vị $1{,}02\text{ nm/codon}$ giúp kiểm tra lại bài toán cDNA chỉ trong vài giây mà không cần qua bước đổi $N$ và $rN$.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Điều hòa biểu hiện gene ở Operon Lac" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Operon Lac ở *E. coli* gồm $3$ vùng nằm liền kề trên cùng một phân tử DNA: vùng khởi động `P` (nơi RNA polymerase bám vào để khởi đầu phiên mã), vùng vận hành `O` (cửa gác, nơi protein ức chế có thể bám vào để chặn đường), và cụm ba gene cấu trúc `lacZ, lacY, lacA` mã hóa các enzyme chuyển hóa đường lactose. Riêng gene điều hòa `lacI` nằm **ở bên ngoài operon** và luôn phiên mã, dịch mã tạo ra protein ức chế bất kể môi trường có lactose hay không.

Để không bao giờ nhầm khi gặp bài tập đột biến Operon Lac, em chỉ cần kiểm tra đúng hai câu hỏi vật lí:
- **Câu hỏi 1 (Cổng O có đang bị khóa không?):** Protein ức chế giống chiếc ổ khóa. Khi không có lactose, ổ khóa còn hoạt tính nên tự động gài vào chốt `O`, chặn đứng không cho RNA polymerase đi qua. Khi có lactose, dẫn xuất allolactose chui vào ổ khóa làm đổi hình dạng khiến nó không bám được vào `O`, cổng mở ra.
- **Câu hỏi 2 (Tác động tại chỗ `cis` hay khuếch tán `trans`?):** Trong tế bào lưỡng bội một phần (có NST chính kèm thêm plasmid $F'$), protein từ `lacI` trôi tự do trong tế bào chất nên tác động được sang **cả hai** phân tử DNA (`trans`). Ngược lại, vùng `P` và vùng `O` là vị trí vật lí gắn cứng trên từng sợi DNA, nên `P` hay `O` trên sợi nào chỉ điều khiển các gene cấu trúc nằm trên **chính sợi DNA đó** (`cis`).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Xét một tế bào vi khuẩn *E. coli* bình thường có Operon Lac nguyên vẹn (`lacI+ P+ O+ lacZ+ lacY+ lacA+`). Cho biết trạng thái hoạt động của gene `lacI`, protein ức chế và nhóm gene cấu trúc `lacZ, lacY, lacA` trong hai trường hợp: (a) môi trường không có lactose, và (b) môi trường có lactose.

:::step-walkthrough
::step{number="1" title="Kiểm tra gene điều hòa lacI trước tiên"}
Ở cả môi trường không có lactose lẫn có lactose, gene `lacI` vẫn phiên mã và dịch mã bình thường để tạo ra protein ức chế.
::
::step{number="2" title="Xét hai trạng thái của cổng O và nhóm gene cấu trúc"}
- **Khi không có lactose:** Protein ức chế giữ nguyên cấu hình không gian hoạt động, bám vào vùng vận hành `O`, ngăn cản RNA polymerase tiến hành phiên mã. Các gene `lacZ, lacY, lacA` ở trạng thái tắt (không phiên mã, hoặc chỉ ở mức cực thấp).
- **Khi có lactose:** Một lượng nhỏ lactose chuyển thành allolactose gắn vào protein ức chế làm thay đổi cấu hình không gian của nó. Protein ức chế mất khả năng bám vào `O` và rơi ra, giúp RNA polymerase bám vào `P` để phiên mã đồng loạt `lacZ, lacY, lacA` tạo thành một phân tử mRNA chung.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Bốn chủng vi khuẩn *E. coli* đơn bội (Chủng 1, 2, 3, 4) đều chỉ mang một đột biến duy nhất tại Operon Lac hoặc gene `lacI`: (1) `lacI-` (protein ức chế mất khả năng bám O), (2) `lacIs` (protein ức chế mất vị trí gắn allolactose), (3) `P-` (RNA polymerase không bám được vào promoter), (4) `Oc` (vùng vận hành O mất khả năng gắn protein ức chế). Hãy điền trạng thái biểu hiện enzyme $\beta$-galactosidase (`+` là có tổng hợp, `-` là không tổng hợp) cho từng chủng trong điều kiện Không có lactose và Có lactose.

:::step-walkthrough
::step{number="1" title="Phân tích hai chủng luôn tắt (-)"}
- Chủng `P-`: Dù cổng `O` mở hay đóng thì RNA polymerase cũng không bám được vào promoter `P` để bắt đầu phiên mã $\implies$ Không có lactose: `-`, Có lactose: `-`.
- Chủng `lacIs`: Protein ức chế không nhận ra allolactose nên dù có lactose nó vẫn bám lì ở vùng `O` khóa đường $\implies$ Không có lactose: `-`, Có lactose: `-`.
::
::step{number="2" title="Phân tích hai chủng luôn bật (+)"}
- Chủng `lacI-`: Protein ức chế bị hỏng nên chẳng thể nào khóa vùng `O` ngay cả khi thiếu lactose $\implies$ Không có lactose: `+`, Có lactose: `+`.
- Chủng `Oc`: Vùng `O` bị biến đổi nên protein ức chế bình thường không bám được vào chốt $\implies$ Không có lactose: `+`, Có lactose: `+`.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Làm thế nào thí nghiệm phân biệt được chủng `lacI-` và chủng `Oc` nếu cả hai đều biểu hiện `(+ / +)`?"}
Ở tế bào đơn bội, hai chủng này cho bảng biểu hiện giống hệt nhau! Nhưng khi ghép thêm plasmid mang `lacI+` bình thường (tạo tế bào lưỡng bội một phần): ở chủng `lacI-`, protein lành từ plasmid khuếch tán sang khóa lại được vùng `O` bình thường khi thiếu lactose (khôi phục tắt/bật chuẩn); còn ở chủng `Oc`, vùng `O` trên NST bị hỏng vĩnh viễn nên protein lành cũng chịu thua, operon vẫn bật liên tục.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Xét một chủng vi khuẩn *E. coli* lưỡng bội một phần có kiểu gene là: $I^+\ P^+\ O^c\ lacZ^-\ lacY^+\ /\ F'\ I^-\ P^+\ O^+\ lacZ^+\ lacY^-$. Hãy xác định xem tế bào này có tạo ra được hai loại enzyme có hoạt tính là $\beta$-galactosidase (sản phẩm của `lacZ+`) và permease (sản phẩm của `lacY+`) hay không trong hai môi trường: (1) Không có lactose, và (2) Có lactose.

:::method-compare
::method-tab{title="Góc nhìn 1: Theo dõi đường đi phân tử trên từng sợi DNA"}
Trước hết xác định lượng protein ức chế trong tế bào:
- Bản sao `I+` trên NST tạo ra protein ức chế bình thường; bản sao `I-` trên plasmid $F'$ tạo protein hỏng. Do protein khuếch tán tự do (`trans`), toàn tế bào đều chịu tác động của protein ức chế bình thường từ `I+`.

Bây giờ xét riêng từng phân tử DNA:
- **Trên NST chính ($I^+\ P^+\ O^c\ lacZ^-\ lacY^+$):** Vùng $O^c$ bị đột biến nên không thể bị khóa bởi protein ức chế. Vì $P^+$ nguyên vẹn, cụm gene này phiên mã liên tục dù có hay không có lactose, tạo ra enzyme permease hoạt tính (`lacY+`) và không tạo được $\beta$-galactosidase (`lacZ-` hỏng).
- **Trên plasmid $F'$ ($I^-\ P^+\ O^+\ lacZ^+\ lacY^-$):** Vùng $O^+$ bình thường nên bị protein ức chế từ `I+` kiểm soát. Khi không có lactose, $F'$ bị tắt hoàn toàn. Khi có lactose, allolactose gỡ protein ức chế khỏi $O^+$, giúp $F'$ bật và tạo ra $\beta$-galactosidase hoạt tính (`lacZ+`).

Kết luận chung của cả tế bào:
- **Không có lactose:** Không có $\beta$-galactosidase (`-`), có permease (`+`).
- **Có lactose:** Có $\beta$-galactosidase (`+`), có permease (`+`).
::
::method-tab{title="Góc nhìn 2: Bảng logic cis/trans kiểm tra nhanh"}
Ta mã hóa điều kiện bật của một phân tử DNA bất kỳ bằng quy tắc: $\text{Bật} \iff (P = P^+) \text{ VÀ } (O = O^c \text{ HOẶC Có lactose})$.
Áp dụng công thức cho hai bản sao độc lập:
- **Sợi 1 (NST):** $P = P^+$, $O = O^c \implies$ Luôn Bật ở cả hai môi trường. Sợi 1 đóng góp `lacY+` (permease) ở mọi lúc.
- **Sợi 2 ($F'$):** $P = P^+$, $O = O^+ \implies$ Tắt khi không có lactose, Bật khi có lactose. Sợi 2 chỉ đóng góp `lacZ+` ($\beta$-galactosidase) khi có lactose.

Cộng gộp sản phẩm của Sợi 1 và Sợi 2 cho kết quả tức thì:
- Thiếu lactose: chỉ có permease (`- / +`).
- Có lactose: có đủ cả hai enzyme (`+ / +`).
::
:::

::::

::::problem-type-tab{title="Dạng 4: Đột biến gene, 5-BU và biến đổi chuỗi polypeptide" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đột biến điểm chỉ động vào đúng $1$ cặp nucleotide, nhưng hậu quả lên chuỗi protein lại khác nhau một trời một vực tùy vào việc nó là **thay thế** hay **mất/thêm**:
- **Thay thế $1$ cặp nucleotide:** Tổng chiều dài và tổng số nucleotide của gene giữ nguyên. Số liên kết hydrogen chỉ có thể đổi nhẹ: nếu đổi qua lại cùng kiểu ($A-T \leftrightarrow T-A$ hoặc $G-C \leftrightarrow C-G$) thì $\Delta H = 0$; nếu thay $A-T \to G-C$ thì tăng $1$ liên kết ($\Delta H = +1$); nếu thay $G-C \to A-T$ thì giảm $1$ liên kết ($\Delta H = -1$). Về mặt dịch mã, nhiều khi chỉ đổi $1$ codon (nếu codon mới vẫn chỉ cùng một amino acid là **đột biến đồng nghĩa**, đổi thành amino acid khác là **sai nghĩa**, còn biến thành mã kết thúc là **vô nghĩa** làm cụt chuỗi protein).
- **Mất hoặc thêm $1$ cặp nucleotide:** Chiều dài gene đổi $\pm 3{,}4\text{ \AA}$, $\Delta H$ đổi $\pm 2$ (nếu là cặp $A-T$) hoặc $\pm 3$ (nếu là cặp $G-C$). Nguy hiểm nhất là kể từ điểm mất/thêm trở về sau, toàn bộ nhóm 3 chữ cái (khung đọc) bị lệch hàng loạt (**đột biến dịch khung**).

Về cơ chế phát sinh, tác nhân hóa học 5-bromouracil (5-BU) là chất đồng đẳng với Thymine nhưng ở trạng thái hiếm lại bắt cặp nhầm với Guanine. Khi 5-BU gắn đối diện với $A$ ở lần tái bản thứ nhất ($A-T \to A-\text{5BU}$), nó phải trải qua lần tái bản thứ hai để kéo $G$ vào ($A-\text{5BU} \to G-\text{5BU}$), rồi lần tái bản thứ ba mới tạo được cặp đột biến hoàn chỉnh $G-C$. Ngược lại, một base dạng hiếm sẵn có trên mạch khuôn như $G^*$ bắt cặp nhầm với $T$ ngay từ lần tái bản 1 ($G^*-C \to G^*-T$), nên chỉ cần $2$ lần tái bản là tạo cặp đột biến $A-T$.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một gene bình thường có $A = 600$ và $G = 900$. Sau một đột biến điểm, allele mới có tổng số nucleotide không đổi nhưng số liên kết hydrogen giảm đi $1$ so với allele ban đầu. Hãy xác định dạng đột biến điểm đã xảy ra và số lượng từng loại nucleotide của allele đột biến.

:::step-walkthrough
::step{number="1" title="Đối chiếu chiều dài và độ biến thiên liên kết hydrogen"}
Tổng số nucleotide không đổi nên đây chắc chắn là đột biến **thay thế $1$ cặp nucleotide** (không phải mất hay thêm).
Số liên kết hydrogen giảm $1$ ($\Delta H = -1$) chứng tỏ $1$ cặp có $3$ liên kết hydrogen ($G-C$) đã bị thay thế bằng $1$ cặp có $2$ liên kết hydrogen ($A-T$).
::
::step{number="2" title="Tính số nucleotide từng loại của allele đột biến"}
Vì mất đi $1$ cặp $G-C$ và thêm $1$ cặp $A-T$:
- $A = T = 600 + 1 = 601$ nucleotide.
- $G = C = 900 - 1 = 899$ nucleotide.
Kiểm tra lại: $H_{\text{mới}} = 2(601) + 3(899) = 1202 + 2697 = 3899$, đúng bằng $H_{\text{cũ}} - 1 = 3900 - 1$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một phân tử DNA có một cặp $G^*-C$ (trong đó $G^*$ là Guanine dạng hiếm bắt cặp bổ sung với $T$ trong tái bản, còn $G$ thường bắt cặp với $C$; giả sử $G^*$ tiếp tục giữ dạng hiếm trên sợi khuôn ban đầu trong các lần tái bản). Nếu phân tử DNA này thực hiện tái bản liên tiếp $4$ lần, hãy xác định số phân tử DNA con bị đột biến hoàn toàn ($A-T$) và giải thích vì sao đột biến do 5-BU biến $A-T \to G-C$ lại cần tối thiểu $3$ lần tái bản.

:::step-walkthrough
::step{number="1" title="Theo dõi từng thế hệ tái bản của cặp G*-C"}
- Ban đầu (trước tái bản): $1$ phân tử mang cặp tiền đột biến $G^*-C$.
- Lần 1: Mạch $G^*$ ghép với $T$ tạo $1\ G^*-T$; mạch $C$ ghép với $G$ tạo $1\ G-C$ bình thường.
- Lần 2: $G^*-T$ tách ra cho $1\ G^*-T$ và $1\ A-T$ (đột biến hoàn toàn đầu tiên!). Lúc này có $1$ phân tử đột biến hoàn toàn $A-T$.
- Lần 3: Phân tử $A-T$ nhân đôi thành $2\ A-T$, và phân tử $G^*-T$ tạo thêm $1\ A-T$ mới $\implies 3$ phân tử đột biến hoàn toàn.
- Lần 4: $3\ A-T$ cho $6\ A-T$, cộng $1\ A-T$ mới từ $G^*-T$ $\implies 2^{4-1} - 1 = 7$ phân tử DNA đột biến hoàn toàn $A-T$ (cùng $1$ phân tử $G^*-T$ và $8$ phân tử $G-C$ bình thường).
::
::step{number="2" title="So sánh với lộ trình 3 lần của 5-BU"}
Với tác nhân hóa học 5-BU tác động lên một cặp $A-T$ bình thường ở lần tái bản 1, 5-BU chưa có sẵn trên mạch gốc trước đó mà phải tốn lần 1 để gắn vào tạo $A-\text{5BU}$, tốn lần 2 để kéo $G$ vào tạo $G-\text{5BU}$, và đến lần 3 mạch mang $G$ mới ghép được với $C$ tạo cặp đột biến $G-C$. Vì thế 5-BU cần tối thiểu $3$ lần tái bản, nhiều hơn $1$ lần so với base dạng hiếm đã có sẵn trên mạch khuôn.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu tại lần tái bản thứ 2, $G^*$ quay trở về dạng thường $G$ thì sau 4 lần tái bản có mấy phân tử đột biến?"}
Nếu ngay sau lần 1 tạo $G^*-T$, $G^*$ đảo về dạng thường $G$ thì ở lần 2 nó tạo $G-C$ bình thường và $A-T$ đột biến ($1$ phân tử đột biến). Từ lần 2 sang lần 4 (thêm $2$ lần nhân đôi), chỉ có đúng $1$ phân tử $A-T$ đó nhân đôi thành $2^2 = 4$ phân tử đột biến $A-T$. Vì vậy khi đọc đề, em luôn để ý xem đề giả sử $G^*$ giữ dạng hiếm hay chuyển về $G$ thường!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Xét một đoạn vùng mã hóa của gene cấu trúc ở sinh vật nhân sơ có trình tự hai mạch như sau (biết bộ ba mở đầu nằm ở một trong hai đầu):
- Mạch 1: `5'-...ATG GCG TAC GAA CCT TGA...-3'`
- Mạch 2: `3'-...TAC CGC ATG CTT GGA ACT...-5'`

Các dòng đột biến điểm hoặc mất đoạn ngắn độc lập thu được từ gene gốc:
- Dòng M1: Giảm $1$ liên kết hydrogen nhưng chiều dài chuỗi polypeptide ngắn đi rõ rệt.
- Dòng M2: Không đổi số liên kết hydrogen, không đổi chiều dài gene, nhưng chuỗi polypeptide có $1$ amino acid thay đổi.
- Dòng M3: Mất $3$ cặp nucleotide liên tiếp nằm vắt qua hai bộ ba kề nhau, làm mất $1$ amino acid và thay đổi $1$ amino acid kế cận.

Hãy xác định mạch khuôn, giải thích cơ chế của M2, M3 và tìm **tất cả** các vị trí đột biến có thể tạo ra dòng M1.

:::method-compare
::method-tab{title="Góc nhìn 1: Xác định mạch chuẩn và dò từng codon"}
Bước 1: Nhìn mạch `5' -> 3'` (Mạch 1) thấy mở đầu bằng `ATG` (tương ứng `AUG` trên mRNA) và kết thúc bằng `TGA` (tương ứng `UGA` trên mRNA). Vậy Mạch 1 là **mạch mã hóa**, Mạch 2 là **mạch khuôn** ($3' \to 5'$). Đoạn mRNA gốc là:
`5'-AUG GCG UAC GAA CCU UGA-3'`.

Bước 2: Phân tích M1 (giảm $1$ liên kết H và tạo codon kết thúc sớm). Giảm $1$ liên kết H tức là thay $1$ cặp $G-C$ bằng $1$ cặp $A-T$ (trên mạch mã hóa, chữ $G$ hoặc $C$ đổi thành $A$ hoặc $T$; trên mRNA, $G$ hoặc $C$ đổi thành $A$ hoặc $U$). Quét $4$ codon mã hóa bên trong `GCG`, `UAC`, `GAA`, `CCU` xem codon nào chỉ cần đổi $1$ chữ $G/C \to A/U$ là thành `UAA`, `UAG` hoặc `UGA`:
- `GCG`: cách các stop codon tới 2 đến 3 chữ cái (loại).
- `UAC`: đổi `C -> A` thành `UAA` ($\Delta H = -1$, nhận!) hoặc `C -> G` thành `UAG` (đây là đổi $G-C \to C-G$, $\Delta H = 0$, loại!).
- `GAA`: đổi `G -> U` thành `UAA` ($\Delta H = -1$, nhận!).
- `CCU`: phải đổi ít nhất 2 chữ cái (loại).
Vậy có đúng **2 vị trí** thỏa mãn M1: thay $C-G \to A-T$ ở nucleotide thứ 3 của codon thứ 3 (`TAC -> TAA`), hoặc thay $G-C \to T-A$ ở nucleotide đầu của codon thứ 4 (`GAA -> TAA`).

Bước 3: Dòng M2 có $\Delta H = 0$ và chiều dài không đổi nhưng đổi amino acid $\implies$ thay thế $1$ cặp $A-T \leftrightarrow T-A$ hoặc $G-C \leftrightarrow C-G$ làm đổi nghĩa codon. Dòng M3 mất 3 cặp vắt qua ranh giới 2 codon (ví dụ mất 1 chữ cuối codon trước + 2 chữ đầu codon sau) nên tổng số codon giảm đúng 1, phần còn lại hợp thành 1 codon mới khác nghĩa làm mất 1 amino acid và thay đổi 1 amino acid kế cận mà không dịch khung phần đuôi.
::
::method-tab{title="Góc nhìn 2: Kiểm chứng bằng bảng đối chiếu chống sót nghiệm"}
Để chắc chắn không bỏ sót trường hợp nào cho M1 ở câu Trả lời ngắn, ta lập danh sách phép thế $\Delta H = -1$ trên mRNA ($G \to A, G \to U, C \to A, C \to U$) và đối chiếu với 3 mã kết thúc `UAA`, `UAG`, `UGA`:

| Codon mRNA gốc | Các biến đổi tạo $\Delta H = -1$ | Có trúng mã kết thúc không? |
| --- | --- | --- |
| `GCG` | `ACG, UCG, GUG, GAG, GCA, GCU` | Không |
| `UAC` | `UAA`, `UAU` | Có (`UAA` tại vị trí 9 của mạch) |
| `GAA` | `AAA`, `UAA` | Có (`UAA` tại vị trí 10 của mạch) |
| `CCU` | `ACU, UCU, CAU, CUU` | Không |

Bảng quét tuần tự từ nucleotide số 4 đến số 15 chứng minh chỉ có đúng **2 vị trí** tạo dòng M1 (nếu chỉ nhìn lướt và dừng ở `UAC -> UAA` sẽ bị sót ngay trường hợp `GAA -> UAA`!).
::
:::

::::

::::problem-type-tab{title="Dạng 5: Công nghệ DNA tái tổ hợp và đọc kết quả điện di gel" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Công nghệ DNA tái tổ hợp giống như việc cắt một trang công thức từ sách A và dán vào một cuốn sổ vòng nhỏ gọi là **plasmid** (thể truyền). Để cắt và dán khớp khít, ta dùng cùng một loại kéo phân tử là **enzyme cắt giới hạn** (restriction enzyme, như *EcoRI*, *BamHI*) để tạo các đầu dính bổ sung, rồi dùng hồ dán là **enzyme nối DNA ligase**.

Hai nguyên tắc hình học và vật lí đơn giản giải quyết mọi bài tập cắt giới hạn và điện di gel agarose:
1. **Hình học mạch vòng vs mạch thẳng:** Một sợi dây thẳng có $n$ nhát cắt sẽ đứt thành $n + 1$ đoạn. Nhưng một chiếc vòng tròn (plasmid) khi bị cắt $1$ nhát chỉ mở ra thành $1$ đoạn thẳng, nên có $n$ vị trí cắt thì tạo ra đúng $n$ đoạn thẳng ($n \ge 1$).
2. **Vật lí điện di gel:** DNA mang điện tích âm ở nhóm phosphate nên luôn chạy từ cực âm (`-`, gần giếng tra mẫu) về phía cực dương (`+`). Mạng lưới gel agarose giống như một khu rừng rậm: đoạn DNA càng ngắn càng luồn lách nhanh nên chạy đi xa hơn (nằm gần phía dưới cực `+`), đoạn càng dài càng vướng víu nên nằm lại gần giếng ở phía trên.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một plasmid dạng vòng có kích thước $5000\text{ bp}$ (cặp nucleotide). Người ta dùng enzyme cắt giới hạn *EcoRI* cắt hoàn toàn plasmid này và biết trên plasmid có $2$ vị trí nhận biết của *EcoRI* nằm cách nhau $1800\text{ bp}$. Hỏi sau khi cắt thu được bao nhiêu đoạn DNA và kích thước của từng đoạn là bao nhiêu?

:::step-walkthrough
::step{number="1" title="Áp dụng quy tắc cắt cho DNA dạng vòng"}
Vì plasmid có cấu trúc mạch vòng khép kín và bị cắt tại $n = 2$ vị trí, số đoạn DNA thẳng thu được đúng bằng $n = 2$ đoạn.
::
::step{number="2" title="Tính kích thước các đoạn"}
Một đoạn có kích thước $1800\text{ bp}$. Phần vòng còn lại có kích thước $5000 - 1800 = 3200\text{ bp}$.
Vậy thu được $2$ đoạn kích thước $1800\text{ bp}$ và $3200\text{ bp}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một plasmid thể truyền mang hai gene kháng kháng sinh là $amp^R$ (kháng ampicillin) và $tet^R$ (kháng tetracycline). Vị trí cắt duy nhất của enzyme *BamHI* nằm ngay chính giữa vùng mã hóa của gene $tet^R$. Các nhà khoa học dùng *BamHI* cắt plasmid và chèn gene tổng hợp insulin người vào vị trí này, sau đó biến nạp vào tế bào *E. coli* nhạy cảm với cả hai loại kháng sinh. Kết quả thu được ba nhóm vi khuẩn trên đĩa nuôi cấy: (I) vi khuẩn không nhận plasmid nào, (II) vi khuẩn nhận plasmid gốc chưa chèn gene insulin, (III) vi khuẩn nhận plasmid tái tổ hợp có mang gene insulin. Làm sao sàng lọc lấy đúng nhóm (III)?

:::step-walkthrough
::step{number="1" title="Phân tích khả năng sống sót của từng nhóm với hai loại kháng sinh"}
- Nhóm (I) không có plasmid nên chết trên cả đĩa chứa ampicillin và đĩa chứa tetracycline.
- Nhóm (II) mang plasmid gốc có đủ $amp^R$ và $tet^R$ nguyên vẹn nên sống trên cả hai loại đĩa.
- Nhóm (III) mang plasmid tái tổ hợp: gene $amp^R$ vẫn nguyên vẹn (sống được trên ampicillin), nhưng gene $tet^R$ bị đoạn gene insulin chèn ngang làm đứt gãy mất hoạt tính (chết khi gặp tetracycline).
::
::step{number="2" title="Quy trình đóng dấu chọn lọc"}
Cấy toàn bộ vi khuẩn lên đĩa thạch chứa ampicillin: chỉ nhóm (II) và nhóm (III) mọc thành khuẩn lạc (loại sạch nhóm I). Sau đó dùng kỹ thuật đóng dấu chuyển bản sao các khuẩn lạc sang đĩa chứa tetracycline: khuẩn lạc nào mọc được ở đĩa ampicillin nhưng **không mọc** ở đĩa tetracycline chính là nhóm (III) mang DNA tái tổ hợp chứa gene insulin.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu thay gene $tet^R$ bằng gene `lacZ` trên môi trường chứa X-gal thì khuẩn lạc tái tổ hợp có màu xanh hay màu trắng?"}
Khi chèn gene ngoại lai vào giữa `lacZ`, enzyme $\beta$-galactosidase không được tạo ra để phân giải cơ chất X-gal thành chất màu xanh. Vì vậy khuẩn lạc mang DNA tái tổ hợp có **màu trắng**, còn khuẩn lạc mang plasmid gốc chưa chèn vẫn tạo được enzyme nên có **màu xanh**.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một plasmid tái tổ hợp hoàn chỉnh được tạo ra bằng cách chèn $1$ đoạn gene $X$ (nằm giữa hai đầu cắt *EcoRI*) vào vị trí *EcoRI* duy nhất trên plasmid gốc. Khi chạy điện di gel agarose đối chứng cùng thang chuẩn DNA, người ta thu được kết quả như sau:
- Giếng 1 (Plasmid gốc cắt bằng *EcoRI*): thấy $1$ băng nằm ở vạch $4200\text{ bp}$.
- Giếng 2 (Plasmid tái tổ hợp cắt bằng *EcoRI*): thấy $2$ băng nằm ở vạch $4200\text{ bp}$ và vạch $1200\text{ bp}$.
- Giếng 3 (Plasmid tái tổ hợp cắt kép bằng *EcoRI* và *HindIII*): thấy $2$ băng (trong đó băng $1200\text{ bp}$ sáng đậm hơn hẳn bình thường và băng còn lại ở vạch $3000\text{ bp}$).

Hãy xác định kích thước gene $X$, giải thích hiện tượng băng $1200\text{ bp}$ sáng đậm ở Giếng 3 và cho biết băng $3000\text{ bp}$ nằm gần cực âm (`-`) hay cực dương (`+`) hơn so với băng $1200\text{ bp}$.

:::method-compare
::method-tab{title="Góc nhìn 1: Phân tích từng nhát cắt từ bản đồ plasmid"}
1. Từ Giếng 1 và Giếng 2: khi cắt bằng *EcoRI*, plasmid tái tổ hợp tách thành plasmid gốc ($4200\text{ bp}$) và đoạn chèn $X$ ($1200\text{ bp}$). Vậy plasmid tái tổ hợp có tổng kích thước $4200 + 1200 = 5400\text{ bp}$, và gene $X$ dài $1200\text{ bp}$.
2. Từ Giếng 3: tổng kích thước plasmid tái tổ hợp là $5400\text{ bp}$, cắt kép thu được $1$ băng $3000\text{ bp}$ và băng còn lại ở vị trí $1200\text{ bp}$. Nhận thấy $3000 + 1200 = 4200 < 5400$, thiếu đúng $1200\text{ bp}$! Điều này chứng tỏ *HindIII* đã cắt đoạn plasmid gốc ($4200\text{ bp}$) thành hai đoạn kích thước $3000\text{ bp}$ và $1200\text{ bp}$, trùng kích thước với đoạn gene $X$ ($1200\text{ bp}$). Hai đoạn khác nguồn nhưng cùng kích thước $1200\text{ bp}$ di chuyển chung vào cùng một vị trí trên gel, làm băng $1200\text{ bp}$ sáng đậm gấp đôi.
3. Về vị trí cực điện: đoạn $3000\text{ bp}$ dài và nặng hơn nên di chuyển chậm, nằm gần giếng tra mẫu ở **phía cực âm (`-`)** hơn; đoạn $1200\text{ bp}$ ngắn hơn chạy nhanh về **phía cực dương (`+`)**.
::
::method-tab{title="Góc nhìn 2: Kiểm chứng bảo toàn tổng chiều dài DNA"}
Trong mọi phép cắt enzyme giới hạn không làm mất DNA, tổng chiều dài các đoạn thẳng sau cắt luôn phải bằng đúng tổng chiều dài plasmid ban đầu:
- Giếng 2: $4200 + 1200 = 5400\text{ bp}$.
- Giếng 3: Nếu chỉ có $1$ đoạn $3000\text{ bp}$ và $1$ đoạn $1200\text{ bp}$, tổng chiều dài chỉ là $4200\text{ bp}$, vô lý vì mất $1200\text{ bp}$. Do đó bắt buộc phải có **2 đoạn cùng kích thước $1200\text{ bp}$** chồng lên nhau ($3000 + 1200 + 1200 = 5400\text{ bp}$), suy ra độ sáng băng $1200\text{ bp}$ tăng lên rõ rệt và *HindIII* có đúng $1$ vị trí cắt trên phần plasmid gốc (chia $4200 = 3000 + 1200$).
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Rất nhiều bạn mất điểm ở Chương Di truyền phân tử không phải vì thiếu công thức, mà vì đọc nhanh làm ngược chiều sợi DNA hoặc nhầm định nghĩa nhỏ. Bốn điểm kiểm tra nhanh dưới đây sẽ giúp em giữ trọn điểm ở cả ba phần của đề thi.

::trap-alert{title="Vướng 1: Đọc ngược chiều 3'-5' trên mạch DNA và anticodon tRNA"}
Đề thi rất hay cố tình viết mạch khuôn theo chiều $5' \to 3'$ (ngược chiều đọc của RNA polymerase) hoặc viết anticodon theo chiều $5' \to 3'$ thay vì $3' \to 5'$. Nếu em ghép chữ thẳng từ trái sang phải mà không nhìn kỹ nhãn đầu $3'$ và $5'$, cả chuỗi amino acid phía sau sẽ sai sạch. Cách tự gỡ trong 3 giây: luôn khoanh tròn hai đầu `3'` và `5'` của mạch đề cho trước khi đặt bút; muốn dùng mẹo "mã hóa giống mRNA chỉ đổi T thành U" thì bắt buộc phải kiểm tra lại xem mạch mình đang nhìn có đúng chiều `5' -> 3'` chưa.
::

::trap-alert{title="Vướng 2: Nhầm gene điều hòa lacI thuộc cấu trúc Operon Lac"}
Trong các câu Đúng/Sai, rất hay gặp phát biểu gài bẫy: "Operon Lac ở *E. coli* gồm gene điều hòa `lacI`, vùng khởi động P, vùng vận hành O và cụm gene cấu trúc `lacZ, lacY, lacA`" hoặc "Khi không có lactose, gene `lacI` không phiên mã". Cả hai câu này đều **SAI**. Gene `lacI` nằm phía trước, có vùng khởi động riêng và **không thuộc cấu trúc Operon Lac**; hơn nữa `lacI` luôn phiên mã độc lập dù môi trường có hay không có lactose.
::

::trap-alert{title="Vướng 3: Lệch 1 đơn vị giữa chuỗi polypeptide mới tổng hợp và protein hoàn chỉnh"}
Codon kết thúc không mã hóa amino acid, nên nếu mRNA có $k$ codon thì chuỗi polypeptide mới tổng hợp cần $k - 1$ amino acid từ môi trường, còn phân tử protein hoàn chỉnh (sau khi cắt bỏ amino acid mở đầu Met) chỉ còn $k - 2$ amino acid. Câu Phần III Trả lời ngắn thường gài chênh lệch đúng $1$ đơn vị ở điểm này. Cách tự gỡ: đọc thật kỹ câu hỏi xem đề hỏi "số amino acid môi trường cung cấp cho quá trình dịch mã" ($k - 1$) hay "số amino acid trong phân tử protein hoàn chỉnh" ($k - 2$).
::

::trap-alert{title="Vướng 4: Nhầm tỷ lệ phân tử DNA lai với tỷ lệ mạch đơn chứa 15N (và lỗi dấu thập phân)"}
Trong bài toán Meselson-Stahl, sau $3$ thế hệ trong $^{14}\text{N}$ từ $1$ phân tử DNA $^{15}\text{N}$ ban đầu ($8$ phân tử, $16$ mạch đơn): tỷ lệ **phân tử DNA lai** là $2/8 = 25\%$, nhưng tỷ lệ **mạch đơn chứa $^{15}\text{N}$** chỉ là $2/16 = 12{,}5\%$. Khi điền vào ô Trả lời ngắn Phần III (tối đa $4$ ký tự tính cả dấu phẩy), nhớ dùng dấu phẩy `,` kiểu Việt Nam (ví dụ `12,5`) và kiểm tra kỹ đề hỏi phần trăm (`12,5`) hay tỷ lệ thập phân (`0,125` hoặc làm tròn theo yêu cầu).
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác, ngân hàng câu hỏi và kiểm soát hiển thị cho Chương 1 Sinh học 12.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (`packages/ui/src/stem/ComarkMarkdownRenderer.tsx`: bảng GFM cho đối chiếu SGK, bảng mã di truyền rút gọn, bảng chân trị đột biến Operon Lac; các khối `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`), custom LaTeX trong `StemMarkdownRenderer.tsx`, `chem-2d` (cấu trúc hóa học 2D của deoxyribose, ribose, base nitơ, 5-BU), `bio-diagram` dạng `pathway` (giới hạn 4 hộp tuyến tính, thiếu nhãn enzyme), và `LogicTileSorterManipulative` (phân loại vai trò enzyme hoặc phân loại 4 loại đột biến điểm).
- **Khoảng trống nghiêm trọng của renderer hiện tại:**
  - `bio-diagram` khai báo `diagramKind: "dna_strand"` trong `packages/domain/src/stem-blocks.ts` (dòng 95 đến 114), nhưng trong `StemMarkdownRenderer.tsx` (dòng 2663 đến 2780) chưa có nhánh dựng SVG cho chuỗi DNA (các `diagramKind` khác `"pathway"` đều rơi về nhánh `pedigree`).
  - `ComarkMarkdownRenderer.tsx` (dòng 239) chặn thẻ `<svg>` thô để chống XSS, nên không thể nhúng SVG chạc chữ Y, Operon Lac hay ảnh gel điện di thủ công.
  - `ParameterSandboxManipulative` chỉ hỗ trợ hàm tuyến tính $y = k \cdot x$, chưa mô phỏng được tăng trưởng số phân tử DNA $2^k$ hay tỷ lệ mạch $^{15}\text{N}/^{14}\text{N}$ theo thế hệ $k$.
- **Khối cần xây mới hoặc nâng cấp (kèm JSON fence đề xuất):**

**1. Nâng cấp `bio-diagram` với `diagramKind: "dna_alignment"` (Ưu tiên P0)**

````markdown
```bio-diagram
{
  "_tag": "bio-diagram",
  "diagramKind": "dna_alignment",
  "strands": [
    { "role": "coding", "direction": "5-3", "sequence": "ATGGCGTACGAACCTTGA" },
    { "role": "template", "direction": "3-5", "sequence": "TACCGCATGCTTGGAACT" },
    { "role": "mrna", "direction": "5-3", "sequence": "AUGGCGUACGAACCUUGA" }
  ],
  "groupByCodon": true,
  "showHydrogenBonds": true,
  "showAminoAcids": true,
  "mutations": [
    { "position": 9, "type": "substitution", "from": "C", "to": "A", "label": "M1: UAC -> UAA (Vô nghĩa)" }
  ]
}
```
````

**2. Khối mới `bio-operon` cho mô phỏng Operon Lac (Ưu tiên P0)**

````markdown
```bio-operon
{
  "system": "lac_operon",
  "environment": { "lactose": true, "glucose": false },
  "alleles": {
    "lacI": "wild_type",
    "promoter": "wild_type",
    "operator": "Oc_constitutive",
    "lacZ": "wild_type",
    "lacY": "loss_of_function",
    "lacA": "wild_type"
  },
  "interactiveToggle": true,
  "caption": "Trạng thái Operon Lac khi vùng O đột biến mất khả năng gắn protein ức chế"
}
```
````

**3. Khối mới `bio-gel` cho điện di gel agarose và ly tâm gradient CsCl (Ưu tiên P1)**

````markdown
```bio-gel
{
  "assayType": "agarose_gel",
  "ladderBp": [5000, 3000, 2000, 1000, 500],
  "lanes": [
    { "label": "Plasmid gốc (EcoRI)", "bandsBp": [4200] },
    { "label": "Plasmid + Gene X (EcoRI)", "bandsBp": [4200, 1200] },
    { "label": "Cắt kép EcoRI + HindIII", "bandsBp": [3000, 1200, 1200] }
  ],
  "polarity": { "top": "cathode_-", "bottom": "anode_+" }
}
```
````

### Liên kết đề thi và bộ tham số sinh đề tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 | Phần I (2 đến 3 câu khái niệm gene, mã di truyền, enzyme); Phần II (1 câu 4 ý thực nghiệm Operon Lac, Meselson-Stahl hoặc đột biến điểm); Phần III (1 đến 2 câu tính amino acid, phân tử $^{14}\text{N}$, băng điện di) | NB đến VDC | Di truyền NST, Đột biến cấu trúc và Di truyền quần thể |
| ĐGNL HSA | Đọc hiểu thí nghiệm tìm ra mã di truyền (Nirenberg), CRISPR-Cas9, phiên mã ngược retrovirus và sơ đồ điện di | TH đến VD | Sinh học phân tử trong tiến hóa |
| ĐGNL V-ACT | Cụm 3 câu cùng ngữ cảnh về bệnh phân tử ở người (CFTR, thalassemia, hồng cầu hình liềm) hoặc thiết kế plasmid tái tổ hợp | TH đến VDC | Tư vấn di truyền y học (`bio-12-04`) |
| ĐGTD TSA | Tư duy định lượng tốc độ tổng hợp protein và hiệu suất khuếch đại PCR theo chu kỳ $2^n$ | VD đến VDC | Mô hình hàm mũ Toán 11, 12 |

- **Bộ tham số sinh đề tương tự (Similar Exercises Engine):**
  1. **Trình tự và đột biến điểm:** Đổi đoạn mã hóa dài 18 đến 30 nucleotide, đảo chiều hiển thị mạch khuôn ($3' \to 5'$ thành $5' \to 3'$), chọn mục tiêu ($\Delta H \in \{-3, -2, -1, 0, +1, +2, +3\}$, thay thế vô nghĩa hoặc dịch khung kép).
  2. **Thí nghiệm Meselson-Stahl:** Đổi số phân tử mẹ $a \in \{1, 2, 3, 5\}$, số lần nhân đôi $k_1$ trong $^{15}\text{N}$ và $k_2$ trong $^{14}\text{N}$, xoay câu hỏi giữa 4 đại lượng (phân tử lai, mạch đơn $^{15}\text{N}$, tỷ lệ phân tử thuần $^{14}\text{N}$, phân tử mang ít nhất 1 mạch $^{15}\text{N}$).
  3. **Bảng số liệu Operon Lac:** Hoán đổi nhãn chủng (Chủng 1 đến 4) ứng với đột biến đơn (`lacI-`, `lacIs`, `P-`, `Oc`, `lacZ-`) hoặc lưỡng bội một phần $F'$, đổi chỉ số đo (mRNA, $\beta$-galactosidase, permease).
  4. **Bản đồ cắt giới hạn và PCR:** Đổi kích thước plasmid ($3{,}5\text{ kb}$ đến $8\text{ kb}$), số vị trí cắt ($1$ đến $3$ enzyme), suy ngược số lượng băng điện di hoặc kích thước đoạn chèn ngoại lai.

### Điểm mù kỹ thuật cần lưu ý

1. **Ngắt dòng trình tự trên màn hình 375px:** Chuỗi DNA 24 nucleotide nếu xuống dòng tự do sẽ chẻ đôi codon thứ 4 giữa hai dòng; cần khóa ngắt dòng theo từng cụm triplet (`inline-flex` cho từng codon) kèm thanh cuộn ngang đồng bộ trục dọc 4 mạch.
2. **Công cụ tra bảng 64 codon tương tác ngay trong bài đọc:** Nhấn vào codon trong bài hoặc gõ 3 chữ cái để sáng ô tương ứng, phân biệt màu riêng cho codon mở đầu và 3 codon kết thúc.
3. **Phân tách tầng cơ chế điều hòa dương tính (cAMP-CAP) cho ĐGNL/HSG:** SGK GDPT 2018 tập trung vào điều hòa âm tính (`lacI` và lactose), nhưng bài đọc hiểu HSA đôi khi đề cập môi trường có cả glucose và lactose (nồng độ cAMP thấp làm giảm tốc độ phiên mã); cần hộp mở rộng tùy chọn tránh gây nhiễu cho học sinh ôn chuẩn THPT.
4. **Học sinh áp dụng nhầm công thức gene nhân sơ ($L = \frac{N}{2} \cdot 3{,}4\text{ \AA}$ từ số amino acid) cho gene phân mảnh nhân thực:** Cần mô phỏng kéo thả cắt intron và ghép exon thay thế (alternative splicing) để thấy sự khác biệt chiều dài giữa gene gốc và cDNA.
5. **Cầu nối Tin học 10-12 (Bioinformatics mini-lab):** Cho phép nhập chuỗi DNA ngắn, bật/tắt 1 đột biến điểm để thấy chuỗi mRNA, chuỗi amino acid và loại đột biến thay đổi theo thời gian thực.
6. **Chú giải thuật ngữ cũ (CT 2006) vs mới (GDPT 2018):** Gắn thẻ đối chiếu nhẹ (`C` = Cytosine, tài liệu cũ ghi `X`; `lacI` thay cho `R`; `DNA/RNA` thay cho `ADN/ARN`) để học sinh không bỡ ngỡ khi làm lại đề tham khảo cũ.
