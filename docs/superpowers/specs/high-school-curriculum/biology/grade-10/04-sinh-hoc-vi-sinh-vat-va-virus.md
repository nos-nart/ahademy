---
topicId: bio-10-04
subject: biology
grade: 10
chapterNumber: 4
title: "Sinh học vi sinh vật và virus"
gdpt2018Textbooks:
  kntt: "Chương 6 (Bài 20-23: Vi sinh vật, Trao đổi chất, sinh trưởng và sinh sản, Ứng dụng, Thực hành) và Chương 7 (Bài 24-25: Khái quát virus, Bệnh do virus và thành tựu)"
  ctst: "Chương 5 (Bài 22-28: Vi sinh vật, Thực hành, Tổng hợp và phân giải, Sinh trưởng sinh sản, Công nghệ vi sinh vật, Ứng dụng, Lên men) và Chương 6 (Bài 29-31: Virus, Ứng dụng y học, Thực hành)"
  cd: "Chủ đề 8 (Bài 17-20: Vi sinh vật, Sinh trưởng và sinh sản, Tổng hợp và phân giải, Thành tựu công nghệ vi sinh vật) và Chủ đề 9 (Bài 21-22: Khái quát virus, Lây truyền, phòng chống và ứng dụng)"
examWeight:
  thptQuocGia2025: "Trọng số trực tiếp 5-8%, xuất hiện mạnh ở các câu ứng dụng thực tiễn (lên men, kháng sinh, vaccine, dịch tễ virus) và nối trực tiếp sang operon lac, miễn dịch lớp 11-12"
  dgnl: "Rất được ưa chuộng trong HSA, V-ACT và TSA (3-5 câu mỗi đề), nổi bật với đường cong sinh trưởng vi khuẩn, biểu đồ kháng sinh và chu trình nhân lên của virus/retrovirus"
estimatedStudyHours: 14
prerequisites:
  - bio-10-01
  - bio-10-02
unlocks:
  - bio-10-05
  - bio-11-02
  - bio-12-01
  - bio-12-05
  - bio-12-06
---

# Chương 4: Sinh học vi sinh vật và virus

## 1. Bắt đầu nhẹ nhàng: Vì sao chương này dễ nắm hơn em nghĩ?

Chương này có vẻ dài vì đụng chạm tới đủ thứ từ vi khuẩn, nấm men, làm sữa chua đến virus, kháng sinh và vaccine. Nhưng bí quyết để em nắm trọn chương rất nhanh nằm ở việc đặt đúng ranh giới giữa hai nhân vật chính: **vi sinh vật (có cấu tạo tế bào)** và **virus (chưa có cấu tạo tế bào)**. Chỉ cần phân biệt được điểm này, hầu hết các câu hỏi cơ chế, thuốc men và thực tiễn đời sống tự động sáng tỏ.

Hãy hình dung câu chuyện như sau:

- **Vi khuẩn giống như một tiệm bánh di động tự chủ.** Nó có đủ lò nướng (ribosome $70\text{S}$), kho nguyên liệu và nguồn điện (tạo ATP riêng) để tự ăn, tự lớn và tự mở thêm một tiệm y hệt sau mỗi 20 phút nhờ tỉ lệ $S/V$ khổng lồ. Trên đường đi, nó tiết enzyme ra ngoài làm sữa chua, nước mắm, tương, bánh mì hoặc xử lí rác thải.
- **Virus lại chỉ giống một chiếc USB chứa đoạn mã độc bọc trong lớp vỏ nhựa (capsid).** Đặt trên mặt bàn, chiếc USB hoàn toàn bất động, không ăn, không thở, không tự nhân đôi được. Nhưng khi cắm đúng cổng nhận diện (thụ thể bề mặt) của máy tính tế bào chủ, nó chiếm quyền CPU (ribosome của vật chủ) để ép máy tính sao chép ra hàng nghìn chiếc USB mới rồi phá cửa thoát ra ngoài.

Hình ảnh đó giải thích ngay những chuyện quen thuộc hằng ngày: tại sao uống thuốc kháng sinh (vốn đánh vào thành tế bào hoặc ribosome vi khuẩn) lại **vô dụng khi cảm cúm do virus**, tại sao rửa tay bằng xà phòng 20 giây lại làm bất hoạt được virus cúm hay SARS-CoV-2 (xà phòng hòa tan lớp màng bọc lipid khiến gai bám bị rụng), và tại sao hũ sữa chua phải ủ ấm khoảng $40 - 45^\circ\text{C}$ mới đông mịn vị chua thanh.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
So với chương trình 2006, GDPT 2018 cắt giảm tên phân loại dài dòng để tăng mạnh phần công nghệ vi sinh vật, các bệnh virus mới nổi (HIV, cúm, SARS-CoV-2), miễn dịch vaccine và ứng dụng phage/vector virus. Ba bộ sách có bốn điểm khác nhau:

| Tiêu chí | Kết nối tri thức (KNTT) | Chân trời sáng tạo (CTST) | Cánh diều (CD) |
| --- | --- | --- | --- |
| Cấu trúc Công nghệ vi sinh vật | Gộp vai trò và ứng dụng vào Bài 22 | Tách 2 bài: Bài 26 (Công nghệ) và Bài 27 (Ứng dụng thực tiễn) | Tách Bài 20 riêng về Thành tựu và triển vọng nghề nghiệp |
| Thực hành phương pháp nghiên cứu | Gộp nhuộm Gram, quan sát và lên men vào Bài 23 | Tách 2 bài thực hành: Bài 23 (nghiên cứu) và Bài 28 (lên men) | Lồng ghép quan sát nấm men, sữa chua, muối chua vào bài lý thuyết |
| Virus và vaccine | Nhấn mạnh virus trần vs có màng bọc, 5 bước nhân lên, HIV và cơ chế vaccine | Nhấn mạnh ứng dụng y học (interferon, vaccine, liệu pháp gene) và thuốc trừ sâu NPV | Nhấn mạnh đường lây truyền (hô hấp, tiêu hóa, máu, truyền dọc) và phòng dịch |
| Sinh trưởng vi khuẩn | 4 pha nuôi cấy không liên tục, $N = N_0 \cdot 2^n$ và nuôi cấy liên tục | Bài tập tính thời gian thế hệ $g$ và giải thích từng pha trên đồ thị $\log N$ | Bảng số liệu sinh trưởng *E. coli* và so sánh tốc độ phân chia các loài |
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Mỗi thẻ dạng bài bên dưới đều bắt đầu từ **Hiểu gốc vấn đề** rồi dẫn em qua ba ví dụ từ khởi động đến mức đề thi thật.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Phân loại vi sinh vật và ma trận 4 kiểu dinh dưỡng" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đừng cố học vẹt tên bốn kiểu dinh dưỡng như bốn câu thần chú rời rạc. Bất kỳ sinh vật nào muốn sống đều cần trả lời đúng **2 câu hỏi độc lập**:
1. **Lấy năng lượng từ đâu?** Nếu từ ánh sáng $\to$ **Quang**; nếu từ phản ứng hóa học $\to$ **Hóa**.
2. **Lấy nguyên tử Carbon để xây xác tế bào từ đâu?** Nếu từ khí $CO_2$ (vô cơ) $\to$ **Tự dưỡng**; nếu từ chất hữu cơ (đường, amino acid...) $\to$ **Dị dưỡng**.

Ghép hai câu trả lời lại ta có ngay lưới tọa độ $2 \times 2$:

| Nguồn năng lượng \ Nguồn carbon | $CO_2$ (Tự dưỡng) | Chất hữu cơ (Dị dưỡng) |
| --- | --- | --- |
| **Ánh sáng (Quang)** | **Quang tự dưỡng** (vi khuẩn lam, tảo đơn bào) | **Quang dị dưỡng** (vi khuẩn không lưu huỳnh màu lục/tía) |
| **Chất hóa học (Hóa)** | **Hóa tự dưỡng** (vi khuẩn oxy hóa $NH_3, H_2S, Fe^{2+}$) | **Hóa dị dưỡng** (nấm men, nấm mốc, *E. coli*, vi khuẩn lactic) |

Đồng thời nhớ rạch ròi cấu tạo tế bào: vi khuẩn và cổ khuẩn là **nhân sơ**; nấm men, nấm mốc, tảo đơn bào, động vật nguyên sinh là **nhân thực**; còn **virus** chưa có cấu tạo tế bào nên không đứng vào bất kỳ nhóm nhân sơ hay nhân thực nào.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Xác định kiểu dinh dưỡng của bốn loài vi sinh vật nuôi trong các điều kiện sau:
1. Vi khuẩn lam nuôi trong bình nước khoáng sục $CO_2$ và đặt ngoài ánh sáng.
2. Vi khuẩn *Nitrosomonas* nuôi trong tối với muối $NH_4^+$, $O_2$ và $CO_2$.
3. Nấm men *Saccharomyces* nuôi trong bình nước đường glucose đặt trong tối.
4. Vi khuẩn không lưu huỳnh màu tía nuôi trong bình chứa acid hữu cơ, không có $CO_2$ và được chiếu sáng.

:::step-walkthrough
::step{number="1" title="Tách riêng nguồn năng lượng và nguồn carbon cho từng bình"}
- Bình 1: Ánh sáng (Quang) + $CO_2$ (Tự dưỡng) $\implies$ **Quang tự dưỡng**.
- Bình 2: Oxy hóa chất vô cơ $NH_4^+$ trong tối (Hóa) + $CO_2$ (Tự dưỡng) $\implies$ **Hóa tự dưỡng**.
::
::step{number="2" title="Xử lí hai trường hợp dị dưỡng dễ nhầm"}
- Bình 3: Chất hữu cơ glucose cung cấp cả năng lượng lẫn carbon $\implies$ **Hóa dị dưỡng**.
- Bình 4: Dùng ánh sáng làm năng lượng (Quang) nhưng cần chất hữu cơ làm nguồn carbon (Dị dưỡng) $\implies$ **Quang dị dưỡng**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một học sinh ghi chép danh sách các đối tượng: (1) xạ khuẩn, (2) nấm men, (3) tảo lục đơn bào, (4) vi khuẩn lam, (5) trùng roi xanh, (6) virus cúm. Hãy phân loại những đối tượng nào là vi sinh vật nhân sơ, vi sinh vật nhân thực, và đối tượng nào không được xếp vào nhóm sinh vật có cấu tạo tế bào?

:::step-walkthrough
::step{number="1" title="Loại đối tượng chưa có cấu tạo tế bào"}
**(6) Virus cúm** chỉ gồm lõi nucleic acid và vỏ protein (kèm màng bọc), chưa có cấu tạo tế bào, không phải sinh vật nhân sơ hay nhân thực.
::
::step{number="2" title="Tách nhóm vi sinh vật nhân sơ và nhân thực"}
- **Vi sinh vật nhân sơ:** (1) xạ khuẩn (là vi khuẩn dạng sợi) và (4) vi khuẩn lam (tên cũ là tảo lam nhưng thực chất là vi khuẩn).
- **Vi sinh vật nhân thực:** (2) nấm men, (3) tảo lục đơn bào và (5) trùng roi xanh (đều có nhân thực và bào quan có màng bọc).
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao vi khuẩn hóa tự dưỡng vẫn sống được ở các miệng phun thủy nhiệt sâu dưới đáy đại dương tối đen?"}
Chúng không cần ánh sáng mặt trời mà lấy năng lượng từ phản ứng oxy hóa các hợp chất vô cơ giàu năng lượng phun ra từ đáy biển (như $H_2S, NH_3, Fe^{2+}$) để cố định $CO_2$ thành chất hữu cơ.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Một mẫu nước bùn ao chứa hỗn hợp nhiều loài vi sinh vật được cấy vào 3 bình môi trường khoáng cơ bản (chỉ chứa nước, muối khoáng vô cơ, không có đường hay chất hữu cơ):
- Bình A: bổ sung $Na_2S$ và khí $CO_2$, đặt trong tủ ấm tối hoàn toàn.
- Bình B: chỉ có nước khoáng và khí $CO_2$, đặt dưới đèn chiếu sáng.
- Bình C: bổ sung dung dịch acetate hữu cơ, không cấp $CO_2$, đặt dưới đèn chiếu sáng (có loại khí $O_2$).
Sau 48 giờ, cả ba bình đều xuất hiện khuẩn lạc phát triển. Xét tính đúng sai của bốn nhận định sau:

- a) Bình A chỉ nuôi được các loài vi sinh vật quang tự dưỡng.
- b) Sinh vật mọc được ở Bình B có khả năng sử dụng năng lượng ánh sáng để chuyển hóa $CO_2$ thành chất hữu cơ.
- c) Nếu lấy giống vi khuẩn từ Bình C đưa vào tủ ấm tối giữ nguyên thành phần môi trường, chúng vẫn quang tổng hợp bình thường.
- d) Tập hợp các loài phát triển được ở Bình A và Bình B đều sử dụng nguồn carbon vô cơ là $CO_2$.

:::method-compare
::method-tab{title="Góc nhìn 1: Đọc tọa độ 2 trục cho từng bình"}
- Bình A (tối + oxy hóa chất vô cơ $Na_2S$ + $CO_2$): **Hóa tự dưỡng**. Vậy ý a) **Sai**.
- Bình B (ánh sáng + $CO_2$): **Quang tự dưỡng**. Ý b) **Đúng**.
- Bình C (ánh sáng + chất hữu cơ acetate, kị khí): **Quang dị dưỡng** (vi khuẩn không lưu huỳnh màu lục/tía). Khi đưa vào tối, mất nguồn năng lượng ánh sáng nên vi khuẩn không thể quang tổng hợp được. Ý c) **Sai**.
- Cả Bình A và Bình B đều không có chất hữu cơ, chỉ có $CO_2$ làm nguồn carbon duy nhất. Ý d) **Đúng**.
::
::method-tab{title="Góc nhìn 2: Loại trừ theo yếu tố giới hạn"}
- Kiểm tra ngay điều kiện ánh sáng: Bình A đặt trong **tủ ấm tối** mà lại khẳng định là "quang tự dưỡng" ở ý a) $\implies$ mâu thuẫn ngay từ chữ "quang", chốt Sai trong 3 giây.
- Kiểm tra nguồn carbon ở Bình A và B: môi trường khoáng cơ bản hoàn toàn không chứa chất hữu cơ, nên bất kỳ loài nào sống được đều bắt buộc phải tự dưỡng carbon từ $CO_2$ $\implies$ ý d) Đúng.
::
:::

::::

::::problem-type-tab{title="Dạng 2: Sinh trưởng vi khuẩn, đồ thị log N và kháng sinh" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Khi vi khuẩn bước vào **pha lũy thừa (pha log)**, cứ sau mỗi khoảng thời gian thế hệ $g$, số tế bào lại nhân đôi: $N_t = N_0 \cdot 2^n$ với $n = \frac{t_{\text{log}}}{g}$. Nhưng ngay khi mới cấy vào môi trường mới, vi khuẩn chưa chia đôi ngay mà phải dừng lại một quãng gọi là **pha tiềm phát (pha lag)** để làm quen môi trường và tổng hợp enzyme cảm ứng. Vì thế muốn tính số lần phân chia $n$, em luôn phải lấy tổng thời gian **trừ đi pha tiềm phát trước**: $t_{\text{log}} = t_{\text{tổng}} - t_{\text{lag}}$.

Trên đồ thị, vì số tế bào tăng quá khủng khiếp (từ $10^3$ vọt lên $10^9$), người ta lấy **logarit cơ số 10 ($\log_{10} N$)** làm trục tung:
$$\log_{10} N_t = \log_{10} N_0 + n \cdot \log_{10} 2 \approx \log_{10} N_0 + n \cdot 0{,}301.$$
Nhờ phép biến đổi này, đường cong hàm mũ dựng đứng biến thành **một đường thẳng đi lên** có độ dốc tỉ lệ nghịch với $g$ ($g$ càng nhỏ, vi khuẩn chia càng nhanh, đường thẳng càng dốc). Sau pha lũy thừa là **pha cân bằng** (vi khuẩn vẫn sinh sản nhưng số sinh ra xấp xỉ số chết đi nên mật độ đứng yên) và **pha suy vong** (chất độc tích tụ, chết nhiều hơn sinh). Muốn thu sinh khối tối đa thì dừng ở **cuối pha lũy thừa đến đầu pha cân bằng**, còn muốn giữ vi khuẩn trẻ khỏe mãi không suy vong thì dùng **nuôi cấy liên tục** (liên tục châm dịch mới, rút dịch cũ).

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Nuôi cấy $N_0 = 10^3$ tế bào vi khuẩn *E. coli* trong bình môi trường lỏng ở $37^\circ\text{C}$. Biết pha tiềm phát kéo dài $40\text{ phút}$ và thời gian thế hệ của vi khuẩn trong pha lũy thừa là $g = 20\text{ phút}$. Sau $3\text{ giờ}$ kể từ lúc bắt đầu cấy, trong bình có bao nhiêu tế bào vi khuẩn và có bao nhiêu tế bào mới được tạo thêm?

:::step-walkthrough
::step{number="1" title="Trừ pha tiềm phát để tính số lần phân chia"}
Đổi $3\text{ giờ} = 180\text{ phút}$.
Thời gian vi khuẩn thực sự phân chia ở pha lũy thừa là:
$$t_{\text{log}} = 180 - 40 = 140\text{ phút}.$$
Số lần phân chia: $n = \frac{140}{20} = 7$ lần.
::
::step{number="2" title="Tính tổng số tế bào và số tế bào mới tạo thêm"}
- Tổng số tế bào hiện có sau 3 giờ: $N_t = 10^3 \times 2^7 = 10^3 \times 128 = 1{,}28 \times 10^5$ tế bào.
- Số tế bào mới tạo thêm (trừ vốn $N_0$ ban đầu): $10^3 \times (2^7 - 1) = 1{,}27 \times 10^5$ tế bào.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Một bác sĩ làm kháng sinh đồ (đĩa giấy Kirby-Bauer) cho mẫu vi khuẩn tụ cầu vàng *Staphylococcus aureus* phân lập từ vết thương, dùng 3 đĩa giấy đường kính $6\text{ mm}$ tẩm 3 loại kháng sinh cùng nồng độ chuẩn: Penicillin (vòng vô khuẩn $6\text{ mm}$), Erythromycin (vòng vô khuẩn $11\text{ mm}$, ngưỡng nhạy $\ge 23\text{ mm}$), và Vancomycin (vòng vô khuẩn $22\text{ mm}$, ngưỡng nhạy $\ge 15\text{ mm}$).
1. Vi khuẩn này nhạy cảm hay kháng với từng loại kháng sinh?
2. Nếu nuôi vi khuẩn này trong hệ thống **nuôi cấy liên tục** thay vì bình thủy tinh đậy kín, đường cong 4 pha sinh trưởng thay đổi ra sao?

:::step-walkthrough
::step{number="1" title="Đọc kích thước vòng vô khuẩn so với ngưỡng chuẩn"}
- **Penicillin ($6\text{ mm}$):** Đường kính vòng vô khuẩn đúng bằng đường kính đĩa giấy ($6\text{ mm}$), tức vi khuẩn mọc sát tận mép đĩa $\implies$ vi khuẩn đã **kháng hoàn toàn** Penicillin.
- **Erythromycin ($11\text{ mm} < 23\text{ mm}$):** Có vòng ức chế nhỏ nhưng chưa đạt ngưỡng nhạy cảm $\implies$ **kháng thuốc / giảm nhạy cảm**.
- **Vancomycin ($22\text{ mm} \ge 15\text{ mm}$):** Vượt xa ngưỡng nhạy cảm $\implies$ vi khuẩn **nhạy cảm tốt** với Vancomycin.
::
::step{number="2" title="So sánh nuôi cấy liên tục với không liên tục"}
Trong nuôi cấy liên tục, môi trường luôn được bổ sung dinh dưỡng mới và rút bớt dịch chứa chất thải độc hại, nhờ đó **loại bỏ pha suy vong** và giữ quần thể ổn định ở cuối pha lũy thừa - đầu pha cân bằng để thu sinh khối liên tục.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Ở pha cân bằng của nuôi cấy không liên tục, các tế bào vi khuẩn có ngừng phân chia hoàn toàn không?"}
Không. Ở pha cân bằng vi khuẩn vẫn đang phân chia, nhưng số tế bào mới sinh ra cân bằng với số tế bào chết đi nên tổng số tế bào sống giữ ở mức đi ngang.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Nuôi cấy $N_0 = 10^4$ tế bào vi khuẩn *E. coli* trong bình môi trường lỏng không liên tục chứa hỗn hợp hạn chế glucose và lactose ở $37^\circ\text{C}$. Theo dõi mật độ tế bào thu được bốn giai đoạn nối tiếp:
- Từ phút 0 đến phút 30: số lượng tế bào giữ nguyên $10^4$ (pha tiềm phát 1).
- Từ phút 30 đến phút 150: tăng theo pha lũy thừa 1 dùng hoàn toàn glucose với thời gian thế hệ $g_1 = 20\text{ phút}$.
- Từ phút 150 đến phút 190: số lượng tế bào không đổi (pha tiềm phát 2).
- Từ phút 190 đến phút 280: tăng theo pha lũy thừa 2 dùng lactose với thời gian thế hệ $g_2 = 30\text{ phút}$.
Hãy tính tổng số tế bào tại phút 280, so sánh độ dốc hai pha lũy thừa trên đồ thị $\log_{10} N$, và giải thích vì sao xuất hiện pha tiềm phát thứ 2.

:::method-compare
::method-tab{title="Góc nhìn 1: Tính tuần tự từng pha và giải thích cơ chế operon"}
- **Phút 0-30:** $N_{30} = 10^4$ tế bào.
- **Phút 30-150 (dùng glucose):** $t_1 = 120\text{ phút} \implies n_1 = \frac{120}{20} = 6$ lần phân chia $\implies N_{150} = 10^4 \times 2^6 = 6{,}4 \times 10^5$ tế bào.
- **Phút 150-190 (pha tiềm phát 2):** $N_{190} = 6{,}4 \times 10^5$ tế bào.
- **Phút 190-280 (dùng lactose):** $t_2 = 90\text{ phút} \implies n_2 = \frac{90}{30} = 3$ lần phân chia $\implies N_{280} = 6{,}4 \times 10^5 \times 2^3 = \mathbf{5{,}12 \times 10^6}$ tế bào.
- **Giải thích pha tiềm phát 2:** *E. coli* ưu tiên dùng glucose vì enzyme đường phân luôn sẵn có. Khi glucose cạn sạch tại phút 150, tế bào mất 40 phút dừng phân chia để bật tổng hợp các enzyme phân giải lactose (cơ chế operon *lac* sẽ học sâu ở Sinh học 12).
::
::method-tab{title="Góc nhìn 2: Cộng gộp thế hệ, độ dốc logarit và kiểm chứng thang log10"}
- Các pha tiềm phát không nhân hệ số nào vào mật độ tế bào, nên cộng thẳng tổng số thế hệ:
  $$n_{\text{tổng}} = \frac{120}{20} + \frac{90}{30} = 6 + 3 = 9 \implies N_{280} = 10^4 \times 2^9 = 5{,}12 \times 10^6.$$
- Trên đồ thị $\log_{10} N$, độ dốc mỗi pha lũy thừa là $k = \frac{\log_{10} 2}{g} \approx \frac{0{,}301}{g}$:
  - $k_1 = \frac{0{,}301}{20} \approx 0{,}0151\text{ phút}^{-1}$; $k_2 = \frac{0{,}301}{30} \approx 0{,}0100\text{ phút}^{-1}$.
  - Tỉ số độ dốc $\frac{k_2}{k_1} = \frac{g_1}{g_2} = \frac{2}{3}$, nên đoạn lũy thừa 2 thoải hơn rõ rệt.
- Kiểm chứng thang $\log_{10} N$: $\log_{10} N_{280} = 4{,}00 + 9 \times 0{,}301 = 6{,}709 \implies 10^{6{,}709} \approx 5{,}12 \times 10^6$. Nếu quên trừ 70 phút pha lag mà chia thẳng $280/20 = 14$, đáp số sẽ sai lệch tới 32 lần!
::
:::

::::

::::problem-type-tab{title="Dạng 3: Tổng hợp, phân giải ở vi sinh vật và lên men" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Vì có lớp thành tế bào và màng sinh chất bao bọc, vi sinh vật không thể "nuốt chửng" cả hạt tinh bột hay tảng thịt cá vào bụng như động vật. Thay vào đó, chúng **tiết enzyme ngoại bào ra ngoài** để cắt nhỏ đại phân tử thành đơn phân tan được rồi mới hút vào tế bào:
- **Nấm mốc (*Aspergillus oryzae*)** tiết **amylase** cắt tinh bột thành glucose (bước ủ mốc làm tương, làm men rượu) và tiết **protease** cắt protein đậu nành, cá thành amino acid (làm tương, nước mắm).
- **Nấm men (*Saccharomyces*)** hút glucose vào lên men kị khí: $1\text{ glucose} \to 2\text{ ethanol} + 2\text{ }CO_2$ (làm bánh mì nở phồng nhờ bọt khí $CO_2$, ủ rượu vang/rượu nếp).
- **Vi khuẩn lactic** hút đường lactose trong sữa (hoặc glucose trong rau cải) để lên men tạo **acid lactic** (không sinh khí $CO_2$). Acid lactic làm pH sữa tụt xuống khoảng $4{,}0 - 4{,}5$, khiến protein **casein** trong sữa bị đông tụ lại thành khối sữa chua dẻo mịn và ức chế vi khuẩn gây thối.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Ghép đúng vi sinh vật chủ lực và enzyme/sản phẩm chính cho bốn quy trình lên men truyền thống: (1) làm sữa chua, (2) làm nước mắm truyền thống, (3) ủ cơm rượu nếp (giai đoạn hóa đường và tạo cồn), (4) làm giấm ăn từ rượu nhạt.

:::step-walkthrough
::step{number="1" title="Xác định quá trình phân giải protein và lactose"}
- **(1) Sữa chua:** **Vi khuẩn lactic** (như *Lactobacillus*) lên men lactose tạo **acid lactic**, hạ pH làm kết tủa protein casein.
- **(2) Nước mắm:** Vi khuẩn chịu mặn và enzyme nội tạng cá tiết **protease** thủy phân protein thịt cá thành các **amino acid** tạo vị đạm ngọt.
::
::step{number="2" title="Xác định chuỗi lên men tinh bột - rượu - giấm"}
- **(3) Rượu nếp:** Đầu tiên nấm mốc tiết **amylase** thủy phân tinh bột nếp thành glucose; sau đó nấm men *Saccharomyces* lên men kị khí glucose thành **ethanol và khí $CO_2$**.
- **(4) Giấm ăn:** **Vi khuẩn acetic** oxy hóa hiếu khí (cần $O_2$) ethanol thành **acid acetic** ($CH_3COOH$).
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Giải thích nguyên nhân sinh học của ba sự cố thực tế trong bếp gia đình:
1. Pha sữa tươi với nước sôi $80^\circ\text{C}$ rồi cho ngay hộp sữa chua cái vào ủ, kết quả sữa lỏng toẹt không đông.
2. Nấu rượu xong quên đậy kín nắp chum, vài tuần sau nếm thấy rượu mất vị cay và chuyển sang vị chua gắt.
3. Muối dưa cải để quá lâu ngoài trời nóng khiến dưa bị mềm nhũn, nổi váng trắng và có mùi khú.

:::step-walkthrough
::step{number="1" title="Phân tích lỗi nhiệt độ khi ủ sữa chua"}
Nhiệt độ $80^\circ\text{C}$ làm biến tính protein và **giết chết vi khuẩn lactic** trong hộp sữa cái (nhiệt độ ủ tối ưu chỉ khoảng $40 - 45^\circ\text{C}$). Không có vi khuẩn lactic tạo acid, pH không giảm nên casein không đông tụ được.
::
::step{number="2" title="Phân tích tác động của khí O2 và nấm men màng"}
- Khi hở nắp chum, khí $O_2$ lọt vào giúp **vi khuẩn acetic** từ không khí oxy hóa ethanol thành **acid acetic** (làm rượu hóa giấm chua).
- Trong vại dưa muối để quá lâu, lượng đường đã cạn nên vi khuẩn lactic suy yếu; **nấm men chịu acid** (tạo váng trắng) phát triển tiêu thụ acid lactic làm pH tăng trở lại, mở đường cho **vi khuẩn gây thối** phân hủy protein và pectin làm dưa khú nhũn.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Vì sao bình ủ nước nho làm rượu vang phải gắn ống thông khí một chiều (van xả khí), còn ủ sữa chua thì đóng nắp kín hẳn vẫn không nổ?"}
Lên men rượu của nấm men thải rất nhiều khí $CO_2$ nên cần van xả bớt áp suất (đồng thời ngăn $O_2$ vào làm chua rượu); còn lên men lactic tạo sữa chua **không sinh khí $CO_2$** nên hũ thủy tinh đóng nắp kín không bị phồng khí.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Một nhóm học sinh cấy cùng lượng nấm men *Saccharomyces cerevisiae* vào 3 bình chứa $500\text{ mL}$ dung dịch glucose $10\%$ ở $30^\circ\text{C}$:
- Bình 1: Đậy kín không cho không khí vào (kị khí).
- Bình 2: Sục khí $O_2$ tinh khiết liên tục vào bình (hiếu khí).
- Bình 3: Sau khi kết thúc nuôi cấy như Bình 1 được 3 ngày, mở nắp bình để thoáng khí và cấy thêm vi khuẩn acetic.
Xét tính đúng sai của bốn nhận định sau:

- a) Lượng bọt khí $CO_2$ sinh ra trên mỗi mol glucose tiêu thụ ở Bình 2 lớn hơn gấp 3 lần ở Bình 1.
- b) Để thu được cùng một lượng năng lượng ATP cho tế bào sinh trưởng, nấm men ở Bình 1 tiêu tốn lượng glucose ít hơn nhiều so với Bình 2.
- c) Ở Bình 3, nồng độ ethanol giảm dần theo thời gian kèm theo giá trị pH dung dịch giảm xuống.
- d) Sinh khối tế bào nấm men thu được ở Bình 2 thường lớn hơn hẳn so với Bình 1 khi dùng cùng một lượng glucose ban đầu.

:::method-compare
::method-tab{title="Góc nhìn 1: Cân bằng hóa sinh và hiệu suất ATP"}
- Ý a) **Đúng.** Bình 2 (hô hấp hiếu khí) tạo $6\text{ mol }CO_2$/mol glucose; Bình 1 (lên men rượu) tạo $2\text{ mol }CO_2$/mol glucose $\implies$ tỉ lệ gấp 3 lần.
- Ý b) **Sai.** Bình 1 chỉ thu được $2\text{ ATP}$/glucose, còn Bình 2 thu được khoảng $30 - 32\text{ ATP}$/glucose. Do đó để tạo cùng một lượng ATP, Bình 1 phải tiêu tốn lượng glucose nhiều gấp 15-16 lần Bình 2.
- Ý c) **Đúng.** Vi khuẩn acetic oxy hóa ethanol thành acid acetic ($CH_3COOH$) làm giảm ethanol và tăng tính acid (pH giảm).
- Ý d) **Đúng.** Nhờ thu 30-32 ATP mỗi phân tử glucose, nấm men ở Bình 2 có nguồn năng lượng dồi dào để tổng hợp sinh khối nhân bản tế bào mạnh hơn hẳn Bình 1 (ứng dụng thực tế trong công nghệ sản xuất men bánh mì cần sục khí mạnh).
::
::method-tab{title="Góc nhìn 2: Kiểm chứng đối xứng giữa làm rượu và sản xuất men"}
Chốt nhanh hai mục tiêu công nghiệp trái ngược nhau để không bao giờ nhầm Bình 1 và Bình 2:
- Muốn thu **ethanol** (làm rượu, bia): buộc phải khóa $O_2$ (Bình 1) dù sinh khối men tăng chậm.
- Muốn thu **sinh khối nấm men** (làm men nở bánh mì): phải sục mạnh $O_2$ (Bình 2) để nấm men chạy hô hấp hiếu khí tạo nhiều ATP và phát triển nhanh.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Cấu trúc virus, chu trình nhân lên và vaccine" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Virus không có tế bào, chỉ gồm hai phần tối thiểu là **lõi nucleic acid (DNA hoặc RNA)** và **vỏ protein (capsid)** (gọi là **virus trần**, ví dụ Poliovirus, Adenovirus). Một số virus động vật lấy trộm thêm một mảnh màng sinh chất/Golgi của tế bào chủ làm **màng bọc lipid ngoài** có gắn gai **glycoprotein** (gọi là **virus có màng bọc**, ví dụ virus cúm, SARS-CoV-2, HIV). Chính màng bọc lipid khiến nhóm virus này **rất dễ bị tiêu diệt bởi xà phòng, cồn $70^\circ$ và dung môi ether**, trong khi virus trần bền bỉ hơn nhiều.

Virus chỉ lây được đúng loại tế bào chủ phù hợp nhờ cơ chế **chìa khóa và ổ khóa**: gai bề mặt của virus phải khớp đặc hiệu với **thụ thể** trên màng tế bào chủ (như gai gp120 của HIV chỉ khớp thụ thể CD4 trên tế bào lympho T hỗ trợ). Một chu trình nhân lên chuẩn gồm đúng **5 bước**: (1) Hấp phụ $\to$ (2) Xâm nhập $\to$ (3) Tổng hợp $\to$ (4) Lắp ráp $\to$ (5) Phóng thích.
- Ở phage ôn hòa: có thể chọn **chu trình tiềm tan (lysogenic)** bằng cách cài DNA vào NST vi khuẩn thành **prophage**, nằm im nhân đôi cùng vi khuẩn mà chưa làm tan tế bào ngay; hoặc chuyển sang **chu trình tan (lytic)** để phá vỡ vi khuẩn.
- Ở **retrovirus (HIV)**: mang lõi RNA kèm **enzyme phiên mã ngược** để chép ngược $\text{RNA} \to \text{cDNA}$, cài vào hệ gene người (provirus) rồi dùng máy móc của tế bào người đẻ hàng loạt virus mới.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Sắp xếp 5 giai đoạn nhân lên của virus theo đúng trình tự thời gian và giải thích hai câu hỏi thực tế:
1. Tại sao virus viêm gan B hoặc HIV chủ yếu tấn công tế bào gan hoặc tế bào lympho T CD4+ mà không tấn công tế bào hồng cầu?
2. Tại sao rửa tay bằng xà phòng và sát khuẩn bằng cồn $70^\circ$ có hiệu quả rất cao với virus cúm và SARS-CoV-2 nhưng lại kém hiệu quả hơn với virus trần gây bệnh tay chân miệng?

:::step-walkthrough
::step{number="1" title="Sắp xếp 5 bước và giải thích tính đặc hiệu thụ thể"}
- Trình tự 5 bước chuẩn: **Hấp phụ $\to$ Xâm nhập $\to$ Tổng hợp $\to$ Lắp ráp $\to$ Phóng thích**.
- Virus có tính đặc hiệu vật chủ nhờ tương tác khóa-ổ khóa giữa gai glycoprotein bề mặt (hoặc protein capsid) với **thụ thể đặc hiệu** trên màng tế bào đích (ví dụ gp120 của HIV khớp thụ thể CD4 của lympho T hỗ trợ). Hồng cầu người không có các thụ thể này nên virus không hấp phụ được.
::
::step{number="2" title="Đối chiếu độ nhạy hóa chất giữa virus có màng bọc và virus trần"}
Virus cúm và SARS-CoV-2 là **virus có màng bọc lipid**: xà phòng và cồn hòa tan lớp lipid khiến màng bọc tan rã và rụng mất gai glycoprotein nên virus mất hẳn khả năng bám vào tế bào người. Virus tay chân miệng là **virus trần** chỉ có vỏ capsid protein bền vững, không có màng lipid nên chịu được xà phòng tốt hơn.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Phân biệt **chu trình tan (lytic)** và **chu trình tiềm tan (lysogenic)** ở thực khuẩn thể (phage). Đồng thời giải thích vì sao **vaccine mRNA** (như phòng COVID-19) không thể gây bệnh nhiễm virus thật cho người được tiêm nhưng vẫn giúp cơ thể tạo miễn dịch bảo vệ.

:::step-walkthrough
::step{number="1" title="So sánh hai chu trình của phage"}
- **Chu trình tan (lytic):** Phage chiếm quyền bộ máy vi khuẩn ngay lập tức để nhân lên hàng loạt bản sao, lắp ráp và tiết enzyme lysozyme **làm vỡ tan (giết chết) tế bào vi khuẩn** để phóng thích phage mới.
- **Chu trình tiềm tan (lysogenic):** DNA của phage gắn cài vào DNA vòng của vi khuẩn tạo thành **prophage**, không tạo virus mới mà nhân đôi thụ động mỗi khi vi khuẩn phân bào. Khi gặp tác nhân cảm ứng (như tia UV), prophage có thể tách ra chuyển sang chu trình tan.
::
::step{number="2" title="Giải thích cơ chế an toàn của vaccine mRNA"}
Vaccine mRNA chỉ đưa vào tế bào đoạn **mRNA mã hóa cho một protein gai bề mặt** (kháng nguyên), hoàn toàn **không chứa toàn bộ bộ gene hay phần virus hoàn chỉnh** nên không thể tự nhân lên tạo virus gây bệnh. Tuy nhiên, ribosome của tế bào người dịch mã đoạn mRNA đó tạo ra protein gai để kích thích hệ miễn dịch (lympho B, T) học cách nhận diện và ghi nhớ chống lại virus thật sau này.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Tại sao bác sĩ không kê đơn kháng sinh penicillin hay streptomycin cho người bị sốt do virus cúm?"}
Penicillin ức chế tổng hợp thành peptidoglycan, còn streptomycin ức chế ribosome $70\text{S}$ của vi khuẩn. Virus chưa có cấu tạo tế bào, không có thành peptidoglycan và không có ribosome riêng nên kháng sinh hoàn toàn vô tác dụng đối với virus.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Từ bệnh phẩm của ba bệnh nhân, phòng xét nghiệm phân lập được ba tác nhân gây bệnh độc lập kí hiệu X, Y, Z. Bốn phép thử đặc hiệu được thực hiện với kết quả sau (`+` là có mọc/đi qua/vẫn lây nhiễm; `-` là không mọc/bị giữ lại/bị bất hoạt):

| Phép thử thí nghiệm | Tác nhân X | Tác nhân Y | Tác nhân Z |
| --- | --- | --- | --- |
| 1. Nuôi cấy trên đĩa thạch dinh dưỡng vô bào | + | - | - |
| 2. Khả năng đi qua màng lọc đường kính lỗ $0{,}22\text{ }\mu\text{m}$ | - | + | + |
| 3. Khả năng lây nhiễm tế bào người sau khi xử lí dung môi ether | Không thử | + | - |
| 4. Nhân lên trong tế bào nuôi cấy có thuốc AZT (ức chế phiên mã ngược) | Không thử | + | - |

Xác định bản chất sinh học của X, Y, Z và giải thích tại sao thuốc AZT chặn được Z nhưng không chặn được Y.

:::method-compare
::method-tab{title="Góc nhìn 1: Loại trừ phân tầng theo cấu trúc sinh học"}
- **Tác nhân X:** Mọc được trên thạch dinh dưỡng vô bào (không cần tế bào sống) và kích thước lớn hơn $0{,}22\text{ }\mu\text{m}$ nên bị giữ lại trên màng lọc. X có cấu tạo tế bào tự chủ $\implies$ **Vi khuẩn** (hoặc vi nấm đơn bào).
- **Tác nhân Y và Z:** Không mọc trên môi trường vô bào (kí sinh nội bào bắt buộc) và nhỏ hơn $0{,}22\text{ }\mu\text{m}$ nên đi lọt màng lọc $\implies$ cả Y và Z đều là **Virus**.
- **Phân biệt Y và Z:**
  - Dung môi ether hòa tan lipid màng bọc. Y vẫn lây nhiễm tốt sau khi xử lí ether nên Y là **virus trần** (chỉ có vỏ capsid protein), đồng thời Y kháng AZT chứng tỏ không dùng enzyme phiên mã ngược.
  - Z mất khả năng lây nhiễm sau xử lí ether $\implies$ Z là **virus có màng bọc ngoài**. Z bị chặn đứng bởi thuốc AZT (ức chế enzyme reverse transcriptase) chứng tỏ Z là **retrovirus** mang lõi RNA và enzyme phiên mã ngược (như HIV), còn Y không có bước phiên mã ngược nên AZT không tác động vào Y.
::
::method-tab{title="Góc nhìn 2: Mã hóa chữ ký 4 bit và kiểm chứng ngoại lệ"}
- Chuyển mỗi cột thành chữ ký `[Thạch, Lọc 0,22, Kháng Ether, Kháng AZT]`:
  - `[+, -, *, *]` $\implies$ **Vi khuẩn**.
  - `[-, +, +, +]` $\implies$ **Virus trần không phiên mã ngược**.
  - `[-, +, -, -]` $\implies$ **Retrovirus có màng bọc**. (Nếu gặp `[-, +, -, +]` sẽ là virus màng bọc không phiên mã ngược như cúm hay SARS-CoV-2).
- **Kiểm chứng ngoại lệ sinh học (tránh bẫy tuyệt đối hóa):** Trong thực tế có một số vi khuẩn đặc biệt như *Mycoplasma* không có thành tế bào (kháng penicillin) hoặc *Chlamydia* kí sinh nội bào bắt buộc không mọc trên thạch vô bào. Tuy nhiên mọi vi khuẩn đó vẫn có **ribosome $70\text{S}$** và chứa cả DNA lẫn RNA, nên sẽ bị ức chế bởi kháng sinh nhắm vào ribosome $70\text{S}$ (như tetracycline), còn virus thì hoàn toàn không.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Ở Chương 4, nhiều bạn mất điểm ở các câu Đúng/Sai vì gộp chung vi khuẩn với virus hoặc đọc nhầm thang đo đồ thị. Hãy kiểm tra bốn điểm sau trước khi chọn đáp án.

::trap-alert{title="Vướng 1: Xếp virus vào nhóm vi sinh vật nhân sơ và nhầm quang dị dưỡng"}
Virus hoàn toàn **chưa có cấu tạo tế bào**, nên mọi câu viết *"Virus là vi sinh vật nhân sơ kích thước nhỏ nhất"* đều **Sai**. Đồng thời, đừng thấy chữ "quang hợp" là chốt ngay "quang tự dưỡng": nhóm vi khuẩn không lưu huỳnh màu lục và màu tía dùng ánh sáng làm năng lượng nhưng lấy carbon từ chất hữu cơ nên thuộc kiểu **quang dị dưỡng**.
::

::trap-alert{title="Vướng 2: Đọc nhầm đồ thị log N đi thẳng thành tăng tuyến tính và quên trừ pha tiềm phát"}
Ở pha lũy thừa, số lượng tế bào $N$ tăng theo hàm mũ $N_0 \cdot 2^n$, chỉ vì trục tung dùng thang **$\log_{10} N$** nên hình vẽ trông như đường thẳng. Nếu thấy đường thẳng trên đồ thị $\log N$ mà chọn mệnh đề *"tốc độ tăng số tế bào theo cấp số cộng"* là mắc bẫy ngay! Ngoài ra khi tính $n$, nhớ luôn phải trừ **thời gian pha tiềm phát ($t_{\text{lag}}$)** trước khi chia cho thời gian thế hệ $g$.
::

::trap-alert{title="Vướng 3: Tưởng pha cân bằng là ngừng phân chia và nhầm nội bào tử là sinh sản"}
Trong **pha cân bằng**, vi khuẩn vẫn đang phân chia bình thường, chỉ là tốc độ sinh mới bằng tốc độ chết đi nên số tế bào sống không tăng thêm. Tương tự, **nội bào tử (endospore)** ở vi khuẩn không phải là sinh sản: 1 tế bào vi khuẩn chỉ tạo đúng 1 nội bào tử để "ngủ đông" chống chọi nhiệt độ cao hay khô hạn (không hề làm tăng số lượng cá thể).
::

::trap-alert{title="Vướng 4: Nhầm nguồn gốc màng bọc virus và tác dụng của kháng sinh"}
Virus **không tự tổng hợp phospholipid màng bọc từ đầu**, mà lấy trộm một mảnh màng sinh chất (hoặc màng nhân, màng Golgi) của tế bào chủ lúc nảy chồi thoát ra, rồi cắm lên đó các gai glycoprotein do gene của virus mã hóa. Và nhớ dứt khoát: **kháng sinh chỉ diệt vi khuẩn, hoàn toàn vô tác dụng với virus**.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi phát triển học liệu tương tác cho `bio-10-04`:

### Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Khối ma trận 2x2 cho 4 kiểu dinh dưỡng.** Trình bày theo đúng lưới $2 \times 2$ (Nguồn năng lượng $\times$ Nguồn carbon) giúp học sinh suy ra tên gọi tự động từ tọa độ ô.
2. **Khối đồ thị tương tác 4 pha song song hoạt động nội bào (`bio-curve-chart`).** Đặt đường cong $\log N$ ở trên, chú thích sự kiện phân tử bên dưới từng pha (Lag, Log, Stationary, Death) và công tắc chuyển sang chế độ nuôi cấy liên tục.
3. **Khối bản đồ so sánh Vi khuẩn và Virus (`LogicTileSorterManipulative`).** Kéo thả các thuộc tính (ribosome $70\text{S}$, thành peptidoglycan, vỏ capsid, gai glycoprotein, nhạy penicillin, mọc trên thạch vô bào, có cả DNA và RNA) vào 2 giỏ.
4. **Khối sơ đồ chuyển mạch chu trình virus (`bio-viral-cycle`).** Chuyển đổi 3 kịch bản (Phage tan, Phage tiềm tan, Retrovirus HIV) trên khung 5 bước chuẩn kèm công tắc 3 thuốc chặn (chẹn thụ thể CD4, AZT, ức chế protease).
5. **Khối giải quyết sự cố đời sống (`ConceptReader` + `ByokFollowUpChatCard`).** Tình huống sữa chua nhớt/không đông, dưa muối khú, kháng sinh khi cảm cúm, sát khuẩn virus trần vs có màng bọc.

### Khối Markdown và tương tác cần hỗ trợ

- **Đã có sẵn và giới hạn thực tế:**
  - `ComarkMarkdownRenderer` và `LogicTileSorterManipulative` dùng tốt cho ma trận $2 \times 2$, bảng chẩn đoán X/Y/Z và phân biệt vi khuẩn/virus.
  - `chem-2d` vẽ tốt sản phẩm lên men (acid lactic `CC(O)C(=O)O`, ethanol `CCO`, acid acetic `CC(=O)O`), không biểu diễn được quá trình lên men có điều kiện vi sinh vật.
  - `bio-diagram` hiện tại (`StemMarkdownRenderer.tsx` dòng 2663-2780) bị giới hạn tối đa 4 hộp ngang trong `viewBox="0 0 320 120"`, không vẽ được chu trình vòng 5 bước của virus hay rẽ nhánh lytic/lysogenic.
  - `math-2d` không hỗ trợ trục tung thang $\log_{10} N$, dải tô màu 4 pha, hay đường cong sinh trưởng kép (diauxic).
  - `ParameterSandboxManipulative` khóa tuyến tính `value * multiplier`, chưa mô phỏng được hàm mũ $N_t = N_0 \cdot 2^{(t - t_{\text{lag}})/g}$.
- **Khối cần xây mới hoặc nâng cấp:**
  1. **Xây mới `bio-viral-cycle`** hỗ trợ 3 mẫu hình (`phage_lytic_lysogenic`, `animal_enveloped`, `retrovirus_hiv`), đánh số 5 bước và chốt chặn thuốc kháng virus.
  2. **Mở rộng `bio-curve-chart`** hỗ trợ `scale: "linear_log_values"`, `phaseBands` cho đường cong 4 pha và sinh trưởng kép diauxic.
  3. **Bổ sung mô hình hàm mũ vi sinh vật trong `NonlinearBioSandboxManipulative`** và **khối MDC `::antibiogram-plate`** hiển thị đĩa thạch Kirby-Bauer với đường kính vòng vô khuẩn tính bằng mm.

````markdown
```bio-viral-cycle
{
  "variant": "retrovirus_hiv",
  "hostCell": "Tế bào lympho T hỗ trợ (CD4+)",
  "stages": [
    { "step": 1, "name": "Hấp phụ", "detail": "Gai gp120 gắn đặc hiệu thụ thể CD4" },
    { "step": 2, "name": "Xâm nhập", "detail": "Dung hợp màng bọc và cởi vỏ giải phóng lõi RNA + reverse transcriptase" },
    { "step": 3, "name": "Tổng hợp", "detail": "Phiên mã ngược RNA -> cDNA, cài vào DNA chủ (provirus), tổng hợp mRNA và protein" },
    { "step": 4, "name": "Lắp ráp", "detail": "Đóng gói 2 sợi RNA và enzyme vào vỏ capsid mới" },
    { "step": 5, "name": "Phóng thích", "detail": "Nảy chồi lấy màng sinh chất tế bào chủ làm màng bọc ngoài" }
  ],
  "drugTargets": [
    { "step": 1, "drug": "Kháng thể / chất chẹn thụ thể", "effect": "Ngăn hấp phụ" },
    { "step": 3, "drug": "AZT (ức chế phiên mã ngược)", "effect": "Chặn tạo cDNA" }
  ]
}
```
````

````markdown
```bio-curve-chart
{
  "chartType": "microbial_growth",
  "title": "Sinh trưởng kép (diauxic) của E. coli trên hỗn hợp glucose và lactose",
  "xAxis": { "label": "Thời gian (phút)", "min": 0, "max": 300 },
  "yAxis": { "label": "log10(N)", "scale": "linear_log_values", "min": 3.5, "max": 7.2 },
  "phaseBands": [
    { "from": 0, "to": 30, "label": "Lag 1" },
    { "from": 30, "to": 150, "label": "Log 1 (glucose, g=20p)" },
    { "from": 150, "to": 190, "label": "Lag 2 (bật operon lac)" },
    { "from": 190, "to": 280, "label": "Log 2 (lactose, g=30p)" }
  ],
  "series": [
    { "id": "ecoli", "label": "E. coli", "points": [[0,4.0],[30,4.0],[150,5.806],[190,5.806],[280,6.709]] }
  ]
}
```
````

````markdown
::antibiogram-plate
---
bacterium: "Staphylococcus aureus (mẫu bệnh phẩm X)"
discs:
  - code: "PEN"
    name: "Penicillin"
    zoneMm: 6
    thresholdSusceptibleMm: 29
  - code: "VAN"
    name: "Vancomycin"
    zoneMm: 22
    thresholdSusceptibleMm: 15
  - code: "ERY"
    name: "Erythromycin"
    zoneMm: 11
    thresholdSusceptibleMm: 23
---
::
````

### Cấu trúc bài tập tương tự và liên kết đề thi

| Template bài toán | Tham số sinh tự động | Ràng buộc hợp lệ bắt buộc | Biến thể chống học vẹt |
| --- | --- | --- | --- |
| Sinh trưởng lũy thừa có pha tiềm phát | $N_0 \in \{10^3, 2 \times 10^3, 10^4, 5 \times 10^4\}$; $t_{\text{lag}} \in \{20, 30, 40, 60\}\text{ phút}$; $g \in \{20, 30, 40\}\text{ phút}$; $n \in \{4, 5, 6, 8, 10\}$ | $t_{\text{tổng}} - t_{\text{lag}}$ chia hết cho $g$ (hoặc hỏi ngược tìm $g$) | Thêm pha tiềm phát thứ 2 (sinh trưởng kép) hoặc tính thời điểm vượt $10^7$ |
| Bảng chẩn đoán vi khuẩn và các nhóm virus | Chọn 3 trong 5 tác nhân (Gram+, Gram-, virus trần, virus màng bọc thường, retrovirus) | Ma trận phép thử cho chữ ký duy nhất từng tác nhân | Thay ether bằng xà phòng/chloroform; thay penicillin bằng streptomycin |
| Phân tích đĩa kháng sinh Kirby-Bauer | 4 đĩa kháng sinh với đường kính vòng vô khuẩn và ngưỡng CLSI | Có ít nhất 1 đĩa kháng hoàn toàn ($6\text{ mm}$) và 1 đĩa nhạy cao | Bổ sung dữ liệu sau 10 thế hệ dùng kháng sinh dưới ngưỡng gây chết |
| Chuỗi phản ứng lên men thực phẩm | Đổi đối tượng (sữa chua, dưa muối, rượu vang, nước mắm, giấm ăn, nước tương) | Khớp đúng cặp vi sinh vật và điều kiện hiếu/kị khí | Phân tích sai hỏng quy trình (rượu hóa giấm, bình sữa chua không phồng khí) |

- **Liên kết kỳ thi:**
  - **THPT Quốc gia 2025:** Phần II Đúng/Sai với đồ thị 4 pha, biểu đồ đĩa kháng sinh, thí nghiệm chu trình nhân lên phage/HIV; Phần III Trả lời ngắn tính $N_t$ (nhập hệ số $a$ trong $a \times 10^6$, ví dụ `5,12` đủ 4 ký tự) hoặc tìm $g$ có trừ pha tiềm phát.
  - **HSA (ĐHQG Hà Nội):** 4 kiểu dinh dưỡng, lên men đời sống, phân biệt virus trần với có màng bọc trong khử khuẩn.
  - **V-ACT (ĐHQG TP.HCM):** Cụm đọc hiểu y sinh về kháng kháng sinh, liệu pháp phage (phage therapy), vaccine mRNA và vaccine vector virus.
  - **TSA (ĐHBK Hà Nội):** Đường cong sinh trưởng logarit, sinh trưởng kép diauxic, hiệu suất sinh khối trong bình lên men liên tục (chemostat).
- **Mạch kết nối Sinh học 11 và 12:** Nối sang `bio-10-05` (sản xuất enzyme công nghiệp, xử lí ô nhiễm môi trường), `bio-11-02` (kháng nguyên gai bề mặt, miễn dịch B/T, vaccine), `bio-12-01` (sinh trưởng kép glucose-lactose dẫn thẳng vào **operon *lac***; plasmid và phage làm vector tái tổ hợp), `bio-12-05` và `bio-12-06` (chọn lọc tự nhiên qua kháng kháng sinh và chu trình sinh địa hóa carbon, nitrogen).

### Điểm mù kỹ thuật cần lưu ý

1. **Visual literacy cho thang đo logarit:** Học sinh lớp 10 chưa học hàm logarit trong môn Toán (lớp 11 mới học), nên dễ đọc nhầm đường thẳng trên trục $\log N$ là tăng tuyến tính. Cần thẻ chú thích 2 dòng "mỗi nấc tăng gấp 10 lần" đặt ngay cạnh đồ thị `bio-curve-chart`.
2. **Hiển thị trên màn hình di động 375px:** Sơ đồ chu trình 5 bước có thêm nhánh tiềm tan nếu nhồi đầy chữ sẽ vỡ khung. Nên dùng vòng thu gọn 5 điểm chạm đánh số `1-5`, chạm bước nào mới mở giải thích bên dưới.
3. **Thiếu mô phỏng tương tác thí nghiệm lên men và kháng kháng sinh:** Mô phỏng chọn nhiệt độ ủ sữa chua ($15^\circ\text{C}, 42^\circ\text{C}, 70^\circ\text{C}$) theo dõi pH và đông tụ casein, hoặc mô phỏng ngừng kháng sinh sớm ở ngày thứ 3 làm chủng mang plasmid kháng bùng phát.
4. **Khoảng trống kỹ năng thực hành vô trùng và nhuộm Gram:** Bổ sung khung tương tác sắp xếp trình tự hơ miệng ống nghiệm trên đèn cồn, ria đĩa phân lập khuẩn lạc đơn, và 4 bước nhuộm Gram (tím kết tinh, Lugol cầm màu, tẩy cồn, nhuộm bổ sung safranin đỏ hồng).
5. **Liên kết liên môn:** Toán học (hàm mũ $y = a \cdot 2^x$ và tuyến tính hóa bằng logarit), Hóa học (lên men ethanol/lactic, điểm đẳng điện casein $\text{pH} \approx 4{,}6$, cồn $70^\circ$ hiệu quả hơn cồn tuyệt đối $99^\circ$ vì có nước giúp thấm sâu vào màng tế bào thay vì làm đông tụ vỏ protein tức thì), Tin học và Y tế cộng đồng (hệ số lây nhiễm $R_0$ và ngưỡng miễn dịch cộng đồng).
