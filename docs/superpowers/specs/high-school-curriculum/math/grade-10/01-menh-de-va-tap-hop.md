---
topicId: "math-10-ch01-menh-de-va-tap-hop"
subject: "math"
grade: 10
chapterNumber: 1
title: "Mệnh đề và tập hợp"
gdpt2018Textbooks:
  kntt: "Toán 10, Tập 1, Chương I: Mệnh đề và tập hợp (Bài 1, Bài 2)"
  ctst: "Toán 10, Tập 1, Chương I: Mệnh đề và tập hợp (Bài 1, Bài 2, Bài 3)"
  cd: "Toán 10, Tập 1, Chương I: Mệnh đề toán học. Tập hợp (Bài 1, Bài 2)"
examWeight:
  thptNational: "Nền tảng ngôn ngữ cho toàn bộ đề thi, ít ra câu độc lập trực tiếp (0 đến 1 câu NB/TH) nhưng xuất hiện xuyên suốt trong điều kiện xác định, tập nghiệm và mệnh đề Đúng/Sai Phần II"
  dgnl: "1 đến 2 câu trực tiếp về biểu đồ Ven, đếm lực lượng tập hợp và suy luận logic (HSA, V-ACT, TSA)"
  schoolTests: "25% đến 35% đề kiểm tra giữa kỳ 1 lớp 10"
estimatedStudyHours:
  core: 10
  mastery: 16
prerequisites:
  - "Tập hợp số tự nhiên, số nguyên, số hữu tỉ, số thực ở THCS"
  - "Giải bất phương trình bậc nhất một ẩn và biểu diễn tập nghiệm trên trục số (Toán 9)"
unlocks:
  - "math-10-ch02-bat-phuong-trinh-he-bat-phuong-trinh-bac-nhat-hai-an"
  - "math-10-ch03-ham-so-bac-hai-va-do-thi"
  - "math-10-ch06-dai-so-to-hop-va-xac-suat-co-dien"
  - "math-11-xac-suat-bien-co-hop-giao"
---

# Chương 1: Mệnh đề và tập hợp

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Nếu mới bước vào lớp 10 và thấy hàng loạt ký hiệu như $\forall$, $\exists$, $\Rightarrow$, $\setminus$ hay khoảng nửa đóng $(a; b]$ xuất hiện dồn dập, việc em thấy hơi khớp lúc đầu là chuyện rất bình thường. Tin vui là toàn bộ Chương 1 không đòi hỏi em phải nhớ nhiều công thức phức tạp. Thực chất chương này chỉ sắp xếp lại hai thói quen tư duy mà em đã dùng mỗi ngày, đó là **nói một câu khẳng định rõ đúng sai** và **gom những thứ có chung đặc điểm vào một nhóm**.

Hãy thử hình dung theo hai tình huống quen thuộc:

- **Mệnh đề giống như một câu kiểm chứng thực tế.** Khi bạn em nói "Hà Nội nằm ở miền Bắc Việt Nam", câu đó kiểm tra được là đúng. Khi một đề bài viết "$2 + 3 = 6$", câu đó kiểm tra được là sai. Còn nếu ai đó hỏi "Chiều nay cậu rảnh không?" hay thốt lên "Trời mát quá!", em không thể gán nhãn Đúng hay Sai cho câu nói đó được. Trong toán học, những câu khẳng định phân định rạch ròi đúng hoặc sai như hai câu đầu được gọi là mệnh đề.
- **Tập hợp giống như bộ lọc tìm kiếm trên điện thoại.** Khi em lọc áo thun "màu trắng VÀ giá dưới 200 nghìn NHƯNG không phải size S", thực chất em đang lấy giao của hai tập hợp rồi trừ đi một tập hợp thứ ba: $(A \cap B) \setminus C$.

Khi đi hết các thẻ bài tập bên dưới, em sẽ thấy mình tự nhiên nhìn thấu ý nghĩa thật đằng sau các ký hiệu $\forall, \exists$, tự tin vẽ trục số không nhầm ngoặc tròn hay ngoặc vuông, và đọc được ngay mạch logic trong bài toán đếm nhiều nhóm đối tượng.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách đều dạy cùng một mạch kiến thức cốt lõi, chỉ khác nhẹ ở cách chia bài:

- **Kết nối tri thức (KNTT):** Gồm Bài 1 (Mệnh đề) và Bài 2 (Tập hợp và các phép toán trên tập hợp). Công thức $n(A \cup B) = n(A) + n(B) - n(A \cap B)$ xuất hiện ở phần Luyện tập và Vận dụng.
- **Chân trời sáng tạo (CTST):** Tách thành 3 bài gồm Bài 1 (Mệnh đề), Bài 2 (Tập hợp), Bài 3 (Các phép toán trên tập hợp), chú trọng nhiều bài toán biểu đồ Ven thực tế.
- **Cánh diều (CD):** Gồm Bài 1 (Mệnh đề toán học) và Bài 2 (Tập hợp. Các phép toán trên tập hợp), đi sâu hơn vào việc phát biểu định lí dưới dạng kéo theo và tương đương.
- **Điểm chung so với chương trình cũ:** Cả ba bộ sách đều chuyển phần "Số gần đúng và sai số" sang chương Thống kê ở học kỳ sau.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Thay vì học thuộc mẹo chọn nhanh, ở mỗi dạng bên dưới em hãy đi qua phần giải thích gốc vấn đề trước, rồi thử tự nghĩ một chút ở ba ví dụ tăng dần độ khó. Làm chắc từ Ví dụ 1 lên Ví dụ 3, em sẽ thấy bài khó thực ra chỉ là nhiều bước đơn giản ghép lại.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Mệnh đề, kéo theo và lượng từ" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng cố học vẹt câu khẩu hiệu "chữ này đi với điều kiện đủ, chữ kia đi với điều kiện cần". Hãy đọc câu theo đúng nghĩa đời thường.

1. Với phép kéo theo **"Nếu $P$ thì $Q$" ($P \Rightarrow Q$):** Câu này cam kết rằng hễ $P$ xảy ra thì chắc chắn kéo theo $Q$. Vì thế $P$ đủ sức đảm bảo $Q$ xảy ra (gọi là điều kiện đủ của $Q$). Ngược lại, muốn $P$ còn có cơ hội xảy ra thì $Q$ bắt buộc phải có mặt (gọi là điều kiện cần của $P$). Phép cam kết $P \Rightarrow Q$ chỉ bị phá vỡ khi $P$ đã đúng mà $Q$ lại sai. Nếu ngay từ đầu giả thiết $P$ đã sai, không ai bắt lỗi lời cam kết đó được nên mệnh đề vẫn được tính là đúng.
2. Với lượng từ **$\forall$ (với mọi)** và **$\exists$ (tồn tại):** Để bác bỏ một lời khẳng định "Tất cả mọi người trong lớp đều thích trà sữa", em chỉ cần chỉ ra đúng một bạn không thích trà sữa. Ngược lại, để bác bỏ lời khẳng định "Có ít nhất một bạn cao trên 2 mét", em phải chứng minh rằng mọi bạn trong lớp đều cao từ 2 mét trở xuống. Vì vậy khi phủ định, $\forall$ và $\exists$ tự nhiên đổi chỗ cho nhau trên cùng một tập đối tượng đang xét, còn phát biểu phía sau quay ngược nghĩa lại.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong các câu sau, câu nào là mệnh đề toán học, câu nào là mệnh đề chứa biến, và câu nào không phải mệnh đề?

1. "Số $15$ chia hết cho $3$."
2. "$2x + 1 = 7$."
3. "Các bạn nhớ làm bài tập về nhà nhé!"
4. "Phương trình $x^2 + 1 = 0$ có nghiệm thực."

**Cùng nghĩ trước khi làm.** Hãy tự hỏi bản thân xem ngay lúc này em có kết luận được câu đó Đúng hay Sai không, hay câu đó còn chờ em điền thêm giá trị $x$ vào mới biết được.

:::step-walkthrough
::step{number="1" title="Kiểm tra khả năng phân định đúng sai"}
Câu 1 khẳng định điều có thể kiểm chứng ngay ($15 = 3 \cdot 5$), nên là mệnh đề toán học đúng. Câu 4 khẳng định một tính chất toán học cụ thể, kiểm tra thấy $x^2 + 1 \ge 1 > 0$ với mọi số thực nên đây là mệnh đề toán học sai.
::
::step{number="2" title="Phân biệt câu còn bỏ ngỏ biến số và câu giao tiếp"}
Câu 2 chưa thể nói đúng hay sai vì chưa biết $x$ bằng bao nhiêu (nếu $x = 3$ thì đúng, $x = 0$ thì sai), nên đây là mệnh đề chứa biến. Câu 3 là lời nhắc nhở, không có tính đúng sai nên không phải mệnh đề.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Xét định lí: "Nếu số nguyên $n$ có chữ số tận cùng là $0$ thì $n$ chia hết cho $5$." Hãy phát biểu định lí bằng cụm từ "điều kiện đủ" và viết mệnh đề đảo của nó rồi xét xem mệnh đề đảo có đúng không.

:::step-walkthrough
::step{number="1" title="Đọc đúng nghĩa cam kết từ giả thiết sang kết luận"}
Ở đây $P$ là "$n$ có chữ số tận cùng là $0$", còn $Q$ là "$n$ chia hết cho $5$". Chỉ cần có $P$ là chắc chắn dẫn tới $Q$, nên ta phát biểu: "Số nguyên $n$ có chữ số tận cùng là $0$ là điều kiện đủ để $n$ chia hết cho $5$."
::
::step{number="2" title="Lập mệnh đề đảo và tìm thử ví dụ phản bác"}
Mệnh đề đảo $Q \Rightarrow P$ là: "Nếu số nguyên $n$ chia hết cho $5$ thì $n$ có chữ số tận cùng là $0$." Thử ngay với $n = 15$: số $15$ chia hết cho $5$ nhưng tận cùng là $5$, không phải $0$. Một phản ví dụ đã đủ kết luận mệnh đề đảo là Sai.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Viết phủ định của $\forall x \in \mathbb{R}, x^2 - 4x + 5 > 0$"}
Đổi "với mọi" thành "tồn tại" trên cùng tập số thực $\mathbb{R}$, và lật ngược dấu "$> 0$" thành "$\le 0$" (chứ không phải "$< 0$" vì khi $x^2 - 4x + 5 = 0$ thì phát biểu gốc cũng đã sai). Ta được: $\exists x \in \mathbb{R}, x^2 - 4x + 5 \le 0$. Mệnh đề gốc đúng vì $x^2 - 4x + 5 = (x - 2)^2 + 1 \ge 1 > 0$, nên mệnh đề phủ định sai.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Xét tính đúng sai của bốn phát biểu sau:

- a) Mệnh đề "$3 > 5 \Rightarrow 1 + 1 = 3$" là mệnh đề sai.
- b) Mệnh đề $\forall x \in \mathbb{R}, x^2 + 1 \ge 2x$ là mệnh đề đúng.
- c) Phủ định của mệnh đề "$\exists n \in \mathbb{N}, n^2 + 1$ chia hết cho $4$" là "$\forall n \in \mathbb{N}, n^2 + 1$ không chia hết cho $4$".
- d) Mệnh đề $\exists n \in \mathbb{N}, n^2 + 1$ chia hết cho $4$ là mệnh đề đúng.

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra trực tiếp theo định nghĩa"}
- Ý a) Sai, vì giả thiết $3 > 5$ đã sai từ đầu nên phép kéo theo luôn có giá trị chân lý Đúng.
- Ý b) Đúng, vì $x^2 - 2x + 1 = (x - 1)^2 \ge 0$ luôn đúng với mọi $x \in \mathbb{R}$.
- Ý c) Đúng, vì đã đổi $\exists \to \forall$, giữ nguyên $n \in \mathbb{N}$ và phủ định tính chất chia hết cho $4$.
- Ý d) Sai. Ta chứng minh ở góc nhìn bên cạnh rằng không có số tự nhiên $n$ nào làm $n^2 + 1$ chia hết cho $4$.
::
::method-tab{title="Góc nhìn 2: Phân tích tính chẵn lẻ ở ý d)"}
Mọi số tự nhiên $n$ chỉ có hai khả năng:
- Nếu $n$ chẵn ($n = 2k$), khi đó $n^2 + 1 = 4k^2 + 1$ chia $4$ dư $1$.
- Nếu $n$ lẻ ($n = 2k + 1$), khi đó $n^2 + 1 = 4k^2 + 4k + 2$ chia $4$ dư $2$.
Cả hai trường hợp đều không bao giờ chia $4$ dư $0$. Vậy ý d) chắc chắn Sai và phủ định ở ý c) là Đúng.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Tập hợp, tập con và đếm tập hợp" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Một tập hợp được định nghĩa hoàn toàn bởi các phần tử nằm bên trong nó, không phụ thuộc thứ tự viết và không tính phần tử lặp lại. Khi giải bài toán đếm tập con, em không cần nhớ máy móc công thức $2^n$ nếu hiểu cơ chế chọn: đứng trước $n$ phần tử, với mỗi phần tử em có đúng $2$ lựa chọn độc lập là "đưa vào tập con" hoặc "không đưa vào". Nhân $2$ lựa chọn đó qua $n$ phần tử, ta có ngay $2 \cdot 2 \cdots 2 = 2^n$ cách tạo tập con (kể cả khi em không chọn phần tử nào, tức là tập rỗng $\emptyset$, và khi em chọn hết, tức là chính tập ban đầu).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Viết tập hợp $A = \{x \in \mathbb{Z} \mid (x^2 - 9)(2x - 3) = 0\}$ bằng cách liệt kê phần tử.

**Cùng nghĩ trước khi làm.** Phương trình cho ra nghiệm nào, và trong số các nghiệm đó số nào thật sự là số nguyên $\mathbb{Z}$?

:::step-walkthrough
::step{number="1" title="Giải phương trình tìm tất cả ứng viên"}
Tích bằng $0$ khi $x^2 - 9 = 0$ (ra $x = 3$ hoặc $x = -3$) hoặc $2x - 3 = 0$ (ra $x = \frac{3}{2}$).
::
::step{number="2" title="Lọc theo điều kiện tập nền"}
Vì đề yêu cầu $x \in \mathbb{Z}$, số $\frac{3}{2}$ không phải số nguyên nên bị loại. Ta thu được $A = \{-3; 3\}$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho $A = \{1; 2\}$ và $B = \{1; 2; 3; 4; 5\}$. Có bao nhiêu tập hợp $X$ thỏa mãn $A \subset X \subset B$?

:::step-walkthrough
::step{number="1" title="Cố định các phần tử bắt buộc phải có"}
Để $A$ là tập con của $X$, mọi phần tử của $A$ (tức số $1$ và số $2$) bắt buộc phải nằm trong $X$. Em không còn quyền bỏ $1$ hay $2$ ra nữa.
::
::step{number="2" title="Đếm số lựa chọn cho các phần tử còn lại"}
Để $X$ nằm gọn trong $B$, ta chỉ còn được quyết định xem có thêm các số $3, 4, 5$ vào $X$ hay không. Có $3$ phần tử tự do, mỗi phần tử có $2$ khả năng (có chọn hoặc không chọn), nên có $2^3 = 8$ tập hợp $X$ thỏa mãn.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Liệt kê 4 tập $X$ đầu tiên để thấy quy luật"}
Khi không chọn thêm phần tử nào hoặc chọn 1 phần tử: $\{1; 2\}$, $\{1; 2; 3\}$, $\{1; 2; 4\}$, $\{1; 2; 5\}$. Tiếp theo là chọn 2 phần tử (3 tập) và chọn cả 3 phần tử (1 tập). Tổng là $1 + 3 + 3 + 1 = 8$ tập.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hai tập hợp $A = \{x \in \mathbb{N} \mid x < 6\}$ và $B = \{x \in \mathbb{Z} \mid x^2 - 5x + 4 \le 0\}$. Có bao nhiêu tập con $X$ của $A \cup B$ sao cho $X$ chứa đúng $3$ phần tử và có ít nhất $1$ phần tử chẵn?

:::method-compare
::method-tab{title="Góc nhìn 1: Liệt kê hợp rồi đếm phần bù"}
Trước hết liệt kê từng tập:
- $A = \{0; 1; 2; 3; 4; 5\}$ (chú ý tập $\mathbb{N}$ có số $0$).
- $x^2 - 5x + 4 \le 0 \Leftrightarrow 1 \le x \le 4$, nên $B = \{1; 2; 3; 4\}$.
Suy ra $A \cup B = \{0; 1; 2; 3; 4; 5\}$ gồm $6$ phần tử: $3$ số chẵn $\{0; 2; 4\}$ và $3$ số lẻ $\{1; 3; 5\}$.
Mỗi tập con $3$ phần tử của $A \cup B$ hoặc không có số chẵn nào (tức lấy cả $3$ số lẻ, chỉ có đúng $1$ tập là $\{1; 3; 5\}$), hoặc có ít nhất $1$ số chẵn.
::
::method-tab{title="Góc nhìn 2: Chia theo số phần tử chẵn"}
Ta có $6$ phần tử tạo được tổng cộng $\frac{6 \cdot 5 \cdot 4}{3 \cdot 2 \cdot 1} = 20$ tập con gồm $3$ phần tử. Trừ đi $1$ tập toàn số lẻ $\{1; 3; 5\}$, ta được $20 - 1 = 19$ tập.
Nếu tự ghép trực tiếp theo số phần tử chẵn (1 chẵn 2 lẻ, 2 chẵn 1 lẻ, 3 chẵn):
- 1 chẵn, 2 lẻ: $3 \cdot 3 = 9$ tập.
- 2 chẵn, 1 lẻ: $3 \cdot 3 = 9$ tập.
- 3 chẵn: $1$ tập.
Tổng cũng đúng bằng $9 + 9 + 1 = 19$ tập.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Giao, hợp, hiệu trên trục số thực" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Trên trục số thực $\mathbb{R}$, số phần tử là vô hạn nên em không thể liệt kê hết được. Cách chắc chắn nhất để không bao giờ nhầm giữa ngoặc tròn `(` và ngoặc vuông `[` là tự hỏi đúng một câu về **điểm biên**: "Số ở ngay mép đó có mặt trong từng tập không?".

- Lấy **giao ($A \cap B$)**: một điểm nằm trong kết quả khi nó thuộc cả $A$ lẫn $B$. Vì vậy nếu một bên mở ngoặc tròn (từ chối điểm mép) thì điểm mép không thể vào giao được.
- Lấy **hợp ($A \cup B$)**: chỉ cần có mặt ở ít nhất một trong hai tập là được giữ lại.
- Lấy **hiệu ($A \setminus B$)**: lấy những phần nằm trong $A$ nhưng bỏ đi mọi phần đã có mặt trong $B$. Điểm mép $b$ của $B$ chỉ bị đá ra ngoài nếu $b$ thật sự thuộc $B$ (ngoặc vuông). Nếu $B$ không chứa $b$ (ngoặc tròn), $b$ sống sót ở lại trong $A \setminus B$ và biến thành ngoặc vuông.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Cho $A = [-2; 5)$ và $B = (1; 7]$. Hãy tìm $A \cap B$, $A \cup B$ và $A \setminus B$.

:::step-walkthrough
::step{number="1" title="Vẽ nháp vị trí bốn điểm biên theo thứ tự tăng dần"}
Bốn điểm biên xếp từ trái sang phải là $-2 < 1 < 5 < 7$. Tập $A$ phủ từ $-2$ (lấy) tới $5$ (bỏ). Tập $B$ phủ từ $1$ (bỏ) tới $7$ (lấy).
::
::step{number="2" title="Đọc giao và hợp trực tiếp từ hình vẽ"}
Phần nằm chồng lên nhau của cả hai đoạn là từ $1$ đến $5$. Tại $1$, $B$ không lấy nên $A \cap B$ không lấy; tại $5$, $A$ không lấy nên $A \cap B$ cũng không lấy. Suy ra $A \cap B = (1; 5)$. Phần phủ chung từ trái nhất sang phải nhất là $A \cup B = [-2; 7]$.
::
::step{number="3" title="Kiểm tra điểm biên của phép hiệu $A \setminus B$"}
Ta lấy phần của $A$ nằm bên trái $B$, tức từ $-2$ đến $1$. Tại $1$, tập $B = (1; 7]$ không chứa số $1$, nên số $1$ của tập $A$ không bị gạch bỏ. Do đó $A \setminus B = [-2; 1]$.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hai tập hợp khác rỗng $A = (-3; m + 1]$ và $B = [2m - 4; 5)$. Tìm tất cả giá trị $m$ sao cho $A \subset B$.

:::step-walkthrough
::step{number="1" title="Đặt điều kiện để hai tập thực sự tồn tại"}
Một khoảng hay nửa khoảng muốn khác rỗng thì đầu trái phải nhỏ hơn hẳn đầu phải:
$-3 < m + 1 \Leftrightarrow m > -4$, và $2m - 4 < 5 \Leftrightarrow m < \frac{9}{2}$.
Vậy điều kiện nền là $-4 < m < \frac{9}{2}$.
::
::step{number="2" title="Ép tập $A$ nằm lọt thỏm vào trong tập $B$"}
Muốn mọi số thuộc $A$ đều thuộc $B$, đầu trái của $B$ phải đứng ở bên trái đầu trái của $A$ ($2m - 4 \le -3$), và đầu phải của $A$ phải đứng ở bên trái đầu phải của $B$ ($m + 1 \le 5$).
::
::step{number="3" title="Kiểm tra riêng dấu bằng tại hai đầu mút"}
- Nếu $2m - 4 = -3$: lúc đó $B = [-3; 5)$ chứa hẳn $A = (-3; m+1]$ vì $-3 \notin A$ mà $-3 \in B$. Nhận dấu bằng ($m \le \frac{1}{2}$).
- Nếu $m + 1 = 5$: lúc đó $A = (-3; 5]$ chứa số $5$, còn $B = [2m - 4; 5)$ không chứa số $5$. Số $5$ bị lọt ra ngoài nên $A$ không thể là con của $B$. Phải bỏ dấu bằng, tức là $m + 1 < 5 \Leftrightarrow m < 4$.
Kết hợp điều kiện nền $-4 < m < \frac{9}{2}$, ta có $-4 < m \le \frac{1}{2}$.
::
:::

::spoiler{title="Tự kiểm tra nhanh bằng một con số cụ thể"}
Thử $m = \frac{1}{2}$: $A = (-3; 1{,}5]$ và $B = [-3; 5)$. Rõ ràng $A \subset B$. Nếu lấy quá sang phải một chút là $m = 0{,}6$, ta được $B = [-2{,}8; 5)$ không chứa số $-2{,}9 \in A$ nên loại ngay.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Cho hai tập hợp khác rỗng $A = (m - 1; 4]$ và $B = (-2; 2m + 2)$ với $m \in \mathbb{R}$. Tìm tất cả các giá trị thực của tham số $m$ sao cho $A \cap B \neq \emptyset$ và tập hợp $A \setminus B$ chứa đúng $2$ số nguyên.

:::method-compare
::method-tab{title="Góc nhìn 1: Xét vị trí đầu trái rồi đếm phần dư"}
Trước hết, điều kiện $A \neq \emptyset$ và $B \neq \emptyset$ cho $-2 < m < 5$.
Xét vị trí đầu trái $m - 1$ của $A$ so với $-2$:
- Nếu $-2 < m \le -1$ thì $m - 1 \le -2$ và $2m + 2 \le 0$. Lúc này $B \subset A$ và $A \setminus B = (m - 1; -2] \cup [2m + 2; 4]$ chứa ít nhất các số nguyên $\{0; 1; 2; 3; 4\}$ (tối thiểu 5 số, loại).
- Nếu $-1 < m < 5$ thì $m - 1 > -2$.
  + Với $m > 1$: $2m + 2 > 4$ nên $A \subset B$, suy ra $A \setminus B = \emptyset$ (0 số nguyên, loại).
  + Với $-1 < m \le 1$: $A \cap B = (m - 1; 2m + 2) \neq \emptyset$ và $A \setminus B = [2m + 2; 4]$.
Để đoạn $[2m + 2; 4]$ chứa đúng $2$ số nguyên, đó bắt buộc là $3$ và $4$, còn số $2$ phải nằm hẳn bên trái mút đóng $2m + 2$:
$$2 < 2m + 2 \le 3 \Leftrightarrow 0 < m \le \frac{1}{2}.$$
::
::method-tab{title="Góc nhìn 2: Lọc ngược từ đích trên trục số"}
Mút phải cố định của $A$ là $4$ (mút đóng nên $4 \in A$). Muốn $A \setminus B$ chỉ giữ đúng $2$ số nguyên thì $2$ số nguyên sống sót ở phía phải bắt buộc là $3$ và $4$. Điều đó đòi hỏi tập $B = (-2; 2m + 2)$ phải nuốt mất số $2$ nhưng không được nuốt số $3$:
- Muốn $2 \in B$: $2m + 2 > 2 \Leftrightarrow m > 0$.
- Muốn $3 \notin B$: $2m + 2 \le 3 \Leftrightarrow m \le \frac{1}{2}$.
Với $0 < m \le \frac{1}{2}$, kiểm tra nhanh đầu trái của $A$: $m - 1 \in (-1; -0{,}5]$, nằm hẳn bên phải $-2$ nên không rơi thêm số nguyên nào bên trái $B$, và $A \cap B \neq \emptyset$. Kết luận ngay $0 < m \le \frac{1}{2}$.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Biểu đồ Ven và bài toán đếm 2 đến 3 nhóm" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi đếm số người thích Toán cộng với số người thích Văn, những bạn thích cả hai môn đã vô tình được đếm hai lần. Để về lại đúng số người thực tế, em chỉ cần trừ bớt một lần phần trùng nhau:
$$n(A \cup B) = n(A) + n(B) - n(A \cap B).$$
Với $3$ nhóm, nguyên tắc y hệt: cộng cả $3$ vòng tròn, trừ bớt $3$ phần giao đôi, nhưng lúc này phần lõi giao cả $3$ nhóm đã bị cộng $3$ lần rồi trừ mất $3$ lần thành ra bằng $0$, nên ta phải cộng lại đúng $1$ lần phần giao ba đó. Cách dễ không bao giờ rối với bài $3$ nhóm là vẽ $3$ vòng tròn giao nhau rồi **điền số từ tâm ra ngoài**.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Lớp 10A có $42$ học sinh, trong đó có $25$ bạn thích bóng đá, $20$ bạn thích cầu lông và $8$ bạn thích cả hai môn. Hỏi lớp có bao nhiêu bạn không thích môn nào trong hai môn trên?

:::step-walkthrough
::step{number="1" title="Tính số bạn thích ít nhất một trong hai môn"}
Lấy tổng số lượt thích trừ đi phần đếm lặp ở giữa:
$25 + 20 - 8 = 37$ bạn.
::
::step{number="2" title="Tìm số bạn không nằm trong nhóm nào"}
Lấy tổng sĩ số lớp trừ đi nhóm vừa tìm được:
$42 - 37 = 5$ bạn.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Trong đợt khảo sát $45$ học sinh lớp 10B có $22$ bạn thích Toán, $19$ bạn thích Lý, $17$ bạn thích Hóa, $8$ bạn thích cả Toán và Lý, $7$ bạn thích cả Toán và Hóa, $6$ bạn thích cả Lý và Hóa, $3$ bạn thích cả ba môn. Hỏi có bao nhiêu bạn chỉ thích duy nhất một môn?

:::step-walkthrough
::step{number="1" title="Điền từ lõi giao ba ra các vùng giao đôi"}
Vùng lõi thích cả $3$ môn có $3$ bạn. Vì thế:
- Chỉ thích Toán và Lý (không thích Hóa): $8 - 3 = 5$ bạn.
- Chỉ thích Toán và Hóa (không thích Lý): $7 - 3 = 4$ bạn.
- Chỉ thích Lý và Hóa (không thích Toán): $6 - 3 = 3$ bạn.
::
::step{number="2" title="Tính từng vùng riêng rẽ ngoài cùng"}
Trừ các phần giao khỏi từng vòng tròn:
- Chỉ thích Toán: $22 - (5 + 4 + 3) = 10$ bạn.
- Chỉ thích Lý: $19 - (5 + 3 + 3) = 8$ bạn.
- Chỉ thích Hóa: $17 - (4 + 3 + 3) = 7$ bạn.
Tổng số bạn chỉ thích đúng một môn là $10 + 8 + 7 = 25$ bạn. (Kiểm tra tổng cộng các vùng thấy $10 + 8 + 7 + 5 + 4 + 3 + 3 = 40 \le 45$, còn $5$ bạn không thích môn nào).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Nếu đề chỉ hỏi có bao nhiêu bạn thích ít nhất 1 môn"}
Dùng trực tiếp công thức $n(T \cup L \cup H) = 22 + 19 + 17 - (8 + 7 + 6) + 3 = 40$ bạn, khớp hoàn toàn với tổng $7$ vùng rời ở trên.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một câu lạc bộ có $60$ thành viên tham gia khảo sát về hai kỹ năng Tin học và Ngoại ngữ. Có $41$ bạn biết dùng Tin học và $35$ bạn biết dùng Ngoại ngữ. Gọi $M$ và $m$ lần lượt là số bạn biết dùng cả hai kỹ năng nhiều nhất có thể và ít nhất có thể. Tính $M + m$.

:::method-compare
::method-tab{title="Góc nhìn 1: Chặn từ công thức lực lượng tập hợp"}
Gọi $x = n(A \cap B)$ là số bạn biết cả hai kỹ năng.
Ta có số bạn biết ít nhất một kỹ năng là:
$$n(A \cup B) = 41 + 35 - x = 76 - x.$$
Mặt khác:
- Nhóm hợp không thể vượt quá tổng $60$ người: $76 - x \le 60 \Leftrightarrow x \ge 16$.
- Phần giao không thể lớn hơn nhóm nhỏ hơn ($35$ người): $x \le 35$.
Suy ra $m = 16$ và $M = 35$, nên $M + m = 51$.
::
::method-tab{title="Góc nhìn 2: Hình dung kéo giãn hai tập trên đoạn thẳng"}
Hình dung tổng $60$ người như một thanh dài $60$ đơn vị:
- Để hai thanh dài $41$ và $35$ ít đè lên nhau nhất, đẩy hai thanh dạt sát về hai đầu thanh $60$. Phần thừa bắt buộc phải chồng lên nhau ít nhất là $41 + 35 - 60 = 16$.
- Để hai thanh đè lên nhau nhiều nhất, đẩy thanh ngắn $35$ lọt hoàn toàn vào trong thanh dài $41$. Lúc đó phần giao đạt tối đa là $35$.
Vậy $m = 16$, $M = 35$, tổng là $51$.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Rất nhiều bạn làm mất điểm ở Chương 1 không phải vì bài quá khó, mà vì một vài thói quen ngôn ngữ và ký hiệu nhỏ. Chỉ cần để ý bốn điểm dưới đây, em sẽ tự tin kiểm tra lại bài của mình trong vài giây.

::trap-alert{title="Vướng 1: Hiểu nhầm phép kéo theo khi vế đầu sai"}
Nhiều bạn đọc câu "Nếu $3 > 5$ thì $1 + 1 = 3$" và thấy cả hai vế đều vô lý nên chọn Sai. Thực chất phép kéo theo $P \Rightarrow Q$ chỉ nói về lời hứa khi $P$ xảy ra. Vì $3 > 5$ không bao giờ xảy ra, lời hứa không bị vi phạm nên mệnh đề vẫn được tính là Đúng. Khi gặp dạng câu hỏi này, em cứ kiểm tra đúng một câu: "Có tình huống nào giả thiết Đúng mà kết luận Sai không?". Nếu câu trả lời là Không, mệnh đề đó Đúng.
::

::trap-alert{title="Vướng 2: Quên đổi hoặc giữ nguyên khi phủ định"}
Khi phủ định câu "$x > 2$", nhiều bạn vội viết thành "$x < 2$" mà bỏ quên trường hợp $x = 2$. Phủ định của "lớn hơn $2$" phải là "không lớn hơn $2$", tức là $x \le 2$. Tương tự, khi phủ định $\forall x \in \mathbb{R}$, hãy giữ nguyên tập nền $x \in \mathbb{R}$ (đừng đổi thành $x \notin \mathbb{R}$) và đổi "và" thành "hoặc" (luật De Morgan).
::

::trap-alert{title="Vướng 3: Bỏ quên tập rỗng trong bài toán tham số"}
Nếu đề chỉ viết "Tìm $m$ để $A \subset B$" với $A = [m - 1; 2m + 1)$ mà không ghi chữ "khác rỗng", nhớ kiểm tra trường hợp $A = \emptyset$ (khi $m - 1 \ge 2m + 1 \Leftrightarrow m \le -2$) vì tập rỗng luôn là tập con của mọi tập hợp. Ngược lại, nếu đề ghi rõ "cho hai tập hợp khác rỗng", bước đầu tiên luôn là đặt điều kiện đầu trái nhỏ hơn hẳn đầu phải trước khi so sánh với tập kia.
::

::trap-alert{title="Vướng 4: Nhầm câu 'giỏi Toán và Lý' với 'chỉ giỏi Toán và Lý'"}
Trong bài biểu đồ Ven 3 tập hợp, cụm từ "có 10 bạn giỏi cả Toán và Lý" đã bao gồm cả những bạn giỏi cả ba môn Toán, Lý, Hóa. Nếu em đặt luôn số $10$ vào phần giao hai tập mà không trừ bớt phần giao ba, tổng số người sẽ bị đội lên sai lệch ngay.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác cho Chương 1:

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn:** `ComarkMarkdownRenderer` (bảng GFM cho bảng chân trị, `::spoiler`, `::trap-alert`, `:::step-walkthrough`, `:::method-compare`, `:::::problem-type-tabs`) và `LogicTileSorterManipulative` (kéo thả phân loại mệnh đề Đúng, Sai, Không phải mệnh đề).
- **Ký hiệu LaTeX cần bổ sung trong renderer:** `\emptyset`, `\varnothing`, `\neg`, `\lnot`, `\land`, `\lor`, `\supset`, `\supseteq`, `\not\subset`, và căn dòng `\begin{aligned}`.
- **Khối mới đề xuất (`number-line` và `venn-diagram` fence, cùng `::interval-slider`):** Giúp học sinh thấy trực tiếp đầu mút tròn/vuông trượt trên trục số theo tham số $m$ và thấy bộ đếm số nguyên nhảy số tại các điểm biên.

````markdown
```number-line
{
  "domain": [-4, 6],
  "ticks": [-3, -2, -1, 0, 1, 2, 3, 4, 5],
  "layers": [
    {
      "id": "A",
      "label": "A = (-0.5; 4]",
      "intervals": [{ "from": -0.5, "to": 4, "left": "open", "right": "closed" }],
      "shadeOutside": true
    },
    {
      "id": "B",
      "label": "B = (-2; 3)",
      "intervals": [{ "from": -2, "to": 3, "left": "open", "right": "open" }],
      "shadeOutside": false
    }
  ],
  "result": {
    "label": "A \\ B = [3; 4]",
    "intervals": [{ "from": 3, "to": 4, "left": "closed", "right": "closed" }],
    "highlightIntegers": [3, 4]
  }
}
```
````

````markdown
```venn-diagram
{
  "universeLabel": "Lớp 10B (45 HS)",
  "outsideCount": 5,
  "sets": [
    { "id": "T", "label": "Toán" },
    { "id": "L", "label": "Lý" },
    { "id": "H", "label": "Hóa" }
  ],
  "regions": {
    "T": 10, "L": 8, "H": 7,
    "T&L": 5, "T&H": 4, "L&H": 3, "T&L&H": 3
  },
  "highlightRegions": ["T&L", "T&H", "L&H"]
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT từ 2025 | Lồng ghép trong mệnh đề Đúng/Sai Phần II (điều kiện cần/đủ, tập nghiệm) và bài toán đếm tập hợp | NB đến VD | Bất phương trình mũ, logarit và tập xác định hàm số lớp 11, 12 |
| ĐGNL HSA | Biểu đồ Ven 2 đến 3 tập hợp và suy luận mệnh đề kéo theo | TH đến VD | Đọc bảng biểu và lập hệ phương trình |
| ĐGNL V-ACT | Cụm câu hỏi Logic dùng bảng chân trị $P \Rightarrow Q$ và suy luận bắc cầu | TH đến VDC | Cụm 12 câu Tư duy logic |
| ĐGTD TSA | Nguyên lý bao hàm, loại trừ và đếm tập con thỏa mãn điều kiện chia hết | VD đến VDC | Đại số tổ hợp Chương 6 Toán 10 |

- **Khung sinh đề biến thể:** (1) Tham số trên trục số xoay 4 mục tiêu $A \subset B$, $A \cap B = \emptyset$, $A \cup B$ là một khoảng, $A \setminus B$ chứa đúng $k$ số nguyên và đảo ngoặc tròn/vuông; (2) Biểu đồ Ven 2 hoặc 3 tập hỏi cực trị giao nhau; (3) Câu Phần II gồm 4 mệnh đề kiểm tra lượng từ và phản ví dụ.

### Điểm mù kỹ thuật cần lưu ý

1. **Dấu `;` với dấu `,` khi song ngữ Việt và Anh:** Toán Việt Nam viết khoảng $(0{,}5; 3{,}2)$ bằng dấu chấm phẩy để tránh nhầm với dấu phẩy thập phân, cần tách quy chuẩn định dạng khi sinh bản `HIGH_SCHOOL_SEED_PACKS_EN`.
2. **Đáp án dạng khoảng hoặc tập hợp ở `ShortResponseQuestion`:** Kiểu câu hỏi hiện nhận một giá trị số, nên câu luyện Phần III cần quy đổi sang dạng trích số (như tính tổng đầu mút $2a + 4b$ hoặc đếm giá trị nguyên của $m$).
3. **Hiển thị trục số trên màn hình 375px:** Nhãn biểu thức dài như $2m + 2$ dễ chồng chữ nếu xếp cùng một hàng, cần bố cục nhãn so le trên/dưới trục.
4. **Cầu nối liên môn với Tin học 10:** Liên hệ ngắn sang toán tử `and`, `or`, `not` và kiểu `set` trong Python (`&`, `|`, `-`) giúp học sinh thấy ngay giá trị thực tiễn của tập hợp và logic.
5. **Từ vựng ngôn ngữ tự nhiên:** Nhiều em nhầm giữa "ít nhất một" và "nhiều nhất một", "không lớn hơn" ($\le$) và "nhỏ hơn" ($<$); nên có thẻ đối chiếu nhanh ngay cạnh bài học.
