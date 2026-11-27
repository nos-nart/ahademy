---
topicId: "math-11-ch10-elective-topics"
subject: "math"
grade: 11
chapterNumber: 10
title: "Chuyên đề học tập Toán 11"
gdpt2018Textbooks:
  kntt: "Sách Chuyên đề học tập Toán 11 (Chuyên đề 1: Phép biến hình trong mặt phẳng; Chuyên đề 2: Làm quen với một vài khái niệm của Lý thuyết đồ thị; Chuyên đề 3: Một số yếu tố vẽ kĩ thuật)"
  ctst: "Sách Chuyên đề học tập Toán 11 (Chuyên đề 1: Phép biến hình trong mặt phẳng; Chuyên đề 2: Làm quen với một vài khái niệm của Lý thuyết đồ thị; Chuyên đề 3: Một số yếu tố vẽ kĩ thuật)"
  cd: "Sách Chuyên đề học tập Toán 11 (Chuyên đề 1: Phép biến hình trong mặt phẳng; Chuyên đề 2: Làm quen với một vài khái niệm của Lý thuyết đồ thị; Chuyên đề 3: Một số yếu tố vẽ kĩ thuật)"
examWeight:
  thpt: "0% đến 2% trực tiếp (Chuyên đề 35 tiết không nằm trong lõi bắt buộc thi Tốt nghiệp THPT chung, nhưng tư duy Phép biến hình và Lý thuyết đồ thị xuất hiện khá thường xuyên trong câu vận dụng thực tế của ĐGNL và câu hỏi tối ưu hóa đường đi)"
  hsa: "4% đến 6% (tập trung ở Phép biến hình tọa độ Oxy và bài toán đường đi trên đồ thị)"
  vact: "2% đến 4%"
  tsa: "6% đến 10% (rất chuộng bài toán Lý thuyết đồ thị, đường đi ngắn nhất, chu trình Euler/Hamilton và hình chiếu vật thể 3D)"
estimatedStudyHours: 24
prerequisites:
  - "math-10-ch07-oxy-coordinate-geometry"
  - "math-11-ch05-parallel-relations-in-space"
unlocks:
  - "informatics-11-graph-algorithms"
  - "technology-10-11-technical-drawing"
  - "math-12-ch10-elective-topics"
---

# Chương 10. Chuyên đề học tập Toán 11

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất trực quan

Khác với 9 chương chính khóa (105 tiết), **Chuyên đề học tập Toán 11 (35 tiết)** dành cho học sinh định hướng khối Khoa học Tự nhiên, Kỹ thuật, Công nghệ và Kiến trúc. Ba chuyên đề tưởng như rời rạc nhưng thực chất tạo thành ba cầu nối ứng dụng mạnh mẽ nhất của Toán học sang thế giới nghề nghiệp hiện đại:
1. **Chuyên đề 1 (Phép biến hình trong mặt phẳng):** Chuyển từ hình học tĩnh sang hình học động. Thay vì nhìn từng hình rời rạc, ta nhìn các quy luật chuyển động bảo toàn khoảng cách (**phép dời hình**: tịnh tiến, đối xứng trục, đối xứng tâm, quay) và quy luật phóng to thu nhỏ bảo toàn hình dạng (**phép đồng dạng**, **phép vị tự**), là nền tảng của đồ họa máy tính 2D, thiết kế hoa văn và hoạt hình.
2. **Chuyên đề 2 (Lý thuyết đồ thị):** Tước bỏ hoàn toàn khoảng cách hình học và hình dạng đường đi, chỉ giữ lại bản chất kết nối giữa các đối tượng (**đỉnh**) và mối liên kết giữa chúng (**cạnh**, có thể gắn trọng số). Đây là xương sống của bản đồ dẫn đường GPS, mạng xã hội, định tuyến Internet và tối ưu hóa vận tải logistics.
3. **Chuyên đề 3 (Một số yếu tố vẽ kĩ thuật):** Ứng dụng trực tiếp phép chiếu vuông góc và phép chiếu song song để chuyển vật thể cơ khí/kiến trúc 3 chiều lên bản vẽ 2 chiều chuẩn xác (hình chiếu đứng, hình chiếu bằng, hình chiếu cạnh và hình chiếu trục đo) sao cho người thợ có thể chế tạo đúng từng milimét mà không cần cầm vật mẫu.

### Giải thích đơn giản (ELI5)

- **Phép biến hình:** Giống như thao tác trên phần mềm thiết kế ảnh: kéo di chuyển (tịnh tiến), lật gương (đối xứng trục), xoay hình (phép quay) và kéo góc phóng to thu nhỏ (phép vị tự).
- **Lý thuyết đồ thị:** Giống như bản đồ tàu điện ngầm: các nhà ga là những chấm tròn (đỉnh), đường ray nối giữa hai ga là đoạn thẳng (cạnh), thời gian chạy giữa hai ga là con số ghi trên cạnh (trọng số). Bản đồ tàu điện không cần vẽ đúng tỷ lệ địa lý, chỉ cần biết ga nào nối với ga nào và đi hết bao nhiêu phút.
- **Vẽ kĩ thuật:** Giống như chụp ảnh một chiếc ghế từ 3 góc cố định (nhìn thẳng từ trước, nhìn thẳng từ trên xuống, nhìn thẳng từ bên trái sang) rồi đặt cạnh nhau theo đúng hàng lối, kèm thêm một bức ảnh nhìn chéo góc (hình chiếu trục đo) để người đọc tưởng tượng ra ngay hình dáng thật.

### Tình huống thực tế (Real-World Hook)

1. **Bài toán 7 cây cầu thành phố Königsberg (Euler, 1736) và ứng dụng shipper giao hàng:** Một nhân viên giao hàng cần đi qua tất cả các tuyến phố trong khu đô thị mà không lặp lại đoạn đường nào (đường đi Euler), hoặc tìm lộ trình ngắn nhất từ kho hàng $A$ đến điểm giao $E$ qua mạng lưới giao thông có thời gian di chuyển khác nhau trên từng đoạn phố (thuật toán Dijkstra).
2. **Đọc bản vẽ chi tiết cơ khí:** Từ 3 hình chiếu phẳng (đứng, bằng, cạnh) của một chi tiết máy có rãnh khoét, kỹ sư phải tái dựng được hình chiếu trục đo 3D vuông góc đều và ngược lại.

### Yêu cầu cần đạt theo GDPT 2018

- **Chuyên đề 1:** Hiểu định nghĩa, biểu thức tọa độ $Oxy$ và tính chất của phép tịnh tiến $T_{\vec{v}}$, phép đối xứng trục $Đ_d$, phép đối xứng tâm $Đ_I$, phép quay $Q_{(O, \varphi)}$, phép dời hình, phép vị tự $V_{(I, k)}$ và phép đồng dạng tỷ số $|k|$; tìm được ảnh của điểm, đường thẳng, đường tròn qua từng phép biến hình và phép hợp thành.
- **Chuyên đề 2:** Nhận biết đỉnh, cạnh, bậc của đỉnh, đồ thị vô hướng (đơn đồ thị, đa đồ thị), tính liên thông, đồ thị đầy đủ $K_n$; vận dụng định lý bắt tay ($\sum \deg(v) = 2|E|$); nhận biết điều kiện tồn tại và tìm đường đi Euler, chu trình Euler, đường đi Hamilton, chu trình Hamilton; thực hiện được **thuật toán Dijkstra** tìm đường đi ngắn nhất trên đồ thị có trọng số không âm.
- **Chuyên đề 3:** Hiểu và vẽ được ba hình chiếu vuông góc (đứng, bằng, cạnh) của vật thể đơn giản theo phương pháp chiếu góc thứ nhất; vẽ được **hình chiếu trục đo vuông góc đều** (góc giữa các trục $120^\circ$, hệ số biến dạng $p = q = r = 1$) và **hình chiếu trục đo xiên góc cân** ($\widehat{X'O'Z'} = 90^\circ$, $\widehat{X'O'Y'} = \widehat{Y'O'Z'} = 135^\circ$, hệ số biến dạng $p = r = 1, q = 0,5$).

### Khác biệt giữa 3 bộ sách giáo khoa

Cả ba bộ sách KNTT, CTST, CD đều bám sát chính xác 3 chuyên đề do Bộ GD&ĐT quy định (cùng 35 tiết), khác biệt chủ yếu ở cách gộp bài và bài tập thực hành:

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Chuyên đề 1 (Phép biến hình) | Tách chi tiết thành 7 bài nhỏ (từng phép biến hình một bài riêng, dễ tra cứu biểu thức tọa độ). | Gộp thành 4 bài lớn (Phép dời hình, Phép vị tự, Phép đồng dạng và Ứng dụng nghệ thuật đối xứng). | Gộp gọn thành 3 đến 4 bài, nhấn mạnh kết hợp phép biến hình trong hệ trục $Oxy$. |
| Chuyên đề 2 (Lý thuyết đồ thị) | Trình bày bài toán đường đi ngắn nhất (thuật toán Dijkstra) theo từng bước bảng dán nhãn rất rõ, kèm bài toán người đưa thư Trung Hoa và người du lịch (TSP). | Minh họa mạnh các mạng lưới giao thông, bản đồ đường bay, mạng máy tính và thuật toán tìm chu trình Euler (Fleury đơn giản). | Đi thẳng vào các định lý bậc chẵn lẻ của Euler, điều kiện đủ Hamilton và lập bảng nhãn ngắn gọn cho Dijkstra. |
| Chuyên đề 3 (Vẽ kĩ thuật) | Tập trung vào hình chiếu vuông góc của các khối đa diện, khối tròn xoay cơ bản và hai loại hình chiếu trục đo chuẩn TCVN. | Gắn với mô hình vật thể kiến trúc thực tế và đọc bản vẽ kỹ thuật có rãnh, lỗ khoét. | Nối trực tiếp từ Phép chiếu song song (Chương 5) sang quy ước hệ số biến dạng $p, q, r$ và kích thước hình chiếu. |

## 2. Cây phân dạng bài tập đầy đủ

### Nhóm A. Chuyên đề 1 (Phép biến hình trong mặt phẳng)

1. **Dạng A.1. Tìm tọa độ ảnh của điểm, phương trình ảnh của đường thẳng và đường tròn qua $T_{\vec{v}}, Đ_{Ox}, Đ_{Oy}, Đ_I, Q_{(O, \pm 90^\circ)}, V_{(I, k)}$.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: áp dụng biểu thức tọa độ trực tiếp hoặc tính ảnh tâm và bán kính $R' = |k|R$ cho đường tròn.
2. **Dạng A.2. Tìm ảnh qua phép hợp thành (đồng dạng) và bài toán ngược tìm tâm vị tự, tâm quay, vectơ tịnh tiến.** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: thực hiện liên tiếp phép quay rồi phép vị tự (thứ tự thực hiện rất quan trọng, phép biến hình nói chung không giao hoán!).
3. **Dạng A.3. Ứng dụng phép biến hình giải bài toán quỹ tích và dựng hình phẳng.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: điểm $M$ chạy trên đường tròn $(C)$, tìm quỹ tích trọng tâm $G$ của $\triangle ABM$ (dùng phép vị tự tâm hoặc tịnh tiến).

### Nhóm B. Chuyên đề 2 (Lý thuyết đồ thị)

1. **Dạng B.1. Đếm đỉnh, cạnh, tính bậc đỉnh và vận dụng định lý bắt tay $\sum \deg(v) = 2|E|$.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: bài toán giải đấu bóng đá, bắt tay trong hội nghị, kiểm tra xem một dãy bậc đỉnh (ví dụ `3, 3, 2, 1`) có vẽ được thành đồ thị không (tổng bậc lẻ nên không thể!).
2. **Dạng B.2. Nhận diện và tìm đường đi Euler, chu trình Euler (bài toán nét vẽ liền).** Mức độ: `TH`, `VD`. Dấu hiệu nhận biết: đồ thị liên thông có chu trình Euler $\iff$ mọi đỉnh đều bậc chẵn; có đường đi Euler (không khép kín) $\iff$ có đúng $2$ đỉnh bậc lẻ (điểm đầu và điểm cuối buộc phải là $2$ đỉnh bậc lẻ đó!).
3. **Dạng B.3. Tìm đường đi và chu trình Hamilton, bài toán Người du lịch (TSP) cỡ nhỏ.** Mức độ: `VD`. Dấu hiệu nhận biết: đi qua mỗi **đỉnh** đúng một lần rồi quay về điểm xuất phát với tổng chi phí nhỏ nhất (phân biệt với Euler là đi qua mỗi **cạnh** đúng một lần!).
4. **Dạng B.4. Tìm đường đi ngắn nhất giữa hai đỉnh trên đồ thị có trọng số dương (Thuật toán Dijkstra).** Mức độ: `TH`, `VD`, `VDC`. Dấu hiệu nhận biết: sơ đồ đường phố hoặc mạng máy tính có trọng số thời gian/chi phí dương, yêu cầu tìm đường ngắn nhất từ đỉnh $S$ đến đỉnh $T$.

### Nhóm C. Chuyên đề 3 (Một số yếu tố vẽ kĩ thuật)

1. **Dạng C.1. Đọc và đối chiếu 3 hình chiếu vuông góc (đứng, bằng, cạnh) của một vật thể 3D.** Mức độ: `NB`, `TH`. Dấu hiệu nhận biết: cho khối 3D có khuyết bậc hoặc lỗ trụ, chọn đúng bộ 3 hình chiếu vuông góc (lưu ý nét đứt cho cạnh khuất và quy tắc gióng thẳng hàng cao-rộng-dài).
2. **Dạng C.2. Tái dựng vật thể 3D (hoặc tính thể tích, diện tích bề mặt vật thể) từ 3 hình chiếu vuông góc.** Mức độ: `VD`, `VDC`. Dấu hiệu nhận biết: rất hay xuất hiện trong đề TSA (ĐH Bách khoa Hà Nội), cho 3 hình chiếu phẳng kèm kích thước, yêu cầu tính thể tích khối thực tế.
3. **Dạng C.3. Vẽ và tính kích thước trên hình chiếu trục đo vuông góc đều ($p = q = r = 1$) và xiên góc cân ($p = r = 1, q = 0,5$).** Mức độ: `TH`. Dấu hiệu nhận biết: chuyển kích thước thật $(x, y, z)$ sang kích thước bản vẽ trục đo (lưu ý trục $O'Y'$ trong xiên góc cân bị rút ngắn còn một nửa!).

## 3. Chiến lược đa hướng tiếp cận cho bài khó

**Bài toán mẫu (Chuyên đề 2, Mức độ VD, dạng cực hay ra trong đề TSA và ĐGNL).** Cho đồ thị vô hướng có trọng số gồm $5$ đỉnh $A, B, C, D, E$ và $8$ cạnh với trọng số như sau:
$$AB = 4, \quad AC = 2, \quad BC = 3, \quad BD = 4, \quad CD = 7, \quad CE = 11, \quad DE = 2, \quad BE = 8.$$
1. Xét xem đồ thị có tồn tại chu trình Euler hoặc đường đi Euler hay không. Nếu có, chỉ ra một đường đi Euler.
2. Tìm đường đi ngắn nhất và độ dài ngắn nhất từ đỉnh $A$ đến đỉnh $E$.

### Cách 1. Chuẩn tự luận bằng kiểm tra bậc đỉnh và lập bảng thuật toán Dijkstra

**Ý 1. Kiểm tra điều kiện Euler.**
Đồ thị liên thông. Liệt kê bậc các đỉnh:
$$\deg(A) = 2, \quad \deg(B) = 4, \quad \deg(C) = 4, \quad \deg(D) = 3, \quad \deg(E) = 3.$$
Kiểm tra định lý bắt tay: tổng bậc $= 2 + 4 + 4 + 3 + 3 = 16 = 2 \times 8$ (khớp đúng $8$ cạnh).
Vì đồ thị liên thông và có **đúng $2$ đỉnh bậc lẻ** là $D$ và $E$:
- Đồ thị **không có chu trình Euler** (vì còn đỉnh bậc lẻ).
- Đồ thị **có đường đi Euler**, và mọi đường đi Euler bắt buộc bắt đầu tại $D$ kết thúc tại $E$ (hoặc ngược lại). Một đường đi Euler hợp lệ qua đủ $8$ cạnh là:
  $$D \to B \to A \to C \to B \to E \to C \to D \to E.$$

**Ý 2. Lập bảng nhãn thuật toán Dijkstra từ đỉnh nguồn $A$ đến đích $E$.**
Ký hiệu nhãn `(khoảng cách, đỉnh trước)`, dấu `*` đánh dấu đỉnh đã chốt cố định ở bước đó:

| Bước | Tập đỉnh đã chốt | $A$ | $B$ | $C$ | $D$ | $E$ |
| --- | --- | --- | --- | --- | --- | --- |
| Khởi tạo | $\emptyset$ | **(0, -)\*** | $(\infty, -)$ | $(\infty, -)$ | $(\infty, -)$ | $(\infty, -)$ |
| Bước 1 (chốt $A = 0$) | $\{A\}$ | chốt | $(4, A)$ | **(2, A)\*** | $(\infty, -)$ | $(\infty, -)$ |
| Bước 2 (chốt $C = 2$) | $\{A, C\}$ | chốt | **(4, A)\*** | chốt | $(9, C)$ | $(13, C)$ |
| Bước 3 (chốt $B = 4$) | $\{A, C, B\}$ | chốt | chốt | chốt | **(8, B)\*** | $(12, B)$ |
| Bước 4 (chốt $D = 8$) | $\{A, C, B, D\}$ | chốt | chốt | chốt | chốt | **(10, D)\*** |

Giải thích bước tinh tế ở Bước 2: từ $C(2)$ đi qua $B$ có tổng $2 + 3 = 5 > 4$, nên nhãn của $B$ **giữ nguyên** $(4, A)$ chứ không cập nhật! Ở Bước 3, từ $B(4)$ đi qua $D$ có tổng $4 + 4 = 8 < 9$, nên cập nhật $D$ thành $(8, B)$. Ở Bước 4, từ $D(8)$ đi qua $E$ có tổng $8 + 2 = 10 < 12$, cập nhật $E$ thành $(10, D)$.
Truy ngược từ $E \leftarrow D \leftarrow B \leftarrow A$: đường đi ngắn nhất là **$A \to B \to D \to E$** với tổng độ dài bằng **$10$**.

### Cách 2. Kỹ thuật nhanh nhánh cận trực quan (đối chiếu và loại bẫy tham lam)

- **Bẫy tham lam cần tránh:** Nếu ở $A$ thấy cạnh $AC = 2$ nhỏ nhất nên vội chọn đi qua $C$, ta bị rơi vào các đường $A \to C \to B \to D \to E$ ($2 + 3 + 4 + 2 = 11$) hoặc $A \to C \to D \to E$ ($2 + 7 + 2 = 11$), đều thua đường tối ưu $10$!
- **Kỹ thuật cắt nhánh nhanh trong trắc nghiệm:**
  - Nhìn nhanh đường đi trực giác $A \to B \to D \to E$ cho tổng $4 + 4 + 2 = 10$. Ta có ngay cận trên $U = 10$.
  - Mọi cạnh có trọng số $\ge 10$ (như $CE = 11$) bị gạch bỏ lập tức.
  - Để đi tới $E$, ta chỉ có thể vào qua $BE = 8$ hoặc $DE = 2$.
    - Nếu vào $E$ qua cạnh $BE = 8$, vì khoảng cách ngắn nhất từ $A$ tới $B$ là $\min(AB = 4, AC + CB = 5) = 4$, nên mọi đường qua $BE$ đều dài ít nhất $4 + 8 = 12 > 10$ (loại ngay cạnh $BE$!).
    - Vậy bắt buộc phải vào $E$ qua cạnh $DE = 2$, quy bài toán về tìm đường ngắn nhất từ $A$ đến $D$ với cận trên $8$: $A \to B \to D = 8$ nhỏ hơn $A \to C \to D = 9$ và $A \to C \to B \to D = 9$. Chốt đáp số **$10$** chỉ trong 20 giây!

### Cách 3. Kiểm chứng tổng thể bằng liệt kê đường đi đơn không lặp đỉnh (và kiểm chứng định lý bắt tay)

Vì đồ thị chỉ có $5$ đỉnh, các đường đi đơn từ $A$ đến $E$ tách gọn theo bước đầu tiên rời khỏi $A$ (chỉ có 2 lối ra: $B$ hoặc $C$):
- Rời $A$ sang $B$ ($4$):
  - $A-B-E = 4 + 8 = 12$.
  - $A-B-D-E = 4 + 4 + 2 = 10$.
  - $A-B-C-D-E = 4 + 3 + 7 + 2 = 16$.
  - $A-B-C-E = 4 + 3 + 11 = 18$.
- Rời $A$ sang $C$ ($2$):
  - $A-C-E = 2 + 11 = 13$.
  - $A-C-D-E = 2 + 7 + 2 = 11$.
  - $A-C-B-E = 2 + 3 + 8 = 13$.
  - $A-C-B-D-E = 2 + 3 + 4 + 2 = 11$.

Giá trị nhỏ nhất trong cả $8$ đường đi đơn là $10$, khẳng định tuyệt đối không bỏ sót đường đi nào. (Trong thực tế học tập và Tin học 11, học sinh có thể kiểm chứng bài cỡ lớn 10 đến 20 đỉnh bằng đoạn mã Python Dijkstra 15 dòng).

### Bảng so sánh ba hướng tiếp cận

| Tiêu chí | Cách 1. Bảng nhãn Dijkstra chuẩn | Cách 2. Kỹ thuật cận trên và cắt nhánh | Cách 3. Liệt kê đường đi đơn (hoặc chạy mã Python) |
| --- | --- | --- | --- |
| Khi nào dùng | Bắt buộc trong bài tự luận, bài đồ thị cỡ trung bình (6 đến 12 đỉnh) và lập trình Tin học. | Thi trắc nghiệm TSA và ĐGNL cần đáp số nhanh trên đồ thị 5 đến 8 đỉnh. | Kiểm chứng đối chiếu cuối cùng cho đồ thị nhỏ (4 đến 6 đỉnh) để chắc chắn không tính nhầm bước cập nhật nhãn. |
| Ưu điểm | Đảm bảo tìm ra lời giải tối ưu toàn cục một cách máy móc, không phụ thuộc trực giác. | Loại bỏ tức thì các cạnh nặng và phát hiện ngay bẫy tham lam. | Dễ kiểm tra bằng mắt, khó nhầm thứ tự đỉnh truy ngược. |
| Giới hạn dễ sai | Quên kiểm tra điều kiện trọng số không âm (Dijkstra có thể sai nếu đồ thị có cạnh trọng số âm!) hoặc chọn sai đỉnh nhỏ nhất chưa chốt. | Với đồ thị dày đặc nhiều cạnh nhỏ gần bằng nhau, việc cắt nhánh bằng mắt dễ bỏ sót một đường vòng nhiều bước nhưng tổng trọng số nhỏ hơn. | Bùng nổ tổ hợp khi đồ thị có trên 7 đỉnh (không thể liệt kê tay). |

## 4. Các bẫy đề thi kinh điển

### Bẫy Phần II (Trắc nghiệm Đúng/Sai)

1. **Bẫy nhầm lẫn giữa Euler (cạnh) và Hamilton (đỉnh) ở Chuyên đề 2.**
   - Mệnh đề sai kinh điển: "Đồ thị có tất cả các đỉnh đều có bậc chẵn thì chắc chắn có chu trình Hamilton." (Sai! Điều kiện mọi đỉnh bậc chẵn trên đồ thị liên thông là điều kiện cần và đủ của chu trình **Euler**, không phải Hamilton; hai hình tam giác dính chung 1 đỉnh có mọi đỉnh bậc chẵn nhưng không có chu trình Hamilton!).
   - Mệnh đề sai 2: "Đồ thị có đúng 2 đỉnh bậc lẻ thì có thể bắt đầu đường đi Euler từ bất kỳ đỉnh nào." (Sai! Bắt buộc xuất phát tại một trong hai đỉnh bậc lẻ và kết thúc tại đỉnh bậc lẻ còn lại).

2. **Bẫy quên điều kiện liên thông trong định lý Euler.**
   Một đồ thị gồm hai hình tam giác tách rời nhau có $6$ đỉnh đều mang bậc $2$ (chẵn hết), nhưng **không có chu trình Euler** vì đồ thị không liên thông!

3. **Bẫy thứ tự thực hiện và công thức dấu của Phép biến hình ở Chuyên đề 1.**
   - Phép quay $Q_{(O, 90^\circ)}$ biến $M(x; y)$ thành $M'(-y; x)$, còn $Q_{(O, -90^\circ)}$ biến thành $M'(y; -x)$. Học sinh cực kỳ hay đảo ngược dấu trừ giữa $+90^\circ$ và $-90^\circ$! (Mẹo kiểm chứng tức thì trong 2 giây: thử điểm $A(1; 0)$ quay $+90^\circ$ ngược chiều kim đồng hồ lên đúng $B(0; 1) = (-y; x)$!).
   - Phép vị tự tâm $I(a; b)$ tỷ số $k$ biến đường thẳng $d$ thành $d'$ song song hoặc trùng $d$, biến đường tròn bán kính $R$ thành đường tròn bán kính **$|k|R$** (quên dấu trị tuyệt đối khi $k < 0$ làm ra bán kính âm!).
   - Hợp thành phép biến hình $F_2 \circ F_1$ thực hiện $F_1$ trước rồi $F_2$ sau, và nói chung $T_{\vec{v}} \circ Q_{(O, 90^\circ)} \neq Q_{(O, 90^\circ)} \circ T_{\vec{v}}$.

4. **Bẫy hệ số biến dạng $q = 0,5$ của Hình chiếu trục đo xiên góc cân ở Chuyên đề 3.**
   Mệnh đề hay gài: "Trên hình chiếu trục đo xiên góc cân, đoạn thẳng song song trục $OY$ có chiều dài $40\text{ mm}$ được vẽ với độ dài $40\text{ mm}$." Mệnh đề này **Sai**, vì $q = 0,5$ nên trên bản vẽ chỉ vẽ dài $20\text{ mm}$ (khác với hình chiếu trục đo vuông góc đều có $p = q = r = 1$).

5. **Bẫy quên nét đứt cho cạnh khuất trên hình chiếu vuông góc.**
   Trên 3 hình chiếu đứng, bằng, cạnh, rãnh khoét hoặc lỗ rỗng nằm phía sau mặt nhìn vẫn phải vẽ bằng **nét đứt**. Đề trắc nghiệm TSA thường đặt 4 phương án chỉ khác nhau đúng 1 nét đứt hay nét liền!

### Bẫy Phần III (Trả lời ngắn)

1. **Bẫy chọn đường đi tham lam trong bài toán Dijkstra.** Như bài toán mẫu ở Mục 3, học sinh đi theo cạnh ngắn nhất ngay bước đầu ($AC = 2$) rồi đi tiếp ra kết quả $11$ thay vì tối ưu $10$.
2. **Bẫy cộng số cạnh cần thêm để đồ thị có chu trình Euler (Bài toán người đưa thư Trung Hoa cơ bản).**
   Đồ thị có $4$ đỉnh bậc lẻ cần nối tối thiểu $\frac{4}{2} = 2$ cạnh ghép cặp (không phải $4$ cạnh) để biến tất cả thành bậc chẵn.
3. **Bẫy tỷ số diện tích qua phép vị tự tỷ số $k$.**
   Phép vị tự $V_{(I, -3)}$ biến tam giác có diện tích $S = 4$ thành tam giác có diện tích $S' = (-3)^2 \cdot 4 = 36$ (nhiều học sinh nhân với $3$ ra $12$ hoặc quên bình phương).

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

### Cấu trúc bài học riêng biệt cho từng chuyên đề

1. **Chuyên đề 1 (Phép biến hình):** Dùng mô hình **"Trước và Sau song song"**. Mọi phép biến hình trình bày theo 1 thẻ chuẩn 4 dòng: Hình ảnh tương tác trên lưới tọa độ $Oxy$ $\to$ Quy tắc thử nhanh bằng 2 điểm cơ sở $(1; 0)$ và $(0; 1)$ $\to$ Biểu thức tọa độ $\to$ Bảng ảnh của Đường thẳng và Đường tròn. Không bắt học sinh thuộc vẹt công thức quay $90^\circ$, hãy dạy cách thử nhanh điểm $(1; 0)$.
2. **Chuyên đề 2 (Lý thuyết đồ thị):** Tách bạch thành 3 khung trực quan:
   - **Thẻ Bắt tay và Bậc đỉnh:** Tự động đếm bậc và tô màu đỏ các đỉnh bậc lẻ, màu xanh các đỉnh bậc chẵn.
   - **Bảng đối chiếu 2 cột Euler vs Hamilton:** Cột trái nhấn mạnh **Cạnh** (có định lý bậc chẵn lẻ gọn đẹp), cột phải nhấn mạnh **Đỉnh** (chưa có điều kiện cần và đủ đơn giản, cần tư duy cắt nhánh).
   - **Hoạt ảnh từng bước Dijkstra:** Mỗi bước làm sáng đỉnh vừa chốt, tô sáng các cạnh đang xét cập nhật nhãn (relaxation), và giữ lại bảng trạng thái đầy đủ giống Cách 1.
3. **Chuyên đề 3 (Vẽ kĩ thuật):** Dùng bố cục **"4 góc phần tư chuẩn TCVN"** (Góc trên trái: Hình chiếu đứng; Góc dưới trái: Hình chiếu bằng gióng thẳng dọc; Góc trên phải: Hình chiếu cạnh gióng thẳng ngang; Góc dưới phải: Khối 3D trục đo có thể xoay kiểm chứng). Khi học sinh di chuột lên một bề mặt trên khối 3D, đúng mặt tương ứng sáng lên đồng thời trên cả 3 hình chiếu vuông góc!

## 6. Các khối Markdown Render cần hỗ trợ

### 6.1. Đã có sẵn trong Ahademy và giới hạn thực tế

- `cs-graph` hiện **đã có sẵn** trong `packages/domain/src/stem-blocks.ts`! Đây là tài sản cực tốt cho Chuyên đề 2 (Lý thuyết đồ thị): hỗ trợ `directed: true/false`, `nodes` với tọa độ `(x, y)`, và `edges` có `weight` (trọng số)!
- `math-2d` và `math-3d` hỗ trợ vẽ tĩnh một số hình phẳng và khối đa diện cơ bản.
- `ComarkMarkdownRenderer` hỗ trợ bảng GFM (đủ dùng để vẽ bảng từng bước thuật toán Dijkstra dạng tĩnh).

**Giới hạn thực tế phát hiện trong mã nguồn hiện tại:**
- `cs-graph` hiện chỉ là **đồ thị tĩnh một trạng thái**: chưa có thuộc tính tô màu nổi bật đỉnh/cạnh (`highlight`, `color`), chưa hiển thị bậc đỉnh `deg(v)`, chưa hỗ trợ **chạy từng bước thuật toán Dijkstra / đường đi Euler** (`steps` kèm nhãn `(dist, prev)` tại mỗi đỉnh), và chưa hỗ trợ đa cạnh (multigraph, như 7 cây cầu Königsberg có 2 cạnh song song nối cùng một cặp đỉnh! Hiện `cs-graph` vẽ các cạnh thẳng đè khít lên nhau!).
- `math-2d` chưa hỗ trợ vẽ đường tròn, đa giác khép kín (tam giác, hình vuông) và hoạt ảnh biến đổi hình học (tịnh tiến, quay góc $\varphi$, vị tự tâm $I$ tỷ số $k$) cho Chuyên đề 1.
- `math-3d` chưa hỗ trợ chế độ **3 hình chiếu vuông góc (orthographic multiview: Front, Top, Left)** liên kết với hình chiếu trục đo (isometric / oblique cabinet) và chưa vẽ được khối có rãnh khoét, hình trụ hay đường gióng kỹ thuật cho Chuyên đề 3.

### 6.2. Cần xây mới hoặc nâng cấp kèm đặc tả cú pháp

1. **Nâng cấp `cs-graph` hỗ trợ đa cạnh cong (multigraph), hiển thị bậc đỉnh, và từng bước thuật toán Dijkstra / Euler.**

````markdown
```cs-graph
{
  "directed": false,
  "showDegreeBadges": true,
  "algorithm": "dijkstra",
  "startNode": "A",
  "targetNode": "E",
  "nodes": [
    { "id": "A", "label": "A", "x": 40, "y": 100 },
    { "id": "B", "label": "B", "x": 140, "y": 40 },
    { "id": "C", "label": "C", "x": 140, "y": 160 },
    { "id": "D", "label": "D", "x": 240, "y": 50 },
    { "id": "E", "label": "E", "x": 300, "y": 120 }
  ],
  "edges": [
    { "from": "A", "to": "B", "weight": 4 },
    { "from": "A", "to": "C", "weight": 2 },
    { "from": "B", "to": "C", "weight": 3 },
    { "from": "B", "to": "D", "weight": 4 },
    { "from": "C", "to": "D", "weight": 7 },
    { "from": "C", "to": "E", "weight": 11 },
    { "from": "D", "to": "E", "weight": 2 },
    { "from": "B", "to": "E", "weight": 8 }
  ],
  "steps": [
    { "locked": ["A"], "labels": { "A": "0", "B": "4,A", "C": "2,A" }, "caption": "Khởi tạo tại A và cập nhật kề B, C." },
    { "locked": ["A", "C"], "labels": { "B": "4,A", "D": "9,C", "E": "13,C" }, "caption": "Chốt C(2). Đi C->B tổng 5 > 4 nên giữ B(4,A)." },
    { "locked": ["A", "C", "B"], "labels": { "D": "8,B", "E": "12,B" }, "caption": "Chốt B(4), cải thiện D xuống 8 và E xuống 12." },
    { "locked": ["A", "C", "B", "D", "E"], "highlightPath": ["A", "B", "D", "E"], "caption": "Chốt D(8) cập nhật E(10,D). Đường ngắn nhất dài 10." }
  ]
}
```
````

2. **Khối mới `geo-transform-2d` (Mô phỏng tương tác Phép biến hình phẳng Chuyên đề 1).**

````markdown
```geo-transform-2d
{
  "xDomain": [-6, 6],
  "yDomain": [-6, 6],
  "shape": {
    "kind": "polygon",
    "vertices": [[1, 1], [3, 1], [2, 3]],
    "labels": ["A", "B", "C"]
  },
  "transforms": [
    { "kind": "rotate", "center": [0, 0], "angleDeg": 90 },
    { "kind": "homothety", "center": [0, 0], "ratio": 1.5 }
  ],
  "showConstructionRays": true,
  "animateTransition": true
}
```
````

3. **Khối mới `tech-drawing-views` (Khung 4 ô đồng bộ 3 hình chiếu vuông góc và hình chiếu trục đo cho Chuyên đề 3).**

````markdown
```tech-drawing-views
{
  "projectionStandard": "TCVN_first_angle",
  "axonometricMode": "isometric",
  "solidModel": "stepped_block_with_slot",
  "dimensionsMm": { "length": 60, "width": 40, "height": 40, "slotWidth": 20, "slotDepth": 15 },
  "showHiddenLines": true,
  "showAlignmentGuides": true,
  "interactiveFaceHighlight": true
}
```
````

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT, Đại học và ĐGNL

### Cơ chế sinh bài tập tương tự

- **Chuyên đề 1:** Dùng cùng một đường tròn $(C): (x - 1)^2 + (y + 2)^2 = 4$, xoay vòng 5 phép biến hình cơ bản ($T_{\vec{v}}$, $Đ_{Ox}$, $Đ_I$, $Q_{(O, 90^\circ)}$, $V_{(I, -2)}$) và yêu cầu chọn phương trình ảnh $(C')$ đúng. Thêm `whatIfTwist` đảo ngược thứ tự hai phép biến hình để chứng minh tính không giao hoán.
- **Chuyên đề 2:** Tự động thay đổi trọng số 1 cạnh trong đồ thị mẫu (ví dụ giảm $BC$ từ $3$ xuống $1$) làm `whatIfTwist`: khi đó đường đi ngắn nhất đổi hẳn sang $A \to C \to B \to D \to E$ ($2 + 1 + 4 + 2 = 9$), rèn tư duy cập nhật nhãn Dijkstra thay vì học thuộc đường đi.
- **Chuyên đề 3:** Từ một khối đa diện có khoét rãnh, sinh bài tập chọn hình chiếu cạnh đúng trong 4 phương án (nhiễu 1: thiếu nét đứt cạnh khuất; nhiễu 2: đổi nhầm nét đứt thành nét liền; nhiễu 3: vẽ sai chiều cao rãnh).

### Liên kết đề thi chuẩn hóa

| Kỳ thi | Dạng xuất hiện điển hình | Tỷ trọng và độ khó |
| --- | --- | --- |
| Tốt nghiệp THPT (từ 2025) | Không thuộc phạm vi bắt buộc ra đề trực tiếp, nhưng tư duy tối ưu đường đi đồ thị và hình học biến hình giúp xử lý nhanh các bài toán thực tế Phần III (bài toán đường đi ngắn nhất, ghép hình đối xứng). | 0% đến 2% trực tiếp (giá trị bổ trợ tư duy vận dụng cao). |
| HSA (ĐHQG Hà Nội) | Thỉnh thoảng xuất hiện câu hỏi Phép tịnh tiến/quay/vị tự trên mặt phẳng $Oxy$ và bài toán đếm đường đi, bậc đỉnh đồ thị. | 4% đến 6% (mức TH đến VD). |
| V-ACT (ĐHQG TP.HCM) | Xuất hiện rải rác ở các câu tư duy logic mạng lưới kết nối, lịch trình giao hàng và bài toán đọc hình không gian từ hình chiếu phẳng. | 2% đến 4% (mức TH đến VD). |
| TSA (ĐH Bách khoa Hà Nội) | **Trọng điểm khai thác mạnh Chuyên đề Toán 11:** rất hay ra bài thuật toán Dijkstra, chu trình Euler/Hamilton (bài toán người đưa thư, người du lịch), và bài toán đọc 3 hình chiếu vuông góc tính thể tích vật thể 3D! | 6% đến 10% (lợi thế cạnh tranh trực tiếp cho thí sinh thi TSA). |

## 8. Những điểm có thể đang bỏ sót

### Sư phạm và nhận thức

- **Nhầm lẫn phạm vi ôn thi giữa "Chương trình chính khóa" và "Chuyên đề học tập 35 tiết".** Học sinh khối xã hội hoặc học sinh không chọn cụm chuyên đề Toán thường hoang mang khi thấy trên mạng vẫn giải bài tập Phép biến hình hoặc Lý thuyết đồ thị. Ahademy **bắt buộc phải gắn nhãn phân biệt rõ `track: "elective_topic"` (Chuyên đề tự chọn 35 tiết)** ngay trên thẻ chương và lịch học `StudentScheduleMachine`, tách riêng khỏi lộ trình lõi 105 tiết thi Tốt nghiệp THPT, đồng thời tự động gợi ý bật Chuyên đề 2 và 3 cho học sinh chọn mục tiêu thi **TSA (Bách khoa Hà Nội)**!
- **Lãng phí sự trùng lặp khổng lồ giữa Chuyên đề Toán 11 với Tin học 11 và Công nghệ 10-11.**
  - Chuyên đề 2 (Lý thuyết đồ thị) trùng gần như nguyên vẹn phần khái niệm và thuật toán Dijkstra với Tin học 11 (định hướng Khoa học máy tính).
  - Chuyên đề 3 (Vẽ kĩ thuật) trùng gần như nguyên vẹn với Công nghệ Thiết kế và Công nghệ 10 (Vẽ kĩ thuật cơ sở).
  Ahademy nên thiết kế **kho học liệu dùng chung liên môn** (shared interactive blocks `cs-graph` và `tech-drawing-views`) để học sinh chỉ cần học một lần nhưng hiểu xuyên suốt cả ba môn Toán, Tin và Công nghệ.

### UX và hiển thị di động

- **Hiển thị bảng thuật toán Dijkstra và bản vẽ 4 góc phần tư trên màn hình điện thoại.** Bảng Dijkstra có 6 đến 8 cột ngang (Bước + từng đỉnh) rất khó đối chiếu đồng thời với hình đồ thị ở phía trên khi cuộn dọc trên mobile. Cần thiết kế giao diện "Hình đồ thị ghim gọn nửa trên, thẻ bước Dijkstra trượt từng bước ở nửa dưới" (stepped card viewer) thay vì bắt người dùng cuộn lên cuộn xuống giữa hình vẽ và bảng chữ.

### Kỹ thuật dữ liệu và chấm điểm

- **Schema `ConceptPack` hiện chưa có trường phân biệt `core` và `elective_topic`.** Trong `packages/domain/src/curriculum.ts`, `ConceptPack` mới có `stage`, `gradeOrTrack`, `subject`, `topicSlug` chứ chưa có cờ `curriculumTrack: "core" | "elective_topic"` và `textbookMapping: { kntt, ctst, cd }`. Cần bổ sung trường này để bộ lọc tìm kiếm và máy lập kế hoạch học tập biết chương nào là bắt buộc, chương nào là chuyên đề chọn thêm.
- **Thiếu dạng bài "Tương tác chọn đường đi trực tiếp trên đồ thị" hoặc "Vẽ đường đi Euler".** Hiện `ExamQuestion` chỉ có 3 loại (nhiều lựa chọn, Đúng/Sai, trả lời ngắn số học). Trong Chuyên đề 2, nếu cho học sinh nhấp trực tiếp lần lượt lên các cạnh của `cs-graph` để vẽ trọn một đường đi Euler hoặc đường đi ngắn nhất rồi chấm tự động (so tổng trọng số và kiểm tra đủ cạnh), trải nghiệm học tập sẽ vượt xa việc chỉ điền mỗi con số `10`.
