---
topicId: math-12-ch05-phuong-phap-toa-do-oxyz
subject: math
grade: 12
chapterNumber: 5
title: Phương pháp tọa độ trong không gian Oxyz
gdpt2018Textbooks:
  kntt: "Chương V (Bài 14 đến Bài 17): Phương trình mặt phẳng, đường thẳng, mặt cầu"
  ctst: "Chương V (Bài 1 đến Bài 3): Phương trình mặt phẳng, đường thẳng, mặt cầu"
  cd: "Chương V (Bài 1 đến Bài 3): Phương trình mặt phẳng, đường thẳng, mặt cầu trong không gian"
examWeight:
  thptQuocGia: "20% đến 25% tổng điểm (thường 3 câu Phần I, 1 câu Phần II Đúng/Sai về radar hoặc quỹ đạo 3D, 1 đến 2 câu Phần III Trả lời ngắn về khoảng cách, góc hoặc cực trị Oxyz)"
  hsa: "16% đến 20% phần Tư duy định lượng"
  vact: "12% đến 15% phần Toán học"
  tsa: "16% đến 20% phần Tư duy Toán học"
estimatedStudyHours: 24
prerequisites:
  - math-10-ch07-phuong-phap-toa-do-oxy
  - math-11-ch07-quan-he-vuong-goc-khong-gian
  - math-12-ch02-vecto-he-toa-do-oxyz
unlocks:
  - university-linear-algebra-analytic-geometry
  - computer-graphics-3d-raycasting
---

# Chương 5. Phương pháp tọa độ trong không gian Oxyz

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Trực giác cốt lõi và cách giải thích đơn giản (ELI5)

Hình học không gian lớp 11 đòi hỏi trí tưởng tượng tốt để kẻ thêm đường phụ và chứng minh vuông góc. Chương 5 lớp 12 trao cho học sinh một phương pháp hoàn toàn mới là biến hình học không gian thành đại số tuyến tính với ba đối tượng cơ bản:

- **Mặt phẳng $(P): Ax + By + Cz + D = 0$** được định hình duy nhất bởi một điểm đi qua và một cây cột vuông góc cắm thẳng lên mặt bàn gọi là **vectơ pháp tuyến** $\vec{n} = (A; B; C)$. Mọi vectơ nằm trên mặt bàn đều vuông góc với cây cột đó nên tích vô hướng bằng $0$.
- **Đường thẳng $d$** giống như quỹ đạo bay thẳng đều của một chiếc máy bay: biết điểm xuất phát $M_0(x_0; y_0; z_0)$ và vectơ vận tốc (gọi là **vectơ chỉ phương** $\vec{u} = (a; b; c)$), tại thời điểm $t$ máy bay ở đúng tọa độ $(x_0 + at; y_0 + bt; z_0 + ct)$.
- **Mặt cầu $(S)$** là tập hợp mọi điểm cách trạm phát sóng $I(a; b; c)$ một khoảng không đổi đúng bằng bán kính phủ sóng $R$.

Khi đã chuyển sang phương trình, các bài toán hóc búa như khoảng cách giữa hai đường thẳng chéo nhau hay góc giữa đường thẳng và mặt phẳng chỉ còn là các công thức tích vô hướng và tích có hướng không cần kẻ hình phụ.

### Câu chuyện mở đầu thực tế

Một đài kiểm soát không lưu đặt tại gốc tọa độ $O(0; 0; 0)$ có vùng phủ sóng radar là mặt cầu bán kính $R = 500\text{ km}$. Một máy bay di chuyển theo đường thẳng từ vị trí $A(600; 200; 10)$ đến $B(-400; 400; 10)$ với vận tốc không đổi $800\text{ km/h}$. Cần tính chính xác máy bay xuất hiện trên màn hình radar trong bao lâu và thời điểm nào máy bay ở gần đài kiểm soát nhất. Bài toán hàng không thực tế này quy gọn về đúng ba thao tác Chương 5 là viết phương trình đường thẳng $AB$, tính khoảng cách từ tâm $O$ đến đường thẳng $AB$, và tính độ dài dây cung cắt mặt cầu.

### Mục tiêu năng lực học sinh cần đạt

1. Tính thành thạo **tích có hướng** $[\vec{u}, \vec{v}]$ của hai vectơ (chính thức được đưa vào Chương 5 trong GDPT 2018) để lập vectơ pháp tuyến của mặt phẳng, tính diện tích tam giác và thể tích khối tứ diện.
2. Viết đúng phương trình mặt phẳng (dạng tổng quát và đoạn chắn), phương trình đường thẳng (tham số và chính tắc), phương trình mặt cầu (chính tắc và khai triển), và đọc ngược được tâm, bán kính, vectơ pháp tuyến, vectơ chỉ phương không sai dấu.
3. Xử lý thành thạo vị trí tương đối, hình chiếu vuông góc, điểm đối xứng, đường vuông góc chung, khoảng cách và đủ 3 công thức góc trong không gian.
4. Biết lựa chọn chiến lược thông minh giữa **tọa độ hóa $Oxyz$** và **hình học thuần túy** khi gặp bài toán hình chóp, lăng trụ, tứ diện trong đề thi.
5. Giải được nhóm bài toán cực trị Oxyz mức VD và VDC (chùm mặt phẳng, đường tròn giao tuyến mặt cầu, cực trị tổng khoảng cách trên mặt phẳng và mặt cầu).

### So sánh ba bộ sách giáo khoa GDPT 2018

| Khía cạnh | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc bài học | 4 bài (Bài 14 Mặt phẳng; Bài 15 Đường thẳng; Bài 16 Công thức tính góc trong không gian; Bài 17 Mặt cầu). | 3 bài (Bài 1 Mặt phẳng; Bài 2 Đường thẳng; Bài 3 Mặt cầu). Gộp công thức tính góc vào Bài 2. | 3 bài (Bài 1 Mặt phẳng; Bài 2 Đường thẳng; Bài 3 Mặt cầu). Gộp công thức góc vào Bài 2. |
| Cách giới thiệu tích có hướng | Đặt tên "vectơ vuông góc với hai vectơ cho trước" và ký hiệu $[\vec{u}, \vec{v}]$ trong Bài 14 Mặt phẳng. | Trình bày công thức định thức cấp 2 cho $[\vec{u}, \vec{v}]$ ngay trong phần cặp vectơ chỉ phương của mặt phẳng. | Nhấn mạnh quy tắc tính nhanh theo 3 định thức con và kiểm tra lại bằng tích vô hướng bằng $0$. |
| Bài toán thực tế đặc trưng | Vùng phủ sóng radar, tia sáng chiếu xuống mặt phẳng, góc dốc đường hầm. | Quỹ đạo tàu ngầm, vệ tinh GPS, thiết kế mái vòm cầu. | Trạm phát sóng BTS, đường bay máy bay cắt không phận, góc nghiêng tấm pin mặt trời. |

---

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1. Phương trình mặt phẳng và khoảng cách

- **Dạng 1.1. Nhận diện vectơ pháp tuyến, điểm thuộc mặt phẳng và viết phương trình qua điểm và cặp vectơ chỉ phương** (Mức độ NB và TH). Gồm mặt phẳng trung trực đoạn thẳng, mặt phẳng đi qua 3 điểm không thẳng hàng, mặt phẳng đi qua 1 điểm và vuông góc với hai mặt phẳng cắt nhau.
- **Dạng 1.2. Phương trình mặt phẳng đoạn chắn và bài toán cực trị liên quan ba điểm $A(a;0;0), B(0;b;0), C(0;0;c)$** (Mức độ TH và VD). Dấu hiệu nhận biết là mặt phẳng đi qua điểm $M(x_0; y_0; z_0)$ cắt ba tia $Ox, Oy, Oz$ tại $A, B, C$ sao cho $M$ là trực tâm, trọng tâm tam giác $ABC$, hoặc thể tích $OABC$ nhỏ nhất (dùng Cauchy cho $\frac{x_0}{a} + \frac{y_0}{b} + \frac{z_0}{c} = 1$).
- **Dạng 1.3. Vị trí tương đối của hai mặt phẳng và khoảng cách từ điểm đến mặt phẳng** (Mức độ NB và TH). Nhấn mạnh công thức khoảng cách hai mặt phẳng song song phải quy đồng về cùng bộ hệ số $(A; B; C)$ trước khi lấy $\frac{|D_1 - D_2|}{\sqrt{A^2+B^2+C^2}}$.

### Dạng 2. Phương trình đường thẳng, hình chiếu và đối xứng

- **Dạng 2.1. Chuyển đổi giữa phương trình tham số và chính tắc, viết phương trình đường thẳng cơ bản** (Mức độ NB và TH). Gồm đường thẳng đi qua hai điểm, giao tuyến hai mặt phẳng, đường thẳng qua $M$ và vuông góc mặt phẳng $(P)$.
- **Dạng 2.2. Tìm hình chiếu vuông góc và điểm đối xứng của điểm lên mặt phẳng hoặc đường thẳng** (Mức độ TH và VD). Kỹ thuật tham số hóa tọa độ hình chiếu $H \in d$ theo $t$ rồi giải $\overrightarrow{MH} \cdot \vec{u}_d = 0$; với mặt phẳng $(P)$ thì viết đường thẳng qua $M$ nhận $\vec{n}_P$ làm VTCP rồi tìm giao điểm.
- **Dạng 2.3. Viết phương trình đường thẳng cắt hai đường thẳng chéo nhau và đường vuông góc chung** (Mức độ VD). Gọi $A \in d_1(t_1)$ và $B \in d_2(t_2)$, dùng điều kiện $\overrightarrow{AB}$ vuông góc cả $\vec{u}_1, \vec{u}_2$ (hoặc cùng phương với vectơ cho trước) để giải hệ 2 ẩn $t_1, t_2$.
- **Dạng 2.4. Vị trí tương đối hai đường thẳng và khoảng cách từ điểm đến đường thẳng, khoảng cách hai đường chéo nhau** (Mức độ TH và VD).
  - $d(M, d) = \frac{|[\overrightarrow{M_0 M}, \vec{u}_d]|}{|\vec{u}_d|}$
  - $d(d_1, d_2) = \frac{|[\vec{u}_1, \vec{u}_2] \cdot \overrightarrow{M_1 M_2}|}{|[\vec{u}_1, \vec{u}_2]|}$

### Dạng 3. Góc trong không gian $Oxyz$

- **Dạng 3.1. Tính góc giữa hai đường thẳng, giữa đường thẳng và mặt phẳng, giữa hai mặt phẳng** (Mức độ NB và TH). Ghi nhớ bộ ba công thức có dấu giá trị tuyệt đối ở tử số để góc luôn nằm trong $[0^\circ; 90^\circ]$.
- **Dạng 3.2. Tìm tham số $m$ hoặc lập phương trình đường thẳng, mặt phẳng thỏa mãn điều kiện góc cho trước** (Mức độ VD). Bình phương hai vế phương trình chứa $\cos$ hoặc $\sin$ và xử lý điều kiện tỉ số hệ số $(A : B : C)$.

### Dạng 4. Phương trình mặt cầu và tương giao

- **Dạng 4.1. Xác định tâm và bán kính mặt cầu, điều kiện tồn tại mặt cầu khai triển** (Mức độ NB). Kiểm tra điều kiện $a^2 + b^2 + c^2 - d > 0$ và lỗi chia đôi sai dấu hệ số của $x, y, z$.
- **Dạng 4.2. Lập phương trình mặt cầu ngoại tiếp tứ diện, mặt cầu có tâm thuộc đường thẳng và tiếp xúc mặt phẳng** (Mức độ TH và VD).
- **Dạng 4.3. Tương giao mặt cầu với mặt phẳng và đường thẳng (tiếp diện, đường tròn giao tuyến, dây cung, hình nón tiếp tuyến)** (Mức độ TH, VD và VDC). Quan hệ Pythagoras nền tảng $R^2 = d^2 + r^2$ cho đường tròn giao tuyến và $R^2 = d^2 + \frac{AB^2}{4}$ cho dây cung cắt bởi đường thẳng.

### Dạng 5. Tọa độ hóa bài toán hình học không gian cổ điển

- **Dạng 5.1. Gắn hệ trục $Oxyz$ cho hình chóp có cạnh bên vuông đáy, lăng trụ đứng, hình hộp chữ nhật** (Mức độ TH và VD). Đặt gốc $O$ tại chân đường cao vuông góc với đáy có sẵn hai cạnh vuông góc nhau (hình vuông, chữ nhật, tam giác vuông).
- **Dạng 5.2. Gắn hệ trục cho hình chóp đều, tứ diện đều, tam giác đáy đều hoặc hình thoi** (Mức độ VD). Chọn gốc $O$ tại trung điểm một cạnh đáy hoặc giao điểm hai đường chéo hình thoi để tọa độ các đỉnh có nhiều số $0$ và căn thức tối giản.

### Dạng 6. Cực trị hình học không gian $Oxyz$ (trọng tâm VD và VDC)

- **Dạng 6.1. Cực trị chùm mặt phẳng chứa đường thẳng cố định $d$** (Mức độ VD và VDC).
  - Tìm $(P) \supset d$ sao cho $d(A, (P))$ lớn nhất: $(P)$ đi qua $H$ (hình chiếu của $A$ lên $d$) và nhận $\overrightarrow{AH}$ làm vectơ pháp tuyến, khi đó $d_{\max} = AH$.
  - Tìm $(P) \supset d$ cắt mặt cầu $(S)$ theo đường tròn có bán kính nhỏ nhất: cần $d(I, (P))$ lớn nhất, quay về đúng bài toán phía trên!
- **Dạng 6.2. Cực trị góc giữa đường thẳng động và mặt phẳng hoặc đường thẳng cố định** (Mức độ VDC). Sử dụng hình chiếu vuông góc và bất đẳng thức góc tạo bởi đường thẳng với mặt phẳng là góc nhỏ nhất giữa đường thẳng đó với mọi đường thẳng nằm trong mặt phẳng.
- **Dạng 6.3. Cực trị điểm $M$ chạy trên mặt phẳng hoặc đường thẳng** (Mức độ VD và VDC). Gồm $\min(\alpha MA^2 + \beta MB^2 + \gamma MC^2)$ (tâm tỉ cự), $\min(MA + MB)$ và $\max|MA - MB|$ (kiểm tra cùng phía hay khác phía với $(P)$ bằng dấu tích $f(A)\cdot f(B)$).
- **Dạng 6.4. Cực trị điểm $M$ chạy trên mặt cầu $(S)$** (Mức độ VDC).
  - Cực trị biểu thức bậc nhất $Ax_M + By_M + Cz_M$: chính là khoảng cách từ $M \in (S)$ đến mặt phẳng $(P): Ax+By+Cz = 0$, cực trị đạt tại hai giao điểm của đường thẳng qua tâm $I$ vuông góc $(P)$ với mặt cầu $(S)$, hoặc dùng trực tiếp bất đẳng thức Cauchy-Schwarz.
  - Cực trị tổng $a MA + b MB$ với $M \in (S)$ (kỹ thuật **điểm giả lập tỷ lệ / phép nghịch đảo mặt cầu**): khi $IA \neq R$, chọn điểm $K$ trên tia $IA$ thỏa $IK \cdot IA = R^2$ sao cho $\triangle IMK \sim \triangle IAM$, biến $MA$ thành $\frac{R}{IK} MK$ rồi dùng bất đẳng thức tam giác $MK + MB \ge KB$.
  - Cực trị tiếp tuyến mặt cầu và mặt phẳng cực đối cực (mặt phẳng chứa các tiếp điểm từ $A$ đến $(S)$ có phương trình $(x_A - a)(x - a) + (y_A - b)(y - b) + (z_A - c)(z - c) = R^2$).

---

## 3. Chiến lược đa hướng tiếp cận cho bài khó

### Bài toán mẫu mức VDC (Cực trị tổng khoảng cách có hệ số trên mặt cầu)

**Đề bài.** Trong không gian $Oxyz$, cho mặt cầu $(S): x^2 + y^2 + z^2 = 4$ (tâm $O(0; 0; 0)$, bán kính $R = 2$) và hai điểm $A(1; 0; 0)$, $B(4; 3; 0)$. Điểm $M$ thay đổi trên mặt cầu $(S)$. Tìm giá trị nhỏ nhất của biểu thức $P = 2MA + MB$.

### Cách 1. Phương pháp chuẩn hình học bằng kỹ thuật điểm giả lập (tam giác đồng dạng)

1. Kiểm tra vị trí tương đối của $A$ và $B$ so với mặt cầu $(S)$: $OA = 1 < R = 2$ (điểm $A$ nằm trong mặt cầu), $OB = 5 > R = 2$ (điểm $B$ nằm ngoài mặt cầu).
2. Tỉ số $\frac{OA}{R} = \frac{1}{2}$ khớp đúng hệ số $2$ trước $MA$! Chọn điểm $K$ nằm trên tia $OA$ thỏa mãn hệ thức nghịch đảo:
   $$OA \cdot OK = R^2 = 4 \Rightarrow OK = \frac{4}{1} = 4 \Rightarrow K(4; 0; 0)$$
3. Xét hai tam giác $\triangle OMA$ và $\triangle OKM$ có chung góc $\widehat{MOA}$ và tỉ số hai cạnh kề bằng nhau:
   $$\frac{OA}{OM} = \frac{1}{2} = \frac{OM}{OK}$$
   Do đó $\triangle OMA \sim \triangle OKM$ (cạnh góc cạnh), suy ra $\frac{MA}{MK} = \frac{OA}{OM} = \frac{1}{2}$, hay $2MA = MK$ với mọi điểm $M$ thuộc mặt cầu $(S)$.
4. Thay vào biểu thức $P$:
   $$P = 2MA + MB = MK + MB \ge KB$$
5. Tính khoảng cách $KB$ với $K(4; 0; 0)$ và $B(4; 3; 0)$: $KB = \sqrt{(4-4)^2 + (3-0)^2 + 0^2} = 3$.
6. Kiểm tra điều kiện dấu bằng xảy ra: dấu bằng xảy ra khi $M$ nằm trên đoạn thẳng $KB$ (và đồng thời $M \in (S)$). Tuy nhiên phải **KIỂM TRA ĐOẠN $KB$ CÓ CẮT MẶT CẦU $(S)$ KHÔNG**!
   - Phương trình đường thẳng $KB$ là $x = 4, z = 0$ (chạy từ $y = 0$ đến $y = 3$).
   - Khoảng cách từ tâm $O(0;0;0)$ đến đường thẳng $KB$ bằng $4 > R = 2$!
   - **CẢNH BÁO QUAN TRỌNG:** Cả $K$ và $B$ cùng nằm ngoài mặt cầu và đoạn $KB$ không cắt mặt cầu $(S)$, nên bất đẳng thức $MK + MB \ge KB = 3$ **KHÔNG ĐẠT ĐƯỢC DẤU BẰNG**!
7. Đây chính là lý do phải xét đúng điểm $A$ và $B$ khi dấu bằng xảy ra (nếu đổi $B$ thành $B(-4; 3; 0)$, kiểm tra ngay đường thẳng $KB$ đi qua $K(4; 0; 0)$ và $B(-4; 3; 0)$ có phương trình $3x + 8y - 12 = 0, z = 0$, khoảng cách từ $O$ đến $KB$ là $\frac{12}{\sqrt{73}} \approx 1{,}404 < R = 2$, nên đoạn $KB$ **cắt mặt cầu $(S)$ tại hai điểm**, suy ra dấu bằng **đạt được** và $P_{\min} = KB = \sqrt{8^2 + 3^2} = \sqrt{73} \approx 8{,}54$!).
   - Còn với đề gốc $B(4; 3; 0)$ khi đoạn $KB$ không cắt $(S)$, vì $O, A, B$ cùng thuộc mặt phẳng $z = 0$, điểm $M$ tối ưu bắt buộc nằm trên đường tròn lớn $x^2 + y^2 = 4, z = 0$ (nếu $z_M \neq 0$ thì chiếu lên $Oxy$ làm cả $MA$ và $MB$ giảm). Đặt $M(2\cos t; 2\sin t; 0)$, cực tiểu của $f(t) = \sqrt{20 - 16\cos t} + \sqrt{29 - 16\cos t - 12\sin t}$ rơi vào góc $t \approx 0{,}282\text{ rad}$ với $P_{\min} \approx 5{,}24$ chứ tuyệt đối không phải $3$!

- **Khi nào dùng Cách 1.** Dùng cho mọi bài cực trị $k MA + MB$ với $M \in (S)$ khi $A$ trong mặt cầu và $B$ ngoài mặt cầu (và kiểm tra đoạn $KB$ cắt mặt cầu $(S)$).
- **Ưu điểm.** Giải gọn bài toán 3D bằng tam giác đồng dạng trong 1 phút.
- **Giới hạn dễ sai.** Bẫy chết người nhất của học sinh luyện thi là viết $MK + MB \ge KB$ rồi chốt ngay đáp án $KB$ mà quên kiểm tra xem đoạn thẳng $KB$ có cắt mặt cầu $(S)$ hay không! Ví dụ trên cố tình chỉ ra ranh giới giữa trường hợp cắt ($B(-4;3;0)$ cho $P_{\min} = \sqrt{73}$) và trường hợp không cắt ($B(4;3;0)$ cho $P_{\min} \approx 5{,}24 > 3$).

### Cách 2. Chuyển về mặt phẳng lớn $(OAB)$ và lượng giác hóa trên đường tròn giao tuyến

1. Do mặt cầu $(S)$ đối xứng qua mọi mặt phẳng đi qua tâm $O$, ta xét mặt phẳng $(Q)$ đi qua ba điểm $O, A, B$ (ở đây chính là mặt phẳng $z = 0$).
2. Với mọi điểm $M \in (S)$, nếu hình chiếu vuông góc của $M$ trên mặt phẳng $(Q)$ là $H$, ta có $OH \le R$, và bằng phép quay điểm $M$ quanh đường thẳng $AB$ hoặc hạ $z \to 0$, cực tiểu của $2MA + MB$ chắc chắn đạt tại một điểm nằm trên đường tròn lớn $(C) = (S) \cap (Q)$ có phương trình $x^2 + y^2 = 4, z = 0$.
3. Tham số hóa $M(2\cos t; 2\sin t; 0)$ với $t \in [-\pi; \pi]$:
   $$P(t) = 2\sqrt{(2\cos t - 1)^2 + 4\sin^2 t} + \sqrt{(2\cos t - 4)^2 + (2\sin t - 3)^2}$$
   $$P(t) = 2\sqrt{5 - 4\cos t} + \sqrt{29 - 16\cos t - 12\sin t}$$
4. Dùng đạo hàm $P'(t) = 0$ tìm nghiệm cực tiểu duy nhất.

- **Khi nào dùng.** Dùng được cho **mọi** bài toán điểm $M \in (S)$ bất kể đoạn $KB$ có cắt mặt cầu hay không, và bất kể hệ số $k$ có đẹp theo tỉ lệ $\frac{OA}{R}$ hay không!
- **Ưu điểm.** An toàn tuyệt đối, không bao giờ dính bẫy dấu bằng không đạt được.
- **Giới hạn dễ sai.** Nếu $O, A, B$ nằm trong mặt phẳng tổng quát không phải $Oxy$, bước dựng cơ sở trực chuẩn $(\vec{e}_1, \vec{e}_2)$ trong mặt phẳng $(OAB)$ tốn thời gian hơn.

### Cách 3. Kiểm chứng nhanh bằng Casio (`TABLE` trên đường tròn lớn)

1. Chuyển máy sang chế độ Radian (`R`). Nhập hàm $f(X) = 2\sqrt{5 - 4\cos X} + \sqrt{29 - 16\cos X - 12\sin X}$ vào chế độ `TABLE` (`MENU 8`), đặt `Start = 0`, `End = 1.5`, `Step = 0.05`.
2. Đọc cột $f(X)$ thấy giá trị giảm xuống cực tiểu quanh $X = 0{,}28$ với $f(0{,}28) \approx 5{,}240$, vượt xa giá trị ảo $KB = 3$, lập tức phát hiện bẫy dấu bằng không xảy ra.
3. Với bài toán có $B(-4; 3; 0)$ (đoạn $KB$ cắt mặt cầu), nhập $g(X) = 2\sqrt{5 - 4\cos X} + \sqrt{29 + 16\cos X - 12\sin X}$ chạy `TABLE` trên $[0; \pi]$ thấy cực tiểu đạt đúng $8{,}544 \approx \sqrt{73}$ tại $X \approx 1{,}30\text{ rad}$, xác nhận 100% đáp số hình học.

- **Khi nào dùng.** Luôn dùng sau Cách 1 để kiểm tra xem dấu bằng hình học có thực sự xảy ra trên mặt cầu hay không.
- **Ưu điểm.** Chỉ mất 30 giây để ngăn chặn hoàn toàn bẫy dấu bằng ảo ở câu điểm 10.
- **Giới hạn dễ sai.** Quên chuyển máy sang Radian hoặc quét khoảng quá hẹp làm bỏ sót cực tiểu nằm ở cung âm $t \in [-\pi; 0]$.

---

## 4. Các bẫy đề thi kinh điển

### Bẫy trong Phần II (Đúng/Sai)

1. **Bẫy dùng $\cos$ thay vì $\sin$ cho góc giữa đường thẳng và mặt phẳng.** Công thức đúng là $\sin(d, (P)) = \frac{|\vec{u} \cdot \vec{n}|}{|\vec{u}||\vec{n}|}$. Mệnh đề Phần II thường tính $\cos$ rồi suy ra góc phụ $90^\circ - \alpha$ để gài bẫy học sinh nhầm công thức.
2. **Bẫy thiếu điều kiện tồn tại mặt cầu $a^2 + b^2 + c^2 - d > 0$ và chia đôi sai dấu tâm.** Với phương trình $x^2 + y^2 + z^2 - 4x + 6y - 2z + 15 = 0$, ta có $a^2 + b^2 + c^2 - d = 4 + 9 + 1 - 15 = -1 < 0$, nên đây **không phải** phương trình mặt cầu. Ngoài ra, nếu hệ số của $x^2, y^2, z^2$ là $2$ (như $2x^2 + 2y^2 + 2z^2 - 4x + \dots = 0$) mà học sinh quên chia hai vế cho $2$ trước khi tìm tâm sẽ sai cả tâm lẫn bán kính.
3. **Bẫy tính khoảng cách hai mặt phẳng song song chưa đồng nhất hệ số $(A; B; C)$.** Cho $(P): x - 2y + 2z - 3 = 0$ và $(Q): 2x - 4y + 4z + 5 = 0$. Nếu lấy $\frac{|-3 - 5|}{\sqrt{1^2+2^2+2^2}} = \frac{8}{3}$ là **Sai**; phải chia phương trình $(Q)$ cho $2$ thành $x - 2y + 2z + \frac{5}{2} = 0$ để ra khoảng cách đúng $\frac{|-3 - 2{,}5|}{3} = \frac{11}{6}$.
4. **Bẫy đường thẳng song song hoặc trùng nhau với mặt phẳng, hoặc hai đường thẳng song song nhầm thành cắt nhau.** Khi xét vị trí tương đối hai đường thẳng $d_1, d_2$ có $\vec{u}_1$ cùng phương $\vec{u}_2$, học sinh quên lấy một điểm $M_1 \in d_1$ thay vào $d_2$ để phân biệt song song và trùng nhau.
5. **Bẫy chọn sai vectơ chỉ phương từ phương trình chính tắc bị đổi dấu ẩn.** Phương trình $\frac{1 - x}{2} = \frac{y + 3}{-1} = \frac{z}{4}$ có vectơ chỉ phương là $(-2; -1; 4)$, không phải $(2; -1; 4)$, vì tử số đầu tiên là $1 - x = -(x - 1)$.

### Bẫy trong Phần III (Trả lời ngắn)

1. **Bẫy tính bán kính $r$ đường tròn giao tuyến nhầm với đường kính $2r$ hoặc diện tích $\pi r^2$.** Trong bài toán radar hay cắt mặt cầu, đề có thể hỏi "độ dài đoạn đường máy bay nằm trong vùng phủ sóng" (chính là dây cung $AB = 2\sqrt{R^2 - d^2}$, học sinh hay quên nhân $2$!).
2. **Bẫy quên kiểm tra dấu bằng trong bài cực trị tổng khoảng cách trên mặt cầu hoặc mặt phẳng.** Khi lấy đối xứng điểm $A$ qua $(P)$ cho bài toán $\min(MA + MB)$ mà hai điểm $A, B$ vốn đã nằm **khác phía** với $(P)$, học sinh máy móc lấy đối xứng thêm lần nữa làm kết quả sai hoàn toàn.
3. **Bẫy tọa độ hóa đặt sai tỷ lệ độ dài cạnh đáy (đặc biệt với tam giác đều và hình thoi góc $60^\circ$).** Với tam giác đều cạnh $a$ có $O$ là trung điểm $BC$, tọa độ $A$ trên trục $Oy$ là $\left(0; \frac{a\sqrt{3}}{2}; 0\right)$, nhiều học sinh nhầm thành $(0; a; 0)$.

---

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Bảng đối chiếu "3 công thức góc trong 1 khung nhìn".** Đặt song song ba cột (Đường với Đường, Đường với Mặt, Mặt với Mặt), tô nổi bật duy nhất chữ **$\sin$** ở cột giữa (Đường với Mặt) để đóng dấu trí nhớ thị giác.
2. **Ma trận quyết định "Tọa độ hóa $Oxyz$ hay Hình học thuần túy?"** Trình bày bảng tiêu chí rõ ràng ngay trước phần bài tập tổng hợp:

| Cấu trúc hình học | Nên chọn Tọa độ hóa $Oxyz$ | Nên chọn Hình học thuần túy |
| --- | --- | --- |
| Chóp có cạnh bên vuông đáy, đáy vuông hoặc chữ nhật | Ưu tiên số 1 (đặt tọa độ mất 15 giây, tính mọi góc/khoảng cách không cần dựng hình phụ). | Chỉ nhanh khi hỏi góc cạnh bên với đáy trực tiếp. |
| Lăng trụ đứng, hình hộp chữ nhật, hình lập phương | Ưu tiên số 1, đặc biệt khi tính khoảng cách hai đường chéo nhau phức tạp. | Chỉ nên dùng khi có sẵn đường vuông góc chung lộ rõ. |
| Chóp nghiêng không rõ chân đường cao hoặc hình cầu ngoại tiếp phức tạp | Tốn thời gian tìm tọa độ đỉnh $S$ bằng hệ phương trình bậc 2. | Ưu tiên hình học thuần túy xác định hình chiếu chân đường cao trước. |

3. **Sơ đồ 3 bước giải bài toán thực tế Radar và Đường bay.** Chuẩn hóa gồm: Bước 1 chuyển vận tốc và hướng bay sang phương trình tham số $M(t) = A + t\vec{v}$; Bước 2 thế vào phương trình mặt cầu hoặc tính khoảng cách $d(I, d)$; Bước 3 giải ra khoảng thời gian $t \in [t_1; t_2]$ và kiểm tra điều kiện thực tế $t \ge 0$.
4. **Cảnh báo "Kiểm tra dấu bằng" đính kèm mọi bài cực trị Oxyz.** Mọi lời giải cực trị trên mặt phẳng và mặt cầu phải có bước cuối riêng tên là "Kiểm tra điểm rơi $M_0$ tồn tại".

---

## 6. Các khối Markdown Render cần hỗ trợ

### Khối đã có sẵn trong Ahademy

- `StemMarkdownRenderer.tsx`: hỗ trợ `\vec`, `\cdot`, `\perp`, `\parallel`, `\frac`, `\sqrt`, `\begin{cases}` cho phương trình tham số đường thẳng và hệ phương trình tương giao.
- Fence `math-3d`: hiển thị sẵn các hình chóp, tứ diện, lăng trụ và hệ trục $Oxyz$ dạng khung dây, hỗ trợ quay camera theo góc cố định.

### Khối cần xây mới hoặc nâng cấp (kèm đề xuất cú pháp)

#### 1. Nâng cấp `math-3d` v2 cho Mặt phẳng bán trong suốt, Đường thẳng vô hạn, Mặt cầu và Đường tròn giao tuyến [Ưu tiên P0, nâng cấp]

`Math3DBlockSpec` trong `packages/domain/src/stem-blocks.ts` hiện không vẽ được mặt phẳng, không vẽ được mặt cầu $(I, R)$, không vẽ được giao tuyến đường tròn hay đoạn vuông góc hạ từ tâm $I$ xuống mặt phẳng/đường thẳng. Đây là thiếu hụt lớn nhất khi minh họa Chương 5.

````markdown
```math-3d
{
  "preset": "axes_oxyz",
  "cameraAzimuthDeg": 36,
  "cameraElevationDeg": 22,
  "interactiveOrbit": true,
  "spheres": [
    { "id": "S", "center": [0, 0, 0], "radius": 2.5, "opacity": 0.18, "labelLatex": "(S)" }
  ],
  "planes": [
    { "id": "P", "normal": [1, 1, 1], "d": -2.5, "size": 5, "opacity": 0.25, "labelLatex": "(P)" }
  ],
  "lines": [
    { "id": "d", "point": [-3, 1, 0.5], "direction": [2, -0.5, 0.2], "labelLatex": "d" }
  ],
  "intersections": [
    { "kind": "plane_sphere_circle", "planeId": "P", "sphereId": "S", "highlightCenter": true, "showRightTriangle": true }
  ]
}
```
````

#### 2. Nâng cấp parser LaTeX hỗ trợ hệ phương trình chính tắc, `\overrightarrow{AB}`, định thức tích có hướng `\begin{vmatrix}` có cỡ lớn, và `\begin{aligned}` [Ưu tiên P0, nâng cấp]

`stem-math-tokens.ts` đã hỗ trợ `\begin{vmatrix}` nhưng thiếu `\overrightarrow{AB}` cho vectơ nối hai điểm và thiếu `\begin{aligned}` cho chuỗi rút gọn phương trình mặt phẳng hoặc hệ 3 ẩn giải giao điểm.

#### 3. Khối Interactive Lab `OxyzGeometrySandboxLab` [Ưu tiên P1, xây mới]

Cho phép học sinh:
- Trượt tham số $D$ của mặt phẳng $(P): Ax + By + Cz + D = 0$ đi xuyên qua mặt cầu $(S)$ để quan sát trực tiếp $d(I, (P))$ thay đổi và bán kính đường tròn giao tuyến $r = \sqrt{R^2 - d^2}$ phồng to rồi thu nhỏ thành điểm tiếp xúc.
- Chế độ "Thử thách đặt trục tọa độ hóa": cho một hình chóp hoặc lăng trụ, học sinh chọn đỉnh làm gốc $O$ và thấy ngay số lượng tọa độ $0$ xuất hiện trên các đỉnh.

#### 4. Khối MDC `::casio-oxyz-workflow` [Ưu tiên P1, xây mới]

Hướng dẫn bấm tích có hướng `VctA × VctB` trên Casio fx-580VN X / fx-880BTG (`MENU 5`) kết hợp tính nhanh thể tích tứ diện $\frac{1}{6}|[\overrightarrow{AB}, \overrightarrow{AC}] \cdot \overrightarrow{AD}|$ và khoảng cách hai đường thẳng chéo nhau trong 20 giây mà không cần tính định thức tay dễ sai dấu.

---

## 7. Cấu trúc bài tập tương tự và liên kết đề thi

### Ma trận phân bổ kho bài tập tương tự

| Mã phân dạng | Số bài mẫu đề xuất | Mức độ | Dạng câu hỏi tương ứng |
| --- | --- | --- | --- |
| `M12-C5-D1` (Mặt phẳng và khoảng cách) | 12 bài (4 NB, 4 TH, 4 VD) | NB đến VD | Phần I, Phần II |
| `M12-C5-D2` (Đường thẳng, hình chiếu, đối xứng) | 12 bài (3 NB, 5 TH, 4 VD) | NB đến VD | Phần I, Phần II, Phần III |
| `M12-C5-D3` (Ba công thức góc không gian) | 8 bài (3 NB, 3 TH, 2 VD) | NB đến VD | Phần I, Phần II |
| `M12-C5-D4` (Mặt cầu và tương giao thực tế radar/BTS) | 12 bài (3 NB, 4 TH, 5 VD) | NB đến VD | Phần I, Phần II, Phần III |
| `M12-C5-D5` (Tọa độ hóa hình học không gian) | 10 bài (4 VD, 6 VDC) | VD đến VDC | Phần III |
| `M12-C5-D6` (Cực trị Oxyz mặt phẳng, đường thẳng, mặt cầu) | 12 bài (4 VD, 8 VDC) | VD đến VDC | Phần III, ĐGNL |

### Liên kết đề thi THPT và ĐGNL

- **Đề THPT Quốc gia (từ 2025).** Chương 5 luôn chiếm 20% đến 25% số điểm, và là nơi xuất hiện câu hỏi thực tế 3D đẹp nhất của đề (máy bay bay vào vùng phủ sóng radar, quỹ đạo tên lửa/tàu ngầm, thiết kế mái kính kiến trúc trong Phần II Đúng/Sai và Phần III Trả lời ngắn). Câu phân loại 9,5 đến 10 điểm thường nằm ở bài toán cực trị mặt cầu hoặc bài toán hình học không gian giải nhanh bằng tọa độ hóa.
- **ĐGNL HSA và TSA.** Chú trọng tốc độ xử lý tích có hướng, khoảng cách hai đường chéo nhau, hình chiếu vuông góc và cực trị chùm mặt phẳng chứa đường thẳng cố định.
- **ĐGNL V-ACT.** Thường lồng ghép bài toán định vị không gian 3D (GPS, vùng phủ sóng) với dữ liệu thực tế dài, đòi hỏi đọc nhanh tọa độ tâm và bán kính.

---

## 8. Những điểm có thể đang bỏ sót (Blind Spots)

1. **Học sinh lệ thuộc tọa độ hóa quá mức làm mất kỹ năng nhìn hình học trong bài cực trị Oxyz.** Nghịch lý của Chương 5 là bài hình học cổ điển (chóp, lăng trụ) giải bằng tọa độ hóa thì rất nhanh, nhưng bài **cực trị Oxyz** (chùm mặt phẳng, đường tròn giao tuyến nhỏ nhất, tiếp tuyến mặt cầu) lại cần tư duy hình học không gian thuần túy (hạ vuông góc, bất đẳng thức tam giác, tam giác đồng dạng) mới ra kết quả trong 2 phút. Bài học cần chỉ rõ hai chiều ngược nhau này để học sinh không sa lầy vào việc khai triển đại số 3 biến $x, y, z$ bế tắc.
2. **Bẫy ký hiệu mẫu bằng $0$ trong phương trình chính tắc đường thẳng.** SGK GDPT 2018 quy định phương trình chính tắc $\frac{x-x_0}{a} = \frac{y-y_0}{b} = \frac{z-z_0}{c}$ chỉ viết khi $a, b, c$ đều khác $0$. Tuy nhiên nhiều đề thi thử vẫn dùng quy ước ngầm có mẫu bằng $0$ (như $\frac{x-1}{0}$ hiểu là $x = 1$). Cần ghi chú rõ quy ước chuẩn SGK để học sinh không bị sai ở các câu Phần II hỏi dạng phương trình chính tắc có tồn tại hay không.
3. **Khó khăn khi hiển thị hình 3D phức tạp (mặt phẳng cắt mặt cầu kèm tam giác vuông $I, H, M$) trên điện thoại 375px.** Nếu nhồi đầy nhãn $I, H, M, R, r, d, (P), (S)$ vào một khung hình nhỏ, các nhãn chữ sẽ chồng chéo lên nhau. Khối `math-3d` cần hỗ trợ chế độ nhấn bật từng lớp hiển thị (layer toggles: Hiện mặt cầu, Hiện giao tuyến, Hiện tam giác vuông $IHM$) và nút phóng to toàn màn hình.
4. **Thiếu bài tập kiểm tra "phản xạ dấu bằng" cho cực trị Oxyz.** Như đã chứng minh ở Bài toán mẫu Phần 3, nhiều học sinh thuộc lòng công thức $MK + MB \ge KB$ nhưng không bao giờ kiểm tra đoạn $KB$ có cắt mặt cầu $(S)$ hay không. Cần tạo một mini-drill 5 câu trong bài học chuyên luyện kiểm tra điều kiện điểm rơi tồn tại (đoạn thẳng cắt mặt phẳng, đoạn thẳng cắt mặt cầu, hoặc đường thẳng song song mặt phẳng).
5. **Liên kết liên môn sang Tin học 12 và Đồ họa máy tính (Ray-Sphere Intersection).** Thuật toán kiểm tra tia sáng giao mặt cầu hay phản xạ qua mặt phẳng trong Chương 5 chính là lõi toán học của công nghệ Ray Tracing trong game 3D và thiết kế đồ họa. Một hộp mở rộng ngắn 3 dòng sẽ tăng mạnh hứng thú học tập cho học sinh khối A01 và đam mê công nghệ.
