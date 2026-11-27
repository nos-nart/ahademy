---
topicId: "math-10-ch06-dai-so-to-hop-va-xac-suat-co-dien"
subject: "math"
grade: 10
chapterNumber: 6
title: "Đại số tổ hợp và xác suất cổ điển"
gdpt2018Textbooks:
  kntt: "Toán 10, Tập 2, Chương VIII: Đại số tổ hợp (Bài 23, 24, 25) và Chương IX: Tính xác suất theo định nghĩa cổ điển (Bài 26, 27)"
  ctst: "Toán 10, Tập 2, Chương VIII: Đại số tổ hợp (Bài 1, 2, 3) và Chương X: Xác suất (Bài 1, 2)"
  cd: "Toán 10, Tập 2, Chương V: Đại số tổ hợp (Bài 1, 2, 3, 4) và Chương VI: Một số yếu tố thống kê và xác suất (Bài 4, 5)"
examWeight:
  thptNational: "1 đến 2 câu mức TH/VD/VDC về bài toán đếm tổ hợp và xác suất cổ điển (đặc biệt ở Phần III Trả lời ngắn và làm nền bắt buộc để tính xác suất có điều kiện ở Toán 12)"
  dgnl: "2 đến 3 câu trọng tâm trong HSA, V-ACT, TSA (đếm số tự nhiên, xếp chỗ, chọn đồ vật, xác suất trò chơi và hình học tổ hợp)"
  schoolTests: "35% đến 45% đề kiểm tra cuối kỳ 2 lớp 10"
estimatedStudyHours:
  core: 16
  mastery: 28
prerequisites:
  - "math-10-ch01-menh-de-va-tap-hop"
  - "Khái niệm biến cố và xác suất thực nghiệm ở Toán 8 và Toán 9"
unlocks:
  - "math-10-ch08-chuyen-de-nhi-thuc-newton"
  - "math-11-cac-quy-tac-tinh-xac-suat"
  - "math-12-xac-suat-co-dieu-kien-va-bayes"
---

# Chương 6: Đại số tổ hợp và xác suất cổ điển

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nhiều bạn vừa nhìn thấy $P_n, A_n^k, C_n^k$ là đã sợ "đếm thiếu" hoặc "đếm trùng". Nhưng tin vui là toàn bộ Đại số tổ hợp không phải một rừng công thức rời rạc; tất cả chỉ mọc lên từ **đúng hai động tác rất tự nhiên** mà em vẫn dùng hằng ngày:
- **Quy tắc cộng** khi em chọn một phương án trong nhiều nhánh tách biệt ("hoặc đi xe buýt, hoặc đi xe đạp").
- **Quy tắc nhân** khi em hoàn thành một công việc qua nhiều bước nối tiếp ("chọn áo trước rồi mới chọn quần, phải làm đủ cả hai bước").

Còn ba ký hiệu $P_n, A_n^k, C_n^k$ chỉ là lối viết tắt cho câu chuyện quen thuộc ở lớp học:
- Em chọn $3$ bạn trong tổ để **cùng đi trực nhật**: An, Bình, Chi hay Chi, Bình, An thì vẫn là một nhóm trực nhật như nhau, nên thứ tự không làm ra kết quả mới $\to$ **Tổ hợp $C_n^3$**.
- Em chọn $3$ bạn đó để **giữ 3 chức vụ khác nhau** (Lớp trưởng, Lớp phó, Thủ quỹ): An làm Lớp trưởng khác hẳn Bình làm Lớp trưởng, nên đổi thứ tự là tạo ra một phương án mới $\to$ **Chỉnh hợp $A_n^3$**.
- Em xếp **cả tổ** đứng thành một hàng dọc chụp ảnh (dùng hết tất cả mọi người và có thứ tự trước sau) $\to$ **Hoán vị $P_n$**.

Khi sang **Xác suất cổ điển**, bản chất thậm chí còn gọn hơn: em chỉ giải bài toán đếm hai lần, một lần cho toàn bộ không gian mẫu $n(\Omega)$ và một lần cho biến cố thuận lợi $n(A)$, rồi lấy thương $P(A) = \frac{n(A)}{n(\Omega)}$.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều dạy cụm kiến thức này ở Học kỳ 2 (Tập 2), chỉ khác cách sắp xếp bài và tách chương:

- **Kết nối tri thức (KNTT):** Chương VIII (Đại số tổ hợp: Bài 23, 24, 25) và Chương IX (Xác suất cổ điển: Bài 26, 27). Gộp Hoán vị, Chỉnh hợp và Tổ hợp trong cùng Bài 24 để đối chiếu trực tiếp.
- **Chân trời sáng tạo (CTST):** Chương VIII (Đại số tổ hợp: Bài 1, 2, 3) và Chương X (Xác suất: Bài 1, 2), nằm cách nhau qua Chương IX Tọa độ $Oxy$.
- **Cánh diều (CD):** Chương V (Đại số tổ hợp: 4 bài, tách riêng Hoán vị - Chỉnh hợp ở Bài 2 và Tổ hợp ở Bài 3, nhấn mạnh Sơ đồ hình cây ngay từ tên Bài 1) và Chương VI (Bài 4, 5 về Xác suất).
- **Giới hạn chung của Nhị thức Newton chuẩn:** Cả ba bộ sách chuẩn chỉ dạy khai triển $(a + b)^4$ và $(a + b)^5$; công thức tổng quát với $n$ bất kỳ được chuyển sang Chuyên đề học tập 2 (File 08).
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Ở mỗi tab bên dưới, em hãy nắm chắc nguyên tắc phân chia không trùng lặp ở phần gốc vấn đề trước, rồi thử tự đếm nháp ở ba ví dụ tăng dần độ khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Quy tắc đếm và bài toán lập số tự nhiên" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi lập một số tự nhiên có $k$ chữ số từ tập chữ số cho trước, sai lầm hay gặp nhất là chọn từ trái sang phải một cách máy móc rồi bỗng dưng kẹt lại ở chữ số cuối cùng! Tư duy đúng là **luôn phục vụ vị trí khó tính nhất trước** (vị trí có nhiều điều kiện ràng buộc nhất):
- Chữ số hàng đầu tiên $a_1$ không được bằng $0$.
- Chữ số hàng đơn vị quyết định tính chẵn/lẻ hoặc chia hết cho $2, 5$.

Điều gì xảy ra nếu tập chữ số **có chứa số $0$** và đề lại đòi hỏi số đó chia hết cho $2$ hoặc $5$ với **các chữ số khác nhau**? Lúc này chữ số đầu ($a_1 \neq 0$) và chữ số cuối (muốn nhận $0$) bị đụng nhau ở số $0$! Nếu chữ số cuối đã lấy số $0$ thì $a_1$ tha hồ chọn trong tất cả chữ số còn lại; nhưng nếu chữ số cuối lấy số chẵn khác $0$ thì $a_1$ vẫn phải né thêm số $0$. Vì số cách chọn $a_1$ thay đổi tùy theo việc cuối có bằng $0$ hay không, em **bắt buộc tách hai trường hợp rời nhau** rồi dùng quy tắc cộng.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Từ tập chữ số $E = \{1; 2; 3; 4; 5\}$, có thể lập được bao nhiêu số tự nhiên lẻ gồm $3$ chữ số đôi một khác nhau?

:::step-walkthrough
::step{number="1" title="Chọn chữ số hàng đơn vị (vị trí khó tính nhất) trước"}
Gọi số cần lập có dạng $\overline{abc}$ ($a, b, c \in E$ đôi một khác nhau).
Để số lẻ, chữ số $c$ phải thuộc $\{1; 3; 5\}$, nên $c$ có $3$ cách chọn.
::
::step{number="2" title="Chọn tiếp hai vị trí còn lại theo quy tắc nhân"}
Tập $E$ không có số $0$, nên sau khi chọn $c$:
- Chữ số $a$ chọn từ $4$ chữ số còn lại: $4$ cách.
- Chữ số $b$ chọn từ $3$ chữ số còn lại: $3$ cách.
Theo quy tắc nhân, có $3 \cdot 4 \cdot 3 = 36$ số tự nhiên thỏa mãn.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Từ tập chữ số $E = \{0; 1; 2; 3; 4; 5\}$, có thể lập được bao nhiêu số tự nhiên chẵn gồm $4$ chữ số đôi một khác nhau?

:::step-walkthrough
::step{number="1" title="Tách hai trường hợp rời nhau ở chữ số cuối d"}
Gọi số có dạng $\overline{abcd}$ ($a \neq 0$, các chữ số đôi một khác nhau).
- **Trường hợp 1 ($d = 0$):** $d$ có $1$ cách chọn. Khi đó số $0$ đã được dùng ở cuối nên $a$ không còn sợ vướng số $0$ nữa: $a$ có $5$ cách chọn (từ $\{1; 2; 3; 4; 5\}$), $b$ có $4$ cách, $c$ có $3$ cách. Có $1 \cdot 5 \cdot 4 \cdot 3 = 60$ số.
- **Trường hợp 2 ($d \in \{2; 4\}$):** $d$ có $2$ cách chọn. Khi đó số $0$ vẫn còn trong tập nên $a$ phải né cả $0$ lẫn $d$: $a$ chỉ còn $4$ cách chọn; sau đó $b$ được phép chọn số $0$ nên vẫn có $4$ cách, $c$ có $3$ cách. Có $2 \cdot 4 \cdot 4 \cdot 3 = 96$ số.
::
::step{number="2" title="Cộng hai trường hợp rời nhau"}
Tổng số thỏa mãn là $60 + 96 = 156$ số.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Thử đếm bằng cách lấy tất cả các số rồi trừ số lẻ"}
Tổng các số có 4 chữ số khác nhau từ $E$: $a$ có $5$ cách, $(b, c, d)$ có $A_5^3 = 60$ cách, tổng $5 \cdot 60 = 300$ số.
Số các số lẻ ($d \in \{1; 3; 5\}$ có $3$ cách, $a \neq 0, d$ có $4$ cách, $b$ có $4$, $c$ có $3$): $3 \cdot 4 \cdot 4 \cdot 3 = 144$ số.
Lấy $300 - 144 = 156$ số chẵn. Hai cách khớp tuyệt đối!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Từ tập chữ số $E = \{0; 1; 2; 3; 4; 5\}$, lập được bao nhiêu số tự nhiên gồm $3$ chữ số đôi một khác nhau và **chia hết cho $3$**?

:::method-compare
::method-tab{title="Góc nhìn 1: Phân lớp theo số dư chia 3 rồi chọn bộ 3 chữ số"}
Một số chia hết cho $3$ khi tổng $3$ chữ số của nó chia hết cho $3$. Chia tập $E$ thành 3 nhóm theo số dư khi chia cho $3$:
- Nhóm $R_0 = \{0; 3\}$ (chia hết cho $3$).
- Nhóm $R_1 = \{1; 4\}$ (chia $3$ dư $1$).
- Nhóm $R_2 = \{2; 5\}$ (chia $3$ dư $2$).
Để tổng $3$ chữ số khác nhau chia hết cho $3$, chỉ có đúng hai kiểu ghép bộ $3$ phần tử:
1. Lấy cả $3$ chữ số ở cùng một nhóm: không thể xảy ra vì mỗi nhóm chỉ có $2$ phần tử!
2. Lấy mỗi nhóm đúng $1$ chữ số (dư $0 + 1 + 2 = 3 \equiv 0 \pmod 3$).
Số bộ $3$ chữ số khác nhau thỏa mãn là $2 \cdot 2 \cdot 2 = 8$ bộ.
::
::method-tab{title="Góc nhìn 2: Tách bộ có số 0 và bộ không có số 0 để hoán vị"}
Trong $8$ bộ thu được ở trên, chia theo việc có lấy chữ số $0$ ở nhóm $R_0$ hay không:
- **Nếu chọn chữ số $0$** từ $R_0$ ($1$ cách) và chọn $1$ số từ $R_1$, $1$ số từ $R_2$: có $1 \cdot 2 \cdot 2 = 4$ bộ. Với mỗi bộ có chứa số $0$, hàng trăm $a$ có $2$ cách (khác $0$), hai chữ số sau có $2!$ cách, tạo ra $4 \cdot (2 \cdot 2!) = 16$ số.
- **Nếu chọn chữ số $3$** từ $R_0$ ($1$ cách) và chọn $1$ số từ $R_1$, $1$ số từ $R_2$: có $1 \cdot 2 \cdot 2 = 4$ bộ không chứa số $0$. Mỗi bộ hoán vị tự do cho $3! = 6$ số, tạo ra $4 \cdot 6 = 24$ số.
Tổng cộng lập được $16 + 24 = 40$ số chia hết cho $3$.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Hoán vị, Chỉnh hợp, Tổ hợp và kỹ thuật xếp chỗ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Một đội học sinh có $n$ bạn. Nếu em chỉ **bốc một nhóm $k$ bạn** (không phân công chức vụ hay thứ tự), đó là $C_n^k$. Nếu em bốc $k$ bạn rồi **xếp vào $k$ ghế đánh số**, đó là $A_n^k = k!\,C_n^k$.

Với hai bài toán xếp chỗ kinh điển, đừng nhớ vẹt công thức mà hãy nhớ **hình ảnh động**:
1. **Nhóm người muốn ngồi cạnh nhau (Kỹ thuật cột dính):** Buộc chặt cả nhóm đó thành **một khối duy nhất**, xếp khối đó cùng những người còn lại thành một hàng, rồi mở dây cột ra để những người bên trong khối **tự hoán vị nội bộ** với nhau.
2. **Nhóm người không được ngồi cạnh nhau (Kỹ thuật vách ngăn):** Xếp những người còn lại thành hàng trước để tạo thành **các khe trống ở giữa và hai đầu** ($m$ người tạo ra $m + 1$ khe trống). Sau đó đặt từng người cần tách rời vào các khe trống khác nhau thì không bao giờ họ chạm mặt nhau được.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Một hộp có $6$ bi đỏ và $5$ bi xanh. Lấy ngẫu nhiên $4$ viên bi. Có bao nhiêu cách lấy được đúng $2$ bi đỏ và $2$ bi xanh?

:::step-walkthrough
::step{number="1" title="Xác định hành động chọn không phân biệt thứ tự"}
Lấy $2$ bi đỏ từ $6$ bi đỏ (không phân biệt thứ tự lấy trước hay sau) có $C_6^2 = 15$ cách.
Lấy $2$ bi xanh từ $5$ bi xanh có $C_5^2 = 10$ cách.
::
::step{number="2" title="Nhân hai công đoạn nối tiếp"}
Vì cần đủ cả $2$ bi đỏ và $2$ bi xanh, theo quy tắc nhân có $15 \cdot 10 = 150$ cách lấy.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Xếp $5$ bạn nam và $3$ bạn nữ ngồi thành một hàng ngang.
a) Có bao nhiêu cách xếp sao cho $3$ bạn nữ luôn ngồi cạnh nhau?
b) Có bao nhiêu cách xếp sao cho không có hai bạn nữ nào ngồi cạnh nhau?

:::step-walkthrough
::step{number="1" title="Câu a: Dùng kỹ thuật cột dính 3 bạn nữ thành một khối"}
Coi $3$ bạn nữ như $1$ khối lớn, đem xếp cùng $5$ bạn nam (tổng cộng $6$ phần tử) có $6! = 720$ cách.
Hoán vị nội bộ $3$ bạn nữ trong khối có $3! = 6$ cách.
Tổng số cách xếp là $6! \cdot 3! = 720 \cdot 6 = 4320$ cách.
::
::step{number="2" title="Câu b: Dùng kỹ thuật vách ngăn cho 3 bạn nữ"}
Xếp $5$ bạn nam thành hàng ngang trước có $5! = 120$ cách.
$5$ bạn nam tạo ra $5 + 1 = 6$ khe trống (4 khe ở giữa và 2 khe ở hai đầu).
Chọn $3$ khe trong $6$ khe đó và xếp $3$ bạn nữ có thứ tự vào (tức $A_6^3$ cách).
Tổng số cách là $5! \cdot A_6^3 = 120 \cdot 120 = 14\,400$ cách.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao câu b không lấy 8! trừ đi câu a (4320)?"}
Vì biến cố đối của "không có hai nữ nào kề nhau" không phải là "cả 3 nữ cùng kề nhau", mà còn có trường hợp "đúng 2 nữ kề nhau và 1 nữ đứng tách riêng". Nếu lấy $8! - 4320$ là bỏ sót trường hợp 2 nữ kề nhau!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một tổ có $6$ học sinh nam và $5$ học sinh nữ. Cần chọn ra một đội tình nguyện gồm $5$ học sinh sao cho trong đội có **ít nhất $1$ học sinh nữ** và **ít nhất $2$ học sinh nam**. Hỏi có bao nhiêu cách chọn?

:::method-compare
::method-tab{title="Góc nhìn 1: Chia các trường hợp rời nhau theo (Nam; Nữ)"}
Đội $5$ người cần số nữ $\ge 1$ và số nam $\ge 2$, nên chỉ có ba cơ cấu rời nhau:
- **3 nam, 2 nữ:** $C_6^3 \cdot C_5^2 = 20 \cdot 10 = 200$ cách.
- **2 nam, 3 nữ:** $C_6^2 \cdot C_5^3 = 15 \cdot 10 = 150$ cách.
- **4 nam, 1 nữ:** $C_6^4 \cdot C_5^1 = 15 \cdot 5 = 75$ cách.
(Không có trường hợp 5 nam vì thiếu nữ, và không có 1 nam 4 nữ hay 0 nam 5 nữ vì thiếu nam).
Tổng cộng: $200 + 150 + 75 = 425$ cách.
::
::method-tab{title="Góc nhìn 2: Dùng phần bù để kiểm chứng chéo tránh bẫy đếm lặp"}
Tổng số cách chọn bừa $5$ người từ $11$ học sinh là $C_{11}^5 = 462$ cách.
Các cách **vi phạm** yêu cầu gồm:
- Toàn nam ($5$ nam, $0$ nữ): $C_6^5 = 6$ cách.
- Toàn nữ ($0$ nam, $5$ nữ): $C_5^5 = 1$ cách.
- Chỉ có $1$ nam và $4$ nữ: $C_6^1 \cdot C_5^4 = 6 \cdot 5 = 30$ cách.
Số cách hợp lệ là $462 - (6 + 1 + 30) = 425$ cách. (Cảnh giác: tuyệt đối không làm kiểu $C_5^1 \cdot C_6^2 \cdot C_8^2$ vì sẽ đếm lặp cực nặng!).
::
:::

::::

::::problem-type-tab{title="Dạng 3: Hình học tổ hợp và Nhị thức Newton chuẩn" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trong **Hình học tổ hợp**, mỗi hình hình học được xác định duy nhất bởi một tập các điểm (đoạn thẳng cần $2$ điểm, tam giác cần $3$ điểm không thẳng hàng, hình chữ nhật nội tiếp đa giác đều $2n$ đỉnh cần $2$ đường chéo đi qua tâm). Vì các điểm trong cùng một tam giác không phân biệt thứ tự gọi tên, ta dùng tổ hợp $C_n^k$ rồi **trừ bớt các bộ điểm suy biến thẳng hàng**. Riêng khi đếm đường thẳng từ $n$ điểm có $m$ điểm thẳng hàng, hãy nhớ trừ đi $C_m^2$ đoạn thẳng trùng nhau nhưng phải **cộng lại $+1$** chính đường thẳng đi qua $m$ điểm đó!

Với **Nhị thức Newton** ở SGK chuẩn Toán 10 ($n = 4$ và $n = 5$), dùng ngay hàng thứ $4$ (`1 - 4 - 6 - 4 - 1`) và hàng thứ $5$ (`1 - 5 - 10 - 10 - 5 - 1`) của tam giác Pascal để khai triển cực nhanh, luôn đóng ngoặc cẩn thận cả dấu âm của số hạng thứ hai (như $(-2)^k$).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Khai triển biểu thức $(2x - 1)^4$ và tính tổng tất cả các hệ số thu được trong khai triển đó.

:::step-walkthrough
::step{number="1" title="Áp dụng dãy hệ số Pascal hàng 4: 1, 4, 6, 4, 1"}
$$(2x - 1)^4 = 1\cdot(2x)^4 + 4\cdot(2x)^3(-1)^1 + 6\cdot(2x)^2(-1)^2 + 4\cdot(2x)^1(-1)^3 + 1\cdot(-1)^4$$
$$= 16x^4 - 32x^3 + 24x^2 - 8x + 1.$$
::
::step{number="2" title="Tính tổng hệ số bằng công thức trực tiếp hoặc thay x = 1"}
Cộng trực tiếp các hệ số: $16 - 32 + 24 - 8 + 1 = 1$.
Hoặc thay $x = 1$ vào biểu thức gốc: $(2(1) - 1)^4 = 1^4 = 1$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trên mặt phẳng cho $12$ điểm phân biệt, trong đó có đúng $4$ điểm cùng nằm trên một đường thẳng $d$, ngoài ra không có $3$ điểm nào khác thẳng hàng. Hỏi từ $12$ điểm đã cho lập được bao nhiêu đường thẳng phân biệt và bao nhiêu tam giác?

:::step-walkthrough
::step{number="1" title="Đếm số đường thẳng phân biệt (nhớ cộng lại +1)"}
Cứ $2$ điểm nối thành $1$ đường thẳng, nhưng $4$ điểm trên đường thẳng $d$ chỉ tạo ra **đúng $1$** đường thẳng $d$ thay vì $C_4^2 = 6$ đường.
Vậy số đường thẳng phân biệt là:
$$C_{12}^2 - C_4^2 + 1 = 66 - 6 + 1 = 61\text{ đường thẳng}.$$
::
::step{number="2" title="Đếm số tam giác (không cần cộng 1 vì 3 điểm thẳng hàng không tạo tam giác)"}
Số tam giác là số bộ $3$ điểm trừ đi các bộ $3$ điểm lấy từ $4$ điểm thẳng hàng:
$$C_{12}^3 - C_4^3 = 220 - 4 = 216\text{ tam giác}.$$
::
:::

::spoiler{title="Tự kiểm tra nhanh: Thử đếm tam giác bằng cách chia theo số đỉnh lấy từ đường d"}
- 3 đỉnh ngoài $d$: $C_8^3 = 56$.
- 2 đỉnh ngoài $d$, 1 đỉnh trên $d$: $C_8^2 \cdot C_4^1 = 28 \cdot 4 = 112$.
- 1 đỉnh ngoài $d$, 2 đỉnh trên $d$: $C_8^1 \cdot C_4^2 = 8 \cdot 6 = 48$.
Tổng: $56 + 112 + 48 = 216$ tam giác. Khớp 100%!
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho đa giác đều $12$ đỉnh nội tiếp đường tròn tâm $O$. Chọn ngẫu nhiên $3$ đỉnh từ $12$ đỉnh của đa giác. Tính số tam giác **tù** và số tam giác **nhọn** tạo được từ $3$ đỉnh của đa giác đều đó.

:::method-compare
::method-tab{title="Góc nhìn 1: Phân loại theo góc nội tiếp chắn nửa đường tròn"}
Đa giác đều $12$ đỉnh nội tiếp đường tròn tâm $O$ có tổng cộng $C_{12}^3 = 220$ tam giác và $\frac{12}{2} = 6$ đường chéo đi qua tâm $O$ (đường kính).
- **Tam giác vuông:** Góc nội tiếp chắn nửa đường tròn bằng $90^\circ$. Chọn $1$ đường kính ($6$ cách) và $1$ trong $10$ đỉnh còn lại ($10$ cách), có $6 \cdot 10 = 60$ tam giác vuông.
- **Tam giác tù:** Một tam giác nội tiếp là tam giác tù khi và chỉ khi cả $3$ đỉnh của nó nằm gọn trên **cùng một nửa đường tròn mở** (cung chứa cả $3$ đỉnh có số đo nhỏ hơn $180^\circ$). Khi đó luôn có duy nhất một đỉnh đứng đầu tiên theo chiều kim đồng hồ sao cho hai đỉnh còn lại nằm trong $5$ đỉnh liên tiếp kế tiếp sau nó (vì nửa đường tròn $180^\circ$ chứa $6$ bước cung $30^\circ$, bỏ đầu đối xứng thì còn $5$ đỉnh).
::
::method-tab{title="Góc nhìn 2: Đếm trực tiếp tam giác tù và suy ra tam giác nhọn"}
Theo góc nhìn 1, chọn đỉnh đứng đầu theo chiều kim đồng hồ có $12$ cách, rồi chọn $2$ đỉnh trong $5$ đỉnh liên tiếp ngay sau nó có $C_5^2 = 10$ cách. Vậy số tam giác tù là:
$$12 \cdot C_5^2 = 12 \cdot 10 = 120\text{ tam giác}.$$
Suy ra số tam giác nhọn là phần còn lại:
$$220 - 60 - 120 = 40\text{ tam giác}.$$
(Kiểm chứng chéo từng loại tam giác nhọn trên $12$ đỉnh: $4$ tam giác đều cạnh $4$ bước cung, $12$ tam giác cân cạnh cung $(5; 5; 2)$, và $24$ tam giác thường cạnh cung $(4; 5; 3)$, tổng $4 + 12 + 24 = 40$, khớp hoàn toàn!).
::
:::

::::

::::problem-type-tab{title="Dạng 4: Xác suất cổ điển và kỹ thuật phần bù, khe trống" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Công thức xác suất cổ điển $P(A) = \frac{n(A)}{n(\Omega)}$ chỉ đòi hỏi đúng **hai nguyên tắc vàng**:
1. **Không gian mẫu $\Omega$ phải gồm các kết quả đồng khả năng.** (Khi tung $2$ đồng xu, $(N, S)$ và $(S, N)$ là hai kết quả khác nhau có cùng khả năng xảy ra $\frac{1}{4}$, không được gộp chung làm một kết quả rồi chia $3$).
2. **Đồng nhất cách đếm giữa tử số và mẫu số.** Nếu mẫu số $n(\Omega)$ đếm theo tổ hợp không thứ tự (như $C_{15}^4$ khi rút đồng thời $4$ thẻ), thì tử số $n(A)$ bắt buộc cũng phải đếm không thứ tự; ngược lại nếu $n(\Omega)$ đếm có thứ tự ($A_{15}^4$), thì $n(A)$ cũng phải tính có thứ tự. Khi gặp biến cố "có ít nhất một...", hãy luôn nghĩ ngay tới biến cố đối $P(A) = 1 - P(\overline{A})$ để tránh chia quá nhiều trường hợp.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Gieo ngẫu nhiên một con xúc xắc cân đối đồng chất hai lần liên tiếp. Tính xác suất để tổng số chấm xuất hiện trong hai lần gieo bằng $8$.

:::step-walkthrough
::step{number="1" title="Đếm số phần tử không gian mẫu đồng khả năng"}
Mỗi lần gieo có $6$ kết quả, hai lần gieo liên tiếp tạo ra không gian mẫu có $n(\Omega) = 6 \cdot 6 = 36$ cặp có thứ tự $(a; b)$.
::
::step{number="2" title="Liệt kê các cặp thuận lợi có tổng bằng 8 và tính xác suất"}
Các cặp $(a; b)$ thỏa mãn $a + b = 8$ là: $(2; 6), (3; 5), (4; 4), (5; 3), (6; 2)$ (có đúng $5$ cặp, lưu ý $(2; 6)$ và $(6; 2)$ khác nhau vì có thứ tự lần 1, lần 2).
Vậy xác suất là $P(A) = \frac{5}{36}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một hộp chứa $5$ viên bi trắng và $4$ viên bi đen cùng kích thước. Lấy ngẫu nhiên đồng thời $3$ viên bi từ hộp. Tính xác suất để trong $3$ viên bi lấy ra có **ít nhất $1$ viên bi trắng**.

:::step-walkthrough
::step{number="1" title="Đếm không gian mẫu và xác định biến cố đối"}
Lấy đồng thời $3$ viên trong $9$ viên nên $n(\Omega) = C_9^3 = 84$.
Biến cố $A$: "có ít nhất $1$ bi trắng". Biến cố đối $\overline{A}$: "không có viên bi trắng nào" (tức cả $3$ viên đều là bi đen).
::
::step{number="2" title="Tính xác suất qua biến cố đối"}
Số cách lấy $3$ viên đều đen là $n(\overline{A}) = C_4^3 = 4$.
Suy ra $P(\overline{A}) = \frac{4}{84} = \frac{1}{21}$, và xác suất cần tìm là:
$$P(A) = 1 - P(\overline{A}) = 1 - \frac{1}{21} = \frac{20}{21}.$$
::
:::

::casio-steps{model="fx-580VN X" title="Bấm nhanh tổ hợp C_n^k và xác suất"}
1. Ở chế độ tính thường `[MENU] [1]`, phím `nCr` nằm ở `[SHIFT] [÷]`.
2. Nhập `1 - (4 [SHIFT] [÷] 3) ÷ (9 [SHIFT] [÷] 3) [=]`, máy hiển thị phân số tối giản `20/21`, bấm `[S<=>D]` để đọc số thập phân `0.95238...`.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Mức độ VD/VDC).** Một hộp chứa $15$ tấm thẻ giống nhau được đánh số nguyên từ $1$ đến $15$. Rút ngẫu nhiên đồng thời $4$ tấm thẻ từ hộp. Tính xác suất để $4$ tấm thẻ rút ra **không có hai tấm thẻ nào ghi hai số nguyên liên tiếp** (làm tròn kết quả đến hàng phần trăm).

:::method-compare
::method-tab{title="Góc nhìn 1: Biến cố đối phân hoạch cấu trúc dính liền"}
Không gian mẫu $n(\Omega) = C_{15}^4 = 1365$.
Biến cố đối $\overline{A}$: "có ít nhất một cặp số liên tiếp". Đặt $11$ thẻ không chọn thành hàng tạo ra $12$ khe trống, nhóm $4$ thẻ được chọn theo 4 cấu trúc dính liền rời nhau hoàn toàn:
- Cấu trúc $(4)$: $C_{12}^1 = 12$ cách.
- Cấu trúc $(3 + 1)$: $A_{12}^2 = 12 \cdot 11 = 132$ cách.
- Cấu trúc $(2 + 2)$: $C_{12}^2 = 66$ cách.
- Cấu trúc $(2 + 1 + 1)$: $12 \cdot C_{11}^2 = 660$ cách.
Tổng $n(\overline{A}) = 12 + 132 + 66 + 660 = 870 \Rightarrow n(A) = 1365 - 870 = 495$.
Xác suất $P(A) = \frac{495}{1365} = \frac{33}{91} \approx 0{,}36$.
::
::method-tab{title="Góc nhìn 2: Kỹ thuật khe trống (hoặc ánh xạ nén) chỉ 2 dòng"}
Xếp $11$ thẻ **không được chọn** thành một hàng ngang, chúng tạo ra $11 + 1 = 12$ khe trống (10 khe giữa và 2 khe hai đầu). Chọn $4$ khe trong $12$ khe trống đó để chèn $4$ thẻ vào, rồi đánh số thứ tự từ $1$ đến $15$ từ trái sang phải. Vì giữa hai thẻ được chọn luôn có ít nhất $1$ thẻ không chọn đứng chắn giữa, $4$ số thu được chắc chắn không có cặp nào liên tiếp!
Do đó $n(A) = C_{12}^4 = 495$, và:
$$P(A) = \frac{C_{12}^4}{C_{15}^4} = \frac{495}{1365} = \frac{33}{91} \approx 0{,}36.$$
(Thử lại công thức $C_{n - k + 1}^k$ trên mẫu nhỏ $n = 6, k = 3$ cho $C_4^3 = 4$ bộ $\{1;3;5\}, \{1;3;6\}, \{1;4;6\}, \{2;4;6\}$, khớp 100%).
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Bài toán đếm và xác suất rất dễ đánh lừa cảm giác: công thức bấm máy thì ngắn, nhưng chỉ cần sai một chữ "hoặc" thành "và", hoặc đếm trùng một nhóm người là kết quả lệch gấp đôi, gấp ba. Em hãy kiểm tra bốn chỗ vướng phổ biến nhất sau:

::trap-alert{title="Vướng 1: Lỗi đếm lặp kinh điển 'chọn 1 làm cọc rồi chọn phần còn lại'"}
Ví dụ chọn $5$ người từ $6$ nam và $5$ nữ sao cho có "ít nhất $1$ nữ". Rất nhiều bạn viết $C_5^1 \cdot C_{10}^4$ (chọn $1$ bạn nữ trước, rồi chọn bừa $4$ người trong $10$ người còn lại). Công thức này **Sai nặng**: cùng một đội gồm `{Lan, Mai, Hùng, Dũng, Tuấn}`, bước 1 chọn Lan + bước 2 chọn Mai ra đúng đội hình giống hệt bước 1 chọn Mai + bước 2 chọn Lan! Nghĩa là đội có $2$ nữ bị đếm trùng $2$ lần, đội có $3$ nữ bị đếm trùng $3$ lần. Cách tự gỡ trong 3 giây: tự viết thử ra nháp $2$ phương án từ công thức của mình xem có thể ghép ra cùng một tập kết quả giống hệt nhau không; nếu thấy trùng, chuyển ngay sang **phần bù** hoặc **chia trường hợp rời theo đúng số lượng**.
::

::trap-alert{title="Vướng 2: Không đồng nhất 'có thứ tự' và 'không thứ tự' giữa tử và mẫu"}
Khi rút đồng thời $2$ thẻ từ $10$ thẻ, nếu mẫu số em tính là $C_{10}^2 = 45$ (không thứ tự), thì khi đếm biến cố "1 thẻ chẵn, 1 thẻ lẻ", tử số chỉ là $5 \cdot 5 = 25$ (không được nhân thêm $2!$). Ngược lại nếu em nhân $2!$ thành $50$, xác suất $\frac{50}{45} > 1$ là vô lý ngay! Cách tự gỡ: luôn tự nhẩm câu kiểm tra $0 \le P(A) \le 1$, và ghi rõ ngay đầu bài: "Không gian mẫu không thứ tự (dùng $C$) thì tử số cũng tuyệt đối dùng tập hợp không thứ tự".
::

::trap-alert{title="Vướng 3: Quên chia k! khi chia đều vào các nhóm bình đẳng (không gắn tên)"}
Chia $8$ học sinh thành $2$ đội (mỗi đội $4$ người) để đá giao hữu có $\frac{C_8^4}{2!} = 35$ cách, khác với chia vào "Đội A" và "Đội B" (có tên phân biệt, nên có $C_8^4 = 70$ cách). Vì nếu không có tên nhóm, việc chọn `{1,2,3,4}` để phần còn lại là `{5,6,7,8}` hoàn toàn giống với việc chọn `{5,6,7,8}` để phần còn lại là `{1,2,3,4}`. Cách tự gỡ: tự hỏi "nếu tráo nguyên hai nhóm cho nhau thì có tạo ra cách chia mới không?". Nếu không, phải chia cho $k!$ ($k$ là số nhóm có sĩ số bằng nhau và vai trò như nhau).
::

::trap-alert{title="Vướng 4: Nhầm không gian mẫu không đồng khả năng và bẫy chữ số 0 đứng đầu"}
Khi tung $2$ đồng xu, $\Omega$ có $4$ kết quả đồng khả năng $\{(N, N), (N, S), (S, N), (S, S)\}$, chứ không phải $3$ kết quả $\{2N, 2S, 1N1S\}$. Tương tự, khi lập số có chữ số khác nhau chia hết cho $2$ hoặc $5$ từ tập có chứa số $0$, tuyệt đối không đếm gộp mà phải tách 2 trường hợp (chữ số cuối $= 0$ và chữ số cuối $\neq 0$).
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này lưu giữ đặc tả kỹ thuật cho đội ngũ biên tập và kỹ sư Ahademy:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn trong Ahademy:** `StemMarkdownRenderer` (`\binom{n}{k}`, `C_n^k`, `A_n^k`, `P_n`, `\overline{A}`, `\Omega`, `\sum_{k=0}^{n}`, `!`), `ComarkMarkdownRenderer`, và `cs-graph` (tuy nhiên `cs-graph` phải tự đặt tọa độ đỉnh thủ công).
- **Khối mới đề xuất (`counting-tree` fence, `slot-combinatorics` fence, và `::sample-space-grid` MDC):** Tự động trải nhánh sơ đồ cây đếm và xác suất (dùng xuyên suốt lên Xác suất có điều kiện Toán 12), minh họa trực quan $m$ phần tử không chọn tạo $m + 1$ khe trống, và lưới không gian mẫu $6 \times 6$ lọc trực tiếp các ô thuận lợi.

````markdown
```counting-tree
{
  "mode": "counting",
  "title": "Lập số chẵn có 2 chữ số khác nhau từ {0, 1, 2, 3}",
  "rootLabel": "Bắt đầu",
  "branches": [
    {
      "label": "TH1: b = 0",
      "count": 1,
      "children": [
        { "label": "a thuộc {1, 2, 3}", "count": 3, "leafNote": "1 x 3 = 3 số", "highlight": true }
      ]
    },
    {
      "label": "TH2: b = 2",
      "count": 1,
      "children": [
        { "label": "a thuộc {1, 3}", "count": 2, "leafNote": "1 x 2 = 2 số", "highlight": true }
      ]
    }
  ],
  "totalSummaryLatex": "3 + 2 = 5"
}
```
````

````markdown
```slot-combinatorics
{
  "kind": "gap_insertion",
  "fixedItems": { "count": 11, "label": "Thẻ không chọn" },
  "gaps": { "count": 12, "selectedIndices": [1, 4, 7, 11], "selectedLabel": "Thẻ chọn" },
  "caption": "11 thẻ không chọn tạo ra 12 khe trống; chọn 4 khe bất kỳ thu được C_{12}^4 = 495 cách."
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài xuất hiện nhiều nhất | Mức độ | Liên kết kiến thức |
| --- | --- | --- | --- |
| Đề minh họa và THPT từ 2025 | Câu Phần III Trả lời ngắn mức VD/VDC về xác suất cổ điển (xếp chỗ, chọn thẻ, chọn đỉnh đa giác, chia bảng đấu, đường đi lưới ô vuông); làm cơ sở tính xác suất không gian mẫu cho bài toán xác suất có điều kiện lớp 12. | TH đến VDC | Chương Toán 10 có tần suất xuất hiện trực tiếp ở mức điểm 8+ đến 9+ cao nhất trong đề THPT 2025. |
| ĐGNL ĐHQG Hà Nội (HSA) | Đếm số tự nhiên chia hết cho $3, 5, 9$; xếp hàng ngang/bàn tròn; xác suất có biến cố đối; tìm hệ số khai triển nhị thức. | TH đến VD | Phân hoạch trường hợp nhanh dưới áp lực 90 giây/câu. |
| ĐGNL ĐHQG TP.HCM (V-ACT) | Bài toán tổ hợp thực tế (chọn lịch, lập mã số, chia nhóm) và tính xác suất đồng khả năng. | NB đến VD | Gắn với phần Tư duy định lượng và Giải quyết vấn đề. |
| ĐGTD ĐHBK Hà Nội (TSA) | Bài toán đếm nâng cao (vách ngăn, hình học tổ hợp đa giác đều, chia kẹo Euler sơ cấp, đường đi trên lưới) và xác suất biến cố phức hợp. | VD đến VDC | Nối thẳng sang Toán rời rạc và Xác suất thống kê đại học. |

- **Khung sinh đề biến thể:** (1) Chọn $k$ phần tử khoảng cách tối thiểu $d$ ($C_{n-(d-1)(k-1)}^k$); (2) Đếm số tự nhiên có chữ số $0$ và điều kiện chia hết $2, 3, 5, 9$; (3) Hình học tổ hợp trên đa giác đều $2n$ đỉnh (tam giác vuông, tù, nhọn, hình chữ nhật).

### Điểm mù kỹ thuật cần lưu ý

1. **Ranh giới giữa Nhị thức Newton chuẩn ($n = 4, 5$) và mở rộng Chuyên đề 2 ($n$ tổng quát):** Gắn nhãn phân biệt rõ để học sinh lớp 10 đại trà không bị ngợp, còn học sinh thi ĐGNL không bị hổng.
2. **Ranh giới Xác suất lớp 10 và quy tắc nhân xác suất lớp 11:** Nhấn mạnh luôn tính $P(A) = \frac{n(A)}{n(\Omega)}$ bằng tổ hợp cho phép rút không hoàn lại ở lớp 10, tránh áp dụng bừa $P(AB) = P(A)P(B)$ khi hai biến cố không độc lập.
3. **Phương án nhiễu chẩn đoán lỗi (Diagnostic Distractors):** Thiết kế phương án nhiễu gắn đúng tên lỗi ($C_5^1 C_{10}^4$ đếm lặp, nhầm $A_n^k$ với $C_n^k$, quên loại số $0$ đứng đầu) để hệ thống phản hồi đúng nguyên nhân sai.
4. **Cầu nối sang Tin học 10:** Gắn hộp mở rộng tùy chọn "Kiểm chứng bằng 5 dòng Python" dùng `itertools.combinations` cho bài toán cỡ nhỏ ($n \le 15$).
5. **Đa dạng hóa định dạng trích đáp số Phần III:** Cả dạng $a + b$ của phân số tối giản $\frac{a}{b}$ lẫn dạng số thập phân làm tròn (`0,36`).
