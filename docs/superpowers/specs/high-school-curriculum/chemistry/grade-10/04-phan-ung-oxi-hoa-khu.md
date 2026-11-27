---
topicId: "chem-10-04-phan-ung-oxi-hoa-khu"
subject: "chemistry"
grade: 10
chapterNumber: 4
title: "Phản ứng oxi hóa - khử"
gdpt2018Textbooks:
  kntt: "Chương 4: Phản ứng oxi hóa - khử (Bài 15 và Ôn tập chương 4)"
  ctst: "Chương 4: Phản ứng oxi hóa - khử (Bài 12)"
  cd: "Chủ đề 4: Phản ứng oxi hóa - khử (Bài 12)"
examWeight: "Rất cao (công cụ giải toán cốt lõi cho hơn 40% bài toán vô cơ và chuẩn độ oxi hóa - khử từ lớp 10 đến lớp 12)"
estimatedStudyHours: 8
prerequisites:
  - "chem-10-02-bang-tuan-hoan-cac-nguyen-to-hoa-hoc"
  - "chem-10-03-lien-ket-hoa-hoc"
unlocks:
  - "chem-10-07-nguyen-to-nhom-viia-halogen"
  - "chem-11-02-nitrogen-va-sulfur"
  - "chem-12-pin-dien-va-dien-phan"
  - "chem-12-dai-cuong-kim-loai"
---

# Chương 4 (Hóa học 10): Phản ứng oxi hóa - khử

## 1. Bắt đầu nhẹ nhàng: Hiểu phản ứng oxi hóa - khử như một giao dịch chuyển khoản

Nhiều bạn vừa nghe tới "số oxi hóa", "quá trình oxi hóa", "chất khử" là bắt đầu loạn tên gọi, dễ nhớ nhầm bên tăng với bên giảm. Để hết rối ngay lập tức, em hãy quên các câu định nghĩa dài dòng đi và hình dung phản ứng oxi hóa - khử giống hệt một **giao dịch chuyển khoản electron**:

- Trong phản ứng hóa học, electron giống như tiền mặt di chuyển từ nguyên tử này sang nguyên tử khác. Không có electron nào tự nhiên biến mất hay tự sinh ra: **tổng số electron bên cho (chất khử) chuyển đi luôn bằng chính xác tổng số electron bên nhận (chất oxi hóa) thu vào**.
- Để làm kế toán theo dõi ai đang cho và ai đang nhận (kể cả trong các hợp chất cộng hóa trị không có ion tách rời), nhà hóa học đặt ra con số giả định gọi là **số oxi hóa**. Khi một nguyên tử nhường bớt electron mang điện âm, điện tích giả định của nó **tăng lên** (đó là chất khử, **Khử cho**). Khi một nguyên tử nhận thêm electron mang điện âm, số oxi hóa của nó **giảm xuống** (đó là chất oxi hóa, **O nhận**).

Chỉ có một điểm ngữ nghĩa nhỏ khiến nhiều bạn hay vấp: **tên của "quá trình" luôn ngược với tên của "chất"**. Giống như người bán hàng thực hiện việc mua bán cho người mua, **chất khử** thì bị oxi hóa (thực hiện **quá trình oxi hóa**), còn **chất oxi hóa** thì bị khử (thực hiện **quá trình khử**). Nắm chắc quy luật này, em sẽ cân bằng gọn mọi phương trình dài nhất và giải được những bài toán nhiều kim loại, nhiều oxide sắt chỉ bằng vài dòng cộng trừ số mol electron.

Ở ngoài đời sống, giao dịch electron này diễn ra quanh ta mỗi giây: từ máy đo nồng độ cồn trong hơi thở, quá trình xả và sạc pin điện thoại, sự gỉ sét của cầu thép, phản ứng nổ túi khí ô tô cho tới phép chuẩn độ $\text{KMnO}_4$ xác định hàm lượng sắt(II) trong phòng thí nghiệm Hóa 12.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều) và danh pháp GDPT 2018"}
Chương trình GDPT 2018 thống nhất cách viết **số oxi hóa ghi dấu trước số** ($+2, -1, +7$) để phân biệt tuyệt đối với **điện tích ion ghi số trước dấu** ($2+, 1-$), và dùng tên tiếng Anh cho các hóa chất (potassium permanganate $\text{KMnO}_4$, potassium dichromate $\text{K}_2\text{Cr}_2\text{O}_7$, sulfuric acid, nitric acid):

- **Kết nối tri thức (KNTT):** Dạy cả 2 cách xác định số oxi hóa (quy tắc đại số trên công thức phân tử và tính theo công thức cấu tạo cho từng nguyên tử C trong hợp chất hữu cơ); luyện cân bằng phản ứng có môi trường và tự oxi hóa - khử.
- **Chân trời sáng tạo (CTST):** Tập trung 4 quy tắc đại số chuẩn, mở rộng cân bằng phản ứng có nhiều nguyên tố thay đổi số oxi hóa ($\text{FeS}_2 + \text{O}_2$) và bài toán bảo toàn electron hỗn hợp kim loại/oxide sắt.
- **Cánh diều (CD):** Dạy cả cách dùng độ âm điện trên công thức cấu tạo lẫn quy tắc đại số (nhấn mạnh ngoại lệ peroxide $\text{H}_2\text{O}_2$ và $\text{OF}_2$), lồng ghép thực tiễn đốt gas, nhiệt nhôm, hô hấp tế bào và chuẩn độ $\text{FeSO}_4$ bằng $\text{KMnO}_4$.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Hãy đi qua 4 thẻ dạng bài bên dưới theo thứ tự từ nhận diện số oxi hóa, cân bằng thăng bằng electron cho đến bài toán bảo toàn electron và chuẩn độ. Mỗi thẻ đều có phần giải thích gốc vấn đề và 3 ví dụ đi từ dễ đến khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Xác định số oxi hóa và nhận diện phản ứng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Số oxi hóa là điện tích giả định nếu coi mọi cặp electron liên kết đều bị kéo hẳn về phía nguyên tử có độ âm điện lớn hơn. Từ ý nghĩa đó, 4 quy tắc tính số oxi hóa tự nhiên mà thành:
1. Trong đơn chất ($\text{Fe}, \text{O}_2, \text{Cl}_2$): hai nguyên tử giống nhau kéo ngang sức nên số oxi hóa bằng **$0$**.
2. Trong phân tử trung hòa, tổng số oxi hóa các nguyên tử bằng **$0$**; trong ion đa nguyên tử, tổng bằng **điện tích của ion đó**.
3. Kim loại kiềm (IA) luôn là $+1$, kiềm thổ (IIA) luôn là $+2$, Aluminium luôn là $+3$, Fluorine luôn là $-1$ (vì F hút electron mạnh nhất bảng tuần hoàn).
4. Thông thường Hydrogen là $+1$ (trừ khi gặp kim loại trong hydride như $\text{NaH}$ thì H hút mạnh hơn nên là $-1$) và Oxygen là $-2$ (trừ khi gặp F trong $\text{OF}_2$ thì O thành $+2$, hoặc trong peroxide $\text{H}_2\text{O}_2$ có liên kết $\text{O-O}$ nên mỗi O là $-1$).

Để nhận diện nhanh phản ứng oxi hóa - khử, em chỉ cần kiểm tra xem có sự thay đổi số oxi hóa của ít nhất một nguyên tố không. Đặc biệt: **mọi phản ứng có đơn chất tham gia hoặc tạo thành chắc chắn là phản ứng oxi hóa - khử**; còn các phản ứng trao đổi ion thông thường (kết tủa, trung hòa acid-base) không làm thay đổi số oxi hóa.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Xác định số oxi hóa của nguyên tố được gạch chân hoặc in đậm trong các chất và ion sau: $\text{NH}_3$, $\text{NO}_3^-$, $\text{KMnO}_4$, $\text{Cr}_2\text{O}_7^{2-}$, $\text{H}_2\text{O}_2$ (xét $\text{O}$) và $\text{OF}_2$ (xét $\text{O}$).

:::step-walkthrough
::step{number="1" title="Áp dụng quy tắc tổng bằng 0 hoặc bằng điện tích ion"}
- Trong $\text{NH}_3$: $x + 3(+1) = 0 \Rightarrow \text{N}$ là **$-3$**.
- Trong $\text{NO}_3^-$: $x + 3(-2) = -1 \Rightarrow \text{N}$ là **$+5$**.
- Trong $\text{KMnO}_4$: $(+1) + x + 4(-2) = 0 \Rightarrow \text{Mn}$ là **$+7$**.
- Trong $\text{Cr}_2\text{O}_7^{2-}$: $2x + 7(-2) = -2 \Rightarrow 2x = +12 \Rightarrow \text{Cr}$ là **$+6$**.
::
::step{number="2" title="Xử lý hai trường hợp ngoại lệ của Oxygen"}
- Trong $\text{H}_2\text{O}_2$: $\text{H}$ là $+1 \Rightarrow 2(+1) + 2x = 0 \Rightarrow \text{O}$ là **$-1$**.
- Trong $\text{OF}_2$: $\text{F}$ có độ âm điện lớn nhất luôn là $-1 \Rightarrow x + 2(-1) = 0 \Rightarrow \text{O}$ là **$+2$**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Xác định số oxi hóa trung bình và số oxi hóa riêng của từng nguyên tử Carbon trong phân tử ethanol ($\text{CH}_3\text{-CH}_2\text{-OH}$) và ethanal ($\text{CH}_3\text{-CHO}$).

:::step-walkthrough
::step{number="1" title="Tính số oxi hóa trung bình theo công thức phân tử"}
- Ethanol ($\text{C}_2\text{H}_6\text{O}$): $2x + 6(+1) + (-2) = 0 \Rightarrow x = -2$.
- Ethanal ($\text{C}_2\text{H}_4\text{O}$): $2x + 4(+1) + (-2) = 0 \Rightarrow x = -1$.
::
::step{number="2" title="Tính số oxi hóa riêng từng nguyên tử C theo liên kết"}
Độ âm điện $\chi_{\text{H}} (2{,}20) < \chi_{\text{C}} (2{,}55) < \chi_{\text{O}} (3{,}44)$. Với mỗi gạch liên kết quanh nguyên tử C đang xét: $\text{C-C}$ đóng góp $0$, $\text{C-H}$ đóng góp $-1$ (C hút e của H), $\text{C-O}$ đóng góp $+1$ (O hút e của C):
- Trong $\text{CH}_3\text{-CH}_2\text{-OH}$: $\text{C}_1$ (nhóm $\text{-CH}_3$) gắn với $3\text{H}$ và $1\text{C}$ nên là **$-3$**; $\text{C}_2$ (nhóm $\text{-CH}_2\text{OH}$) gắn với $2\text{H}, 1\text{C}, 1\text{O}$ nên là $-2 + 0 + 1 =$ **$-1$**. (Trung bình cộng của $-3$ và $-1$ đúng bằng $-2$!).
- Trong $\text{CH}_3\text{-CHO}$: $\text{C}_1$ ($\text{-CH}_3$) là **$-3$**; $\text{C}_2$ ($\text{-CH=O}$) gắn với $1\text{H}, 1\text{C}$ và $2$ gạch tới $\text{O}$ nên là $-1 + 0 + 2 =$ **$+1$**. (Trung bình cộng của $-3$ và $+1$ đúng bằng $-1$!).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Phản ứng nào dưới đây là phản ứng oxi hóa - khử?"}
1. $\text{CaCO}_3 \xrightarrow{t^\circ} \text{CaO} + \text{CO}_2$ (Ca $+2$, C $+4$, O $-2$ không đổi $\rightarrow$ không phải).
2. $\text{Cl}_2 + 2\text{NaOH} \rightarrow \text{NaCl} + \text{NaClO} + \text{H}_2\text{O}$ (có đơn chất $\text{Cl}_2$ từ $0$ sang $-1$ và $+1$ $\rightarrow$ là phản ứng oxi hóa - khử).
3. $\text{Fe}_3\text{O}_4 + 8\text{HCl} \rightarrow \text{FeCl}_2 + 2\text{FeCl}_3 + 4\text{H}_2\text{O}$ (tạo $\text{Fe}^{+2}$ và $\text{Fe}^{+3}$ giữ nguyên bản chất $+8/3$ ban đầu, không đổi số oxi hóa $\rightarrow$ không phải).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Xét hai phản ứng:
(1) $\text{Cu} + 4\text{HNO}_3(\text{đặc}) \xrightarrow{t^\circ} \text{Cu(NO}_3)_2 + 2\text{NO}_2\uparrow + 2\text{H}_2\text{O}$
(2) $2\text{KMnO}_4 + 16\text{HCl}(\text{đặc}) \rightarrow 2\text{KCl} + 2\text{MnCl}_2 + 5\text{Cl}_2\uparrow + 8\text{H}_2\text{O}$
Hãy chỉ rõ vai trò của từng chất và tính tỷ lệ số phân tử acid đóng vai trò chất oxi hóa hoặc chất khử trên tổng số phân tử acid tham gia.

:::method-compare
::method-tab{title="Góc nhìn 1: Theo dõi dòng biến đổi số oxi hóa"}
- Ở (1): $\text{Cu}$ tăng từ $0$ lên $+2$ (chất khử, bị oxi hóa). $\text{N}$ trong $\text{HNO}_3$ có $2$ phần số phận: $2$ phân tử tạo $\text{Cu(NO}_3)_2$ giữ nguyên $\text{N}^{+5}$ (đóng vai trò **chất môi trường** tạo muối); chỉ có **$2$ phân tử** giảm từ $+5$ xuống $+4$ trong $\text{NO}_2$ (đóng vai trò **chất oxi hóa**, bị khử). Vậy tỷ lệ phân tử $\text{HNO}_3$ bị khử trên tổng số phân tử $\text{HNO}_3$ là $\frac{2}{4} = \frac{1}{2}$ ($50\%$).
- Ở (2): $\text{Mn}^{+7}$ giảm xuống $+2$ ($\text{KMnO}_4$ là chất oxi hóa). Trong $16$ phân tử $\text{HCl}$, có $6$ gốc $\text{Cl}^-$ đi vào $\text{KCl}$ và $\text{MnCl}_2$ giữ nguyên $-1$ (chất môi trường); có **$10$ nguyên tử $\text{Cl}^{-1}$** tăng lên $0$ tạo $5\text{Cl}_2$ (đóng vai trò **chất khử**, bị oxi hóa). Vậy tỷ lệ $\text{HCl}$ bị oxi hóa là $\frac{10}{16} = \frac{5}{8}$ ($62{,}5\%$).
::
::method-tab{title="Góc nhìn 2: Đọc nhanh trực tiếp từ hệ số sản phẩm"}
Không cần đếm nhẩm từng muối, chỉ cần nhìn đúng sản phẩm đã thay đổi số oxi hóa:
- Trong (1): sản phẩm khử có $2\text{NO}_2$, suy ngay ra đúng $2\text{N}$ trong $4\text{HNO}_3$ đã bị khử $\Rightarrow$ tỷ lệ $\frac{2}{4} = 50\%$.
- Trong (2): sản phẩm oxi hóa là $5\text{Cl}_2$ chứa $5 \times 2 = 10$ nguyên tử $\text{Cl}$, suy ngay ra đúng $10$ trong $16\text{HCl}$ đã bị oxi hóa $\Rightarrow$ tỷ lệ $\frac{10}{16} = 62{,}5\%$.
Cách nhìn từ sản phẩm ra vừa nhanh vừa không bao giờ đếm nhầm phần gốc acid tạo muối.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Cân bằng bằng phương pháp thăng bằng electron" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Phương pháp thăng bằng electron chỉ là phép cân bằng sổ sách ngân hàng: **tổng số electron bên chất khử nhường ra phải bằng đúng tổng số electron bên chất oxi hóa nhận vào**. Bốn bước thực hiện luôn trơn tru theo mạch tự nhiên:
1. Ghi số oxi hóa để tìm nguyên tố tăng (nhường $e$) và nguyên tố giảm (nhận $e$).
2. Viết hai bán quá trình nhường và nhận electron (nếu có hệ số chân như $\text{O}_2, \text{Cl}_2, \text{Cr}_2$ thì nhân theo đúng chỉ số để không bị sót nguyên tử).
3. Tìm bội chung nhỏ nhất để nhân chéo hệ số sao cho $\sum e_{\text{nhường}} = \sum e_{\text{nhận}}$.
4. Đặt hệ số vào phương trình theo thứ tự: **Nguyên tố đổi số oxi hóa $\rightarrow$ Kim loại / Gốc acid (chất môi trường) $\rightarrow$ Hydrogen $\rightarrow$ Kiểm tra lại bằng tổng số nguyên tử Oxygen hai vế**.

Đặc biệt với phản ứng **tự oxi hóa - khử** (một chất vừa tăng vừa giảm như $\text{Cl}_2 + \text{KOH}$), ta đặt hệ số vào **vế sản phẩm trước** (nơi hai mức oxi hóa đã tách rời nhau), rồi mới cộng dồn ngược lại vế trái!

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cân bằng phản ứng sau bằng phương pháp thăng bằng electron:
$$\text{Fe}_2\text{O}_3 + \text{CO} \xrightarrow{t^\circ} \text{Fe} + \text{CO}_2$$

:::step-walkthrough
::step{number="1" title="Viết hai quá trình nhường và nhận electron"}
- Quá trình oxi hóa: $\text{C}^{+2} \rightarrow \text{C}^{+4} + 2e$.
- Quá trình khử (gom $2$ nguyên tử Fe trong $\text{Fe}_2\text{O}_3$): $2\text{Fe}^{+3} + 6e \rightarrow 2\text{Fe}^0$.
::
::step{number="2" title="Nhân chéo hệ số và kiểm tra nguyên tử O"}
Nhân $3$ cho quá trình của Carbon, nhân $1$ cho quá trình của Iron để cùng trao đổi $6e$:
$$\text{Fe}_2\text{O}_3 + 3\text{CO} \xrightarrow{t^\circ} 2\text{Fe} + 3\text{CO}_2.$$
Kiểm tra O: Vế trái có $3 + 3 = 6$ O; Vế phải có $3 \times 2 = 6$ O (Khớp!).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cân bằng phản ứng chuẩn độ trong môi trường acid:
$$\text{FeSO}_4 + \text{KMnO}_4 + \text{H}_2\text{SO}_4 \rightarrow \text{Fe}_2(\text{SO}_4)_3 + \text{K}_2\text{SO}_4 + \text{MnSO}_4 + \text{H}_2\text{O}$$

:::step-walkthrough
::step{number="1" title="Thăng bằng electron có chú ý hệ số 2 của $\text{Fe}_2(\text{SO}_4)_3$"}
- Quá trình oxi hóa: $2\text{Fe}^{+2} \rightarrow 2\text{Fe}^{+3} + 2e$ (nhân $5$).
- Quá trình khử: $\text{Mn}^{+7} + 5e \rightarrow \text{Mn}^{+2}$ (nhân $2$).
::
::step{number="2" title="Điền hệ số từ chất oxi hóa/khử đến môi trường rồi kiểm chứng O"}
Đặt $10$ trước $\text{FeSO}_4$, $5$ trước $\text{Fe}_2(\text{SO}_4)_3$, $2$ trước $\text{KMnO}_4$, $2$ trước $\text{MnSO}_4$.
- Cân bằng $\text{K}$: $2\text{KMnO}_4 \Rightarrow 1\text{K}_2\text{SO}_4$.
- Đếm tổng gốc $\text{SO}_4^{2-}$ ở vế phải: $5 \times 3 + 1 + 2 = 18$ gốc. Vế trái đã có $10$ gốc trong $\text{FeSO}_4$, nên cần thêm $18 - 10 = 8$ phân tử $\text{H}_2\text{SO}_4$ môi trường.
- Cân bằng $\text{H}$: $8\text{H}_2\text{SO}_4 \Rightarrow 8\text{H}_2\text{O}$.
Phương trình hoàn chỉnh:
$$10\text{FeSO}_4 + 2\text{KMnO}_4 + 8\text{H}_2\text{SO}_4 \rightarrow 5\text{Fe}_2(\text{SO}_4)_3 + \text{K}_2\text{SO}_4 + 2\text{MnSO}_4 + 8\text{H}_2\text{O}.$$
Kiểm tra O hai vế: Trái $= 10(4) + 2(4) + 8(4) = 80$; Phải $= 5(12) + 4 + 2(4) + 8 = 80$ (Khớp hoàn toàn!).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Cân bằng phản ứng tự oxi hóa - khử $\text{Cl}_2 + \text{KOH} \xrightarrow{70^\circ\text{C}} \text{KCl} + \text{KClO}_3 + \text{H}_2\text{O}$"}
Quá trình khử: $\text{Cl}^0 + 1e \rightarrow \text{Cl}^{-1}$ (nhân $5$); Quá trình oxi hóa: $\text{Cl}^0 \rightarrow \text{Cl}^{+5} + 5e$ (nhân $1$). Đặt hệ số vào vế phải trước: $5\text{KCl}$ và $1\text{KClO}_3$, cộng ngược lại vế trái được $3\text{Cl}_2$ và $6\text{KOH}$, tạo $3\text{H}_2\text{O}$. Kiểm tra O: Trái $6$, Phải $3 + 3 = 6$ (Khớp!).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cân bằng hai phương trình phức tạp sau:
1. $\text{FeS}_2 + \text{O}_2 \xrightarrow{t^\circ} \text{Fe}_2\text{O}_3 + \text{SO}_2$
2. $\text{Fe}_x\text{O}_y + \text{HNO}_3 \rightarrow \text{Fe(NO}_3)_3 + \text{NO}\uparrow + \text{H}_2\text{O}$

:::method-compare
::method-tab{title="Góc nhìn 1: Tách số oxi hóa từng nguyên tử rồi cộng gộp"}
Ở (1), trong $\text{FeS}_2$ (iron(II) disulfide), $\text{Fe}$ là $+2$ và $\text{S}$ là $-1$. Cả hai nguyên tố đều tăng số oxi hóa:
- $\text{Fe}^{+2} \rightarrow \text{Fe}^{+3} + 1e$
- $2\text{S}^{-1} \rightarrow 2\text{S}^{+4} + 10e$
Cộng gộp $1\text{ mol FeS}_2$ nhường tổng $1 + 10 = 11e$. Để chẵn cho $\text{Fe}_2\text{O}_3$:
- $2\text{FeS}_2 \rightarrow 2\text{Fe}^{+3} + 4\text{S}^{+4} + 22e$ (nhân $2$).
- $\text{O}_2^0 + 4e \rightarrow 2\text{O}^{-2}$ (nhân $11$).
Phương trình chuẩn: $4\text{FeS}_2 + 11\text{O}_2 \xrightarrow{t^\circ} 2\text{Fe}_2\text{O}_3 + 8\text{SO}_2$.
::
::method-tab{title="Góc nhìn 2: Gom nguyên phân tử trung hòa tổng bằng 0 (cực gọn)"}
Không cần tách riêng từng nguyên tố trong hợp chất khử; coi cả phân tử có tổng số oxi hóa bằng $0$:
- Với $\text{FeS}_2$: $\text{FeS}_2^0 \rightarrow \text{Fe}^{+3} + 2\text{S}^{+4} + 11e$ (tổng điện tích vế phải $+3 + 2(+4) - 11 = 0$, khớp ngay $11e$!). Nhân đôi lên $22e$ ghép với $4e$ của $\text{O}_2$ ra hệ số $4 : 11$.
- Với $\text{Fe}_x\text{O}_y$: đặt tổng số oxi hóa của khối là $0$:
  $$\text{Fe}_x\text{O}_y^0 \rightarrow x\text{Fe}^{+3} + y\text{O}^{-2} + (3x - 2y)e.$$
  Ghép với $\text{N}^{+5} + 3e \rightarrow \text{N}^{+2}$: nhân $3$ vào $\text{Fe}_x\text{O}_y$ và $(3x - 2y)$ vào $\text{NO}$, sau đó đếm $\text{N}$ và $\text{H}$:
  $$3\text{Fe}_x\text{O}_y + (12x - 2y)\text{HNO}_3 \rightarrow 3x\text{Fe(NO}_3)_3 + (3x - 2y)\text{NO} + (6x - y)\text{H}_2\text{O}.$$
Kiểm tra O: Trái $3y + 36x - 6y = 36x - 3y$; Phải $27x + (3x - 2y) + (6x - y) = 36x - 3y$ (Khớp tuyệt đối!).
::
:::

::::

::::problem-type-tab{title="Dạng 3: Định luật bảo toàn electron và quy đổi hỗn hợp" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Định luật bảo toàn electron nói một điều cực giản dị: **Tổng số mol electron chất khử nhường = Tổng số mol electron chất oxi hóa nhận**.

Sức mạnh lớn nhất của định luật này không chỉ là giúp em bỏ qua bước cân bằng phương trình dài dòng, mà là khi kết hợp với **kỹ thuật quy đổi**: giả sử em có một hỗn hợp phức tạp gồm cả kim loại $\text{Fe}$ và cả ba oxide $\text{FeO}, \text{Fe}_2\text{O}_3, \text{Fe}_3\text{O}_4$. Nếu đặt $4$ ẩn thì vô phương giải! Nhưng nếu em tưởng tượng "tháo tung" cả hỗn hợp đó ra thành hai nguyên tố rời là **$x\text{ mol Fe}$** và **$y\text{ mol O}$**, thì bài toán lập tức co gọn lại thành hệ $2$ ẩn cực đơn giản: một phương trình bảo toàn khối lượng ($56x + 16y = m_{\text{hh}}$) và một phương trình bảo toàn electron ($3x = 2y + n_{e\text{ nhận}}$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Hòa tan hoàn toàn $5{,}4\text{ g}$ bột Aluminium ($\text{Al}$) trong dung dịch $\text{HNO}_3$ loãng dư, thu được $V\text{ lít}$ khí $\text{NO}$ (ở đkc, là sản phẩm khử duy nhất của $\text{N}^{+5}$). Tính $V$.

:::step-walkthrough
::step{number="1" title="Tính số mol Al nhường electron"}
$n_{\text{Al}} = \frac{5{,}4}{27} = 0{,}2\text{ mol}$.
Quá trình nhường: $\text{Al}^0 \rightarrow \text{Al}^{+3} + 3e \Rightarrow n_{e\text{ nhường}} = 3 \times 0{,}2 = 0{,}6\text{ mol}$.
::
::step{number="2" title="Bảo toàn electron tìm số mol và thể tích khí NO"}
Quá trình nhận: $\text{N}^{+5} + 3e \rightarrow \text{N}^{+2} (\text{NO})$.
Theo bảo toàn electron: $3n_{\text{NO}} = 0{,}6 \Rightarrow n_{\text{NO}} = 0{,}2\text{ mol}$.
Ở điều kiện chuẩn ($25^\circ\text{C}, 1\text{ bar}$): $V = 0{,}2 \times 24{,}79 = 4{,}958\text{ L}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Hòa tan hoàn toàn $11{,}9\text{ g}$ hỗn hợp X gồm $\text{Al}$ và $\text{Zn}$ trong dung dịch $\text{H}_2\text{SO}_4$ đặc, nóng, dư thu được $9{,}916\text{ L}$ khí $\text{SO}_2$ (ở đkc, sản phẩm khử duy nhất). Tính phần trăm khối lượng mỗi kim loại trong X và khối lượng muối sulfate khan thu được.

:::step-walkthrough
::step{number="1" title="Lập hệ hai ẩn theo khối lượng và bảo toàn electron"}
Số mol $\text{SO}_2 = \frac{9{,}916}{24{,}79} = 0{,}4\text{ mol}$.
Quá trình nhận: $\text{S}^{+6} + 2e \rightarrow \text{S}^{+4}(\text{SO}_2) \Rightarrow n_{e\text{ nhận}} = 2 \times 0{,}4 = 0{,}8\text{ mol}$.
Đặt $n_{\text{Al}} = a$, $n_{\text{Zn}} = b$:
$$\begin{cases} 27a + 65b = 11{,}9 \\ 3a + 2b = 0{,}8 \end{cases} \Rightarrow a = 0{,}2\text{ mol}, \quad b = 0{,}1\text{ mol}.$$
Vậy $\%m_{\text{Al}} = \frac{0{,}2 \times 27}{11{,}9} \times 100\% \approx 45{,}38\%$; $\%m_{\text{Zn}} \approx 54{,}62\%$.
::
::step{number="2" title="Tính khối lượng muối bằng bảo toàn điện tích gốc $\text{SO}_4^{2-}$"}
Mỗi $2\text{ mol}$ electron nhường đi để lại $2+$ điện tích dương trên ion kim loại, cần đúng $1\text{ mol SO}_4^{2-}$ ($M = 96$) để trung hòa tạo muối:
$$n_{\text{SO}_4^{2-}\text{ tạo muối}} = \frac{n_e}{2} = \frac{0{,}8}{2} = 0{,}4\text{ mol}.$$
Suy ra: $m_{\text{muối}} = m_{\text{KL}} + m_{\text{SO}_4^{2-}} = 11{,}9 + 0{,}4 \times 96 = 50{,}3\text{ g}$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Công thức muối nhanh với $\text{HNO}_3$ không sinh $\text{NH}_4\text{NO}_3$"}
Tương tự như muối sulfate, mỗi $1\text{ mol}$ electron nhường đi kéo theo $1\text{ mol NO}_3^-$ ($M = 62$) vào tạo muối nitrate trung hòa: $m_{\text{muối}} = m_{\text{KL}} + 62 \cdot n_e$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Hòa tan hoàn toàn $18{,}4\text{ g}$ hỗn hợp X gồm $\text{Fe}$ và $\text{Fe}_3\text{O}_4$ trong dung dịch $\text{HNO}_3$ đặc, nóng, dư thu được $7{,}437\text{ L}$ khí $\text{NO}_2$ (ở đkc, sản phẩm khử duy nhất). Tính phần trăm khối lượng $\text{Fe}$ trong X, khối lượng muối khan thu được và số mol $\text{HNO}_3$ đã phản ứng.

:::method-compare
::method-tab{title="Góc nhìn 1: Bảo toàn electron theo từng chất riêng lẻ"}
Ta có $n_{\text{NO}_2} = \frac{7{,}437}{24{,}79} = 0{,}3\text{ mol}$ ($n_{e\text{ nhận}} = 0{,}3\text{ mol}$).
Đặt $n_{\text{Fe}} = a$, $n_{\text{Fe}_3\text{O}_4} = b$:
- $\text{Fe}^0 \rightarrow \text{Fe}^{+3} + 3e$ (nhường $3a$).
- $\text{Fe}_3\text{O}_4^0 \rightarrow 3\text{Fe}^{+3} + 4\text{O}^{-2} + 1e$ (nhường $1b$, chú ý không nhầm thành $3b$!).
Giải hệ:
$$\begin{cases} 56a + 232b = 18{,}4 \\ 3a + b = 0{,}3 \end{cases} \Rightarrow a = 0{,}08\text{ mol}, \quad b = 0{,}06\text{ mol}.$$
- $\%m_{\text{Fe}} = \frac{0{,}08 \times 56}{18{,}4} \times 100\% \approx 24{,}35\%$.
- $n_{\text{Fe(NO}_3)_3} = a + 3b = 0{,}26\text{ mol} \Rightarrow m_{\text{muối}} = 0{,}26 \times 242 = 62{,}92\text{ g}$.
- Bảo toàn nguyên tố N: $n_{\text{HNO}_3} = 3n_{\text{Fe(NO}_3)_3} + n_{\text{NO}_2} = 3(0{,}26) + 0{,}3 = 1{,}08\text{ mol}$.
::
::method-tab{title="Góc nhìn 2: Kỹ thuật quy đổi $(\text{Fe}, \text{O})$ siêu gọn"}
Quy đổi $18{,}4\text{ g}$ X thành $x\text{ mol Fe}$ và $y\text{ mol O}$. Trong phản ứng, $\text{Fe}$ lên $+3$ (nhường $3x$), còn $\text{O}$ xuống $-2$ (nhận $2y$) cùng với $\text{NO}_2$ (nhận $0{,}3$):
$$\begin{cases} 56x + 16y = 18{,}4 \\ 3x = 2y + 0{,}3 \end{cases} \Rightarrow x = 0{,}26\text{ mol}, \quad y = 0{,}24\text{ mol}.$$
- Có ngay $n_{\text{Fe(NO}_3)_3} = x = 0{,}26\text{ mol} \Rightarrow m_{\text{muối}} = 62{,}92\text{ g}$ và $n_{\text{HNO}_3} = 3x + 0{,}3 = 1{,}08\text{ mol}$.
- Nếu cần tìm lại từng chất trong bài 2 chất: $n_{\text{Fe}_3\text{O}_4} = \frac{n_{\text{O}}}{4} = \frac{0{,}24}{4} = 0{,}06\text{ mol}$, suy ra $n_{\text{Fe}} = 0{,}26 - 3(0{,}06) = 0{,}08\text{ mol}$. Kỹ thuật này vẫn giải ngon lành kể cả khi X chứa đủ $4$ chất $\text{Fe}, \text{FeO}, \text{Fe}_2\text{O}_3, \text{Fe}_3\text{O}_4$.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Quá trình nối tiếp và chuẩn độ KMnO4" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi một lượng chất trải qua chuỗi biến đổi gồm nhiều bước trung gian (ví dụ: đốt cháy $\text{Fe}$ ngoài không khí thành một mớ hỗn hợp oxit sắt rồi mới đem hòa tan vào acid oxi hóa mạnh), em không cần bận tâm bên trong hỗn hợp trung gian có bao nhiêu phần trăm từng oxit! Vì electron không bao giờ tự mất đi qua các giai đoạn, ta chỉ cần nhìn đúng **điểm xuất phát ban đầu** ($\text{Fe}^0$) và **điểm kết thúc cuối cùng** ($\text{Fe}^{+3}$), cùng toàn bộ các chất nhận electron qua cả chặng đường ($\text{O}_2$ của không khí và sản phẩm khử của acid).

Tương tự, phép **chuẩn độ $\text{Fe}^{2+}$ bằng $\text{KMnO}_4$** trong môi trường $\text{H}_2\text{SO}_4$ loãng (dạng bài rất hay gặp trong đề THPT từ 2025) dựa trên tỷ lệ trao đổi cực gọn: mỗi ion $\text{MnO}_4^-$ nhận $5e$ xuống $\text{Mn}^{2+}$ (không màu), trong khi mỗi ion $\text{Fe}^{2+}$ chỉ nhường $1e$ lên $\text{Fe}^{3+}$, nên tại điểm tương đương (giọt $\text{KMnO}_4$ dư làm dung dịch chuyển sang màu hồng nhạt bền khoảng 20 giây):
$$n_{\text{Fe}^{2+}} = 5 \cdot n_{\text{MnO}_4^-}.$$

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Để xác định nồng độ một dung dịch $\text{FeSO}_4$, người ta lấy $25{,}0\text{ mL}$ dung dịch này, thêm lượng dư dung dịch $\text{H}_2\text{SO}_4$ loãng rồi chuẩn độ bằng dung dịch $\text{KMnO}_4$ $0{,}02\text{ M}$. Khi vừa hết $20{,}0\text{ mL}$ dung dịch $\text{KMnO}_4$ thì dung dịch xuất hiện màu hồng nhạt bền. Tính nồng độ mol của dung dịch $\text{FeSO}_4$.

:::step-walkthrough
::step{number="1" title="Tính số mol $\text{KMnO}_4$ tiêu thụ"}
$$n_{\text{MnO}_4^-} = 0{,}02 \times 0{,}020 = 4 \times 10^{-4}\text{ mol}.$$
::
::step{number="2" title="Áp dụng tỷ lệ chuẩn độ $5:1$ theo bảo toàn electron"}
Do $\text{Fe}^{2+} \rightarrow \text{Fe}^{3+} + 1e$ và $\text{MnO}_4^- + 5e \rightarrow \text{Mn}^{2+}$:
$$n_{\text{Fe}^{2+}} = 5 \cdot n_{\text{MnO}_4^-} = 5 \times 4 \times 10^{-4} = 2 \times 10^{-3}\text{ mol}.$$
Suy ra nồng độ dung dịch $\text{FeSO}_4$: $C_M = \frac{2 \times 10^{-3}}{0{,}025} = 0{,}08\text{ M}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Đốt cháy $11{,}2\text{ g}$ bột $\text{Fe}$ trong không khí một thời gian thu được $13{,}6\text{ g}$ hỗn hợp rắn X (gồm $\text{Fe}$ và các oxide $\text{FeO}, \text{Fe}_2\text{O}_3, \text{Fe}_3\text{O}_4$). Hòa tan hoàn toàn X trong dung dịch $\text{HNO}_3$ loãng dư thu được $V\text{ lít}$ khí $\text{NO}$ (ở đkc, sản phẩm khử duy nhất). Tính $V$.

:::step-walkthrough
::step{number="1" title="Tính số mol Fe ban đầu và số mol nguyên tử O đã kết hợp"}
$n_{\text{Fe}} = \frac{11{,}2}{56} = 0{,}2\text{ mol}$.
Khối lượng tăng thêm chính là lượng oxygen từ không khí: $m_{\text{O}} = 13{,}6 - 11{,}2 = 2{,}4\text{ g} \Rightarrow n_{\text{O}} = \frac{2{,}4}{16} = 0{,}15\text{ mol}$.
::
::step{number="2" title="Bảo toàn electron cho toàn bộ hai giai đoạn"}
Bỏ qua mọi oxit trung gian: đầu hành trình $\text{Fe}^0$ đi thẳng tới cuối hành trình $\text{Fe}^{+3}$ (nhường $3 \times 0{,}2 = 0{,}6\text{ mol } e$). Bên nhận electron gồm nguyên tử $\text{O}$ xuống $-2$ (nhận $2 \times 0{,}15 = 0{,}3\text{ mol } e$) và $\text{N}^{+5}$ xuống $\text{NO}$ (nhận $3n_{\text{NO}}$):
$$0{,}6 = 0{,}3 + 3n_{\text{NO}} \Rightarrow n_{\text{NO}} = 0{,}1\text{ mol}.$$
Vậy $V_{\text{NO}} = 0{,}1 \times 24{,}79 = 2{,}479\text{ L}$.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề cho kim loại $\text{Fe}$ phản ứng xong vẫn còn dư kim loại $\text{Fe}$ không tan thì sao?"}
Khi $\text{Fe}$ dư không tan hết trong $\text{HNO}_3$, muối thu được trong dung dịch chỉ là muối sắt(II) $\text{Fe(NO}_3)_2$ (vì $\text{Fe}$ dư khử $\text{Fe}^{3+}$ về $\text{Fe}^{2+}$). Lúc đó $n_{e\text{ nhường}}$ phải tính theo $2 n_{\text{Fe phản ứng}}$ chứ không phải $3 n_{\text{Fe}}$.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Muối Mohr có công thức $\text{FeSO}_4\cdot(\text{NH}_4)_2\text{SO}_4\cdot 6\text{H}_2\text{O}$ ($M = 392\text{ g/mol}$). Hòa tan hoàn toàn $3{,}92\text{ g}$ một mẫu muối Mohr kỹ thuật vào nước và định mức thành $100{,}0\text{ mL}$ dung dịch X. Lấy $10{,}0\text{ mL}$ dung dịch X, acid hóa bằng $\text{H}_2\text{SO}_4$ loãng dư rồi chuẩn độ bằng dung dịch $\text{KMnO}_4$ $0{,}02\text{ M}$ thì vừa hết $9{,}5\text{ mL}$. Tính độ tinh khiết (% khối lượng muối Mohr) của mẫu trên (giả sử tạp chất không phản ứng với $\text{KMnO}_4$).

:::method-compare
::method-tab{title="Góc nhìn 1: Chuẩn độ 10 mL rồi nhân tỷ lệ pha loãng"}
- Trong $10{,}0\text{ mL}$ dung dịch X đem chuẩn độ:
  $$n_{\text{MnO}_4^-} = 0{,}02 \times 0{,}0095 = 1{,}9 \times 10^{-4}\text{ mol}.$$
- Từ phương trình ion $5\text{Fe}^{2+} + \text{MnO}_4^- + 8\text{H}^+ \rightarrow 5\text{Fe}^{3+} + \text{Mn}^{2+} + 4\text{H}_2\text{O}$:
  $$n_{\text{Fe}^{2+} \text{ (trong 10 mL)}} = 5 \times 1{,}9 \times 10^{-4} = 9{,}5 \times 10^{-4}\text{ mol}.$$
- Quy về cả $100{,}0\text{ mL}$ dung dịch X ban đầu (gấp $10$ lần):
  $$n_{\text{muối Mohr}} = n_{\text{Fe}^{2+} \text{ (100 mL)}} = 9{,}5 \times 10^{-3}\text{ mol}.$$
- Khối lượng muối Mohr tinh khiết là $9{,}5 \times 10^{-3} \times 392 = 3{,}724\text{ g}$, nên độ tinh khiết bằng $\frac{3{,}724}{3{,}92} \times 100\% = 95{,}0\%$.
::
::method-tab{title="Góc nhìn 2: Bảo toàn electron trực tiếp với mẫu quy đổi"}
Nếu đem cả $100{,}0\text{ mL}$ đi chuẩn độ, thể tích $\text{KMnO}_4$ cần dùng là $10 \times 9{,}5 = 95{,}0\text{ mL} = 0{,}095\text{ L}$.
Số mol electron mà $\text{KMnO}_4$ nhận ứng với toàn bộ mẫu:
$$n_e = 5 \times (0{,}02 \times 0{,}095) = 0{,}0095\text{ mol}.$$
Vì mỗi $1\text{ mol}$ muối Mohr chỉ có đúng $1\text{ mol Fe}^{2+}$ nhường $1\text{ mol } e$, nên số mol muối Mohr tinh khiết bằng ngay $0{,}0095\text{ mol}$. Trong khi đó $3{,}92\text{ g}$ mẫu nếu tinh khiết $100\%$ tương ứng với $\frac{3{,}92}{392} = 0{,}0100\text{ mol}$.
Chia thẳng hai số mol cho kết quả tức thì: $\frac{0{,}0095}{0{,}0100} = 95\%$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Để tránh mất điểm đáng tiếc ở các câu Đúng/Sai và trả lời ngắn của Chương 4, em hãy lưu ý 4 tình huống hay gặp nhất dưới đây.

::trap-alert{title="Vướng 1: Ngược tên 'chất khử' và 'bị khử', hoặc nhầm vai trò acid môi trường"}
Hãy nhớ câu ngắn: **Khử cho (bị oxi hóa), O nhận (bị khử)**. Khi xét vai trò trong $\text{Cu} + 4\text{HNO}_3 \rightarrow \text{Cu(NO}_3)_2 + 2\text{NO}_2 + 2\text{H}_2\text{O}$, chỉ có $2$ phân tử $\text{HNO}_3$ đóng vai trò chất oxi hóa (tạo $\text{NO}_2$), $2$ phân tử còn lại chỉ là môi trường tạo muối nên tỷ lệ $\text{HNO}_3$ bị khử là $50\%$, không phải $100\%$.
::

::trap-alert{title="Vướng 2: Quên Al, Fe, Cr bị thụ động hóa trong $\text{HNO}_3$ và $\text{H}_2\text{SO}_4$ đặc nguội"}
Nếu đề mô tả "cho dây sắt hoặc lá nhôm vào dung dịch $\text{HNO}_3$ đặc nguội thấy khí nâu đỏ thoát ra mạnh", phát biểu đó **Sai** vì Al, Fe và Cr tạo lớp màng oxide bền bảo vệ nên thụ động hóa trong hai acid đặc nguội này (phải đun nóng mới phản ứng).
::

::trap-alert{title="Vướng 3: Quên rút gọn hệ số tối giản hoặc đọc nhầm tổng hệ số ở Phần III"}
Ở câu trả lời ngắn hỏi "tổng hệ số tối giản", hãy kiểm tra xem tất cả các hệ số có chia hết cho $2$ hay không (ví dụ $2\text{FeS}_2 + \frac{11}{2}\text{O}_2$ phải quy đồng số nguyên thành $4, 11, 2, 8$; ngược lại tránh để $4\text{KMnO}_4 + 20\text{FeSO}_4$ mà quên chia đôi về $2, 10$). Đồng thời đọc kỹ xem đề hỏi tổng hệ số **chất tham gia** (vế trái), **sản phẩm** (vế phải) hay **tất cả các chất trong phương trình**.
::

::trap-alert{title="Vướng 4: Bỏ quên $\text{NH}_4\text{NO}_3$ khi Mg, Al, Zn tác dụng với $\text{HNO}_3$ loãng"}
Các kim loại mạnh như $\text{Mg, Al, Zn}$ có thể khử $\text{N}^{+5}$ xuống mức thấp nhất là $\text{NH}_4\text{NO}_3$ nằm lại trong dung dịch. Chỉ khi đề ghi rõ "(là sản phẩm khử duy nhất)" thì em mới tính $n_e$ theo khí thoát ra; nếu đề không ghi câu đó, nhớ kiểm tra xem có $\text{NH}_4\text{NO}_3$ bằng cách tính thử khối lượng muối hoặc đối chiếu dữ kiện dung dịch $\text{NaOH}$ đun nóng có khí $\text{NH}_3$ bay ra hay không.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác, hỗ trợ ký hiệu số oxi hóa và thiết kế ngân hàng câu hỏi cho Chương 4 Hóa học 10:

### Mẫu trình bày nội dung tối ưu cho chủ đề

1. **Màu hóa trực quan hai nửa phản ứng (Dual-color Electron Flow).** Thống nhất 2 màu ngữ nghĩa: cam/đỏ cho chất khử tăng số oxi hóa và xanh lam cho chất oxi hóa giảm số oxi hóa.
2. **Bảng 4 cột cân bằng chuẩn có bước "Kiểm chứng nguyên tử Oxygen".** Luôn khép lại ví dụ cân bằng bằng một dòng kiểm tra độc lập số nguyên tử O hai vế để rèn phản xạ tự soát lỗi.
3. **Thang số oxi hóa (Oxidation State Ladder)** cho N ($-3 \dots +5$), S ($-2 \dots +6$), Cl ($-1 \dots +7$), Fe ($0, +2, +8/3, +3$), Mn ($0 \dots +7$) để nhận ra ngay tính khử, tính oxi hóa hay lưỡng tính oxi hóa-khử.
4. **Hộp công thức giải nhanh kèm điều kiện kích hoạt.** Luôn gắn nhãn điều kiện cho công thức $m_{\text{muối}} = m_{\text{KL}} + 62n_e$ (không có $\text{NH}_4\text{NO}_3$ và tạo muối trung hòa).

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:** `ComarkMarkdownRenderer` (bảng quy tắc số oxi hóa, `::trap-alert`), `StemMarkdownRenderer.tsx` (hệ phương trình `\begin{cases}...\end{cases}`), `BalanceScaleManipulative` (cân bằng tổng e nhường và nhận), `LogicTileSorterManipulative` (phân loại chất chỉ có tính khử / chỉ có tính oxi hóa / vừa oxi hóa vừa khử).
- **Cần xây mới hoặc nâng cấp:**
  - **P0 (Nâng cấp `StemMarkdownRenderer.tsx`):** Hỗ trợ `\overset{+5}{\text{N}}`, `\underset`, `\xrightarrow[dưới]{trên}`, `\uparrow`, `\downarrow` và `\ce{...}` để đặt số oxi hóa thẳng trên đầu nguyên tố.
  - **P0 (`chem-redox-balance`):** Vẽ mũi tên cầu nối chuyển electron kèm chế độ xem từng bước cân bằng (1 $\rightarrow$ 4).
  - **P1 (`chem-ox-ladder`):** Thang số oxi hóa tương tác dùng chung cho Chương 4, Chương 7 lớp 10 và Chương 2 lớp 11 (N, S).
  - **P1 (`RedoxBalancerLab`):** Lab tương tác điền hệ số và kiểm tra cân bằng nguyên tử + điện tích tức thì.

````markdown
```chem-redox-balance
{
  "title": "Cân bằng phản ứng Cu với HNO3 đặc nóng",
  "reactants": [
    { "coeff": 1, "formula": "Cu", "oxHighlights": [{ "atom": "Cu", "state": "0", "role": "reductant" }] },
    { "coeff": 4, "formula": "HNO3", "oxHighlights": [{ "atom": "N", "state": "+5", "role": "oxidant" }] }
  ],
  "condition": "t°",
  "products": [
    { "coeff": 1, "formula": "Cu(NO3)2", "oxHighlights": [{ "atom": "Cu", "state": "+2", "role": "reductant" }] },
    { "coeff": 2, "formula": "NO2↑", "oxHighlights": [{ "atom": "N", "state": "+4", "role": "oxidant" }] },
    { "coeff": 2, "formula": "H2O" }
  ],
  "halfReactions": [
    { "factor": 1, "equation": "Cu(0) -> Cu(+2) + 2e", "label": "Quá trình oxi hóa" },
    { "factor": 2, "equation": "N(+5) + 1e -> N(+4)", "label": "Quá trình khử" }
  ]
}
```
````

### Liên kết đề thi và khung sinh bài tập tương tự

| Kỳ thi | Tỷ trọng dự kiến | Dạng câu hỏi đặc trưng |
| --- | --- | --- |
| **THPT Quốc gia (từ 2025)** | 1 câu lý thuyết/cân bằng trực tiếp + 2 đến 3 câu Phần II/III tích hợp chuẩn độ $\text{KMnO}_4$, ăn mòn kim loại, pin điện hóa, luyện kim | Cân bằng phản ứng điều chế/xử lý khí thải, tính nồng độ $\text{FeSO}_4$ qua chuẩn độ $\text{KMnO}_4$, bài toán bảo toàn electron thực tiễn |
| **ĐGNL ĐHQG Hà Nội (HSA)** | 2 đến 3 câu | Phản ứng oxi hóa - khử trong đời sống (túi khí $\text{NaN}_3$, pháo hoa), cân bằng phương trình phức tạp tính tỷ lệ $a:b$ và tính lượng khí thải |
| **ĐGNL ĐHQG TP.HCM (V-ACT)** | 1 đến 2 câu | Đọc thí nghiệm chuẩn độ đo hàm lượng vitamin C hoặc $\text{H}_2\text{O}_2$ bằng $\text{KMnO}_4$ |
| **ĐGTD ĐH Bách Khoa HN (TSA)** | 1 đến 2 câu | Đánh giá dữ liệu thực nghiệm thứ tự phản ứng oxi hóa - khử hoặc tính hiệu suất đốt quặng pyrite ($\text{FeS}_2$) |

- **Khung sinh bài tập tương tự:**
  1. **Template cân bằng chấm tổng hệ số:** Kho 40 phản ứng (cơ bản, môi trường, tự oxi hóa - khử, phức tạp nhiều nguyên tố), hoán đổi câu hỏi tổng hệ số toàn phương trình, tỷ lệ chất khử : chất oxi hóa hoặc tỷ lệ acid môi trường.
  2. **Template quy đổi sắt + oxide sắt với acid oxi hóa mạnh:** Tham số hóa `m_ran`, loại khí (`NO`, `NO2`, `SO2`), thể tích đkc ($24{,}79\text{ L/mol}$).
  3. **Template chuẩn độ $\text{KMnO}_4$ / $\text{K}_2\text{Cr}_2\text{O}_7$:** Tham số hóa thể tích mẫu $\text{FeSO}_4$ hoặc muối Mohr, lặp 3 lần lấy trung bình, tính % tinh khiết mẫu.

### Điểm mù kỹ thuật cần lưu ý

1. **Bán phản ứng ion - electron trong môi trường $\text{H}^+$ và $\text{OH}^-$.** Đưa mục mở rộng viết $\text{MnO}_4^- + 8\text{H}^+ + 5e \rightarrow \text{Mn}^{2+} + 4\text{H}_2\text{O}$ giúp học sinh hiểu ngay bản chất chuẩn độ và nối sang Hóa 11, 12.
2. **Phản ứng oxi hóa - khử hữu cơ có số oxi hóa phân số của Carbon.** Đưa sẵn ví dụ ethanol/ethanal để học sinh không lúng túng khi sang lớp 11 gặp phản ứng alkene hoặc arene với $\text{KMnO}_4$.
3. **An toàn thí nghiệm với $\text{HNO}_3$ đặc ($\text{NO}_2$), $\text{H}_2\text{SO}_4$ đặc và $\text{KMnO}_4$.** Cần ghi chú bắt buộc làm trong tủ hút và đậy bông tẩm $\text{NaOH}$ hấp thụ khí độc.
4. **Lý do dùng $\text{H}_2\text{SO}_4$ thay $\text{HCl}$ hay $\text{HNO}_3$ khi chuẩn độ $\text{KMnO}_4$.** Không dùng $\text{HCl}$ vì $\text{Cl}^-$ bị $\text{MnO}_4^-$ oxi hóa tạo $\text{Cl}_2$; không dùng $\text{HNO}_3$ vì $\text{HNO}_3$ tự oxi hóa $\text{Fe}^{2+}$.
5. **Ngắt dòng phương trình dài trên màn hình 375px.** Hỗ trợ ngắt dòng thông minh tại mũi tên $\rightarrow$ hoặc cuộn ngang mượt mà để không co nhỏ chữ làm mất đọc số oxi hóa phía trên.
