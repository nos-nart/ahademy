---
topicId: inf-10-03-thiet-ke-do-hoa-so
subject: informatics
grade: 10
chapterNumber: 3
title: Thiết kế đồ họa số
gdpt2018Textbooks:
  - Kết nối tri thức với cuộc sống (Chủ đề 4: Ứng dụng tin học, Thiết kế đồ họa với Inkscape)
  - Chân trời sáng tạo (Chủ đề E: Ứng dụng tin học, Thiết kế đồ họa với Inkscape)
  - Cánh diều (Chủ đề E: Ứng dụng tin học, Thực hành thiết kế đồ họa với GIMP và/hoặc Inkscape)
examWeight: "THPT Tin học: 0-4% (chủ yếu câu hỏi nền tảng phân biệt đồ họa vector và bitmap trong Phần I; trọng tâm đánh giá thực hành và dự án trên lớp)"
estimatedStudyHours: 10
prerequisites:
  - inf-10-01-bieu-dien-thong-tin-va-he-thong-may-tinh
unlocks:
  - inf-11-01-he-dieu-hanh-va-phan-mem-nguon-mo
  - inf-12-03-tao-trang-web-html-va-css
  - inf-12-04-cs-ict-mo-phong-hoc-may-va-du-an-so
---

# Chương 3: Thiết kế đồ họa số

## 1. Bắt đầu nhẹ nhàng: Đồ họa máy tính thực chất chỉ có hai cách vẽ

Nếu từng thử vẽ logo câu lạc bộ trên phần mềm thiết kế rồi thấy đủ loại khái niệm như Vector, Bitmap, Fill, Stroke, Path Boolean, Smooth node hay Alpha, em có thể cảm thấy hơi choáng trước bảng công cụ dày đặc nút bấm. Tin vui là đằng sau mọi phần mềm đồ họa từ Inkscape đến GIMP hay Illustrator chỉ có đúng **hai cách lưu giữ hình ảnh hoàn toàn khác nhau**. Khi hiểu rõ hai cách lưu này, mọi lựa chọn về định dạng tệp, thu phóng và phép ghép hình sẽ trở nên cực kỳ hợp lý.

Hãy thử hình dung bằng hai bức tranh quen thuộc:

- **Đồ họa điểm ảnh (Bitmap / Raster) giống như bức tranh vẽ trên giấy kẻ ô vuông.** Mỗi ô vuông tô một màu cố định (gọi là pixel). Ảnh chụp phong cảnh hay chân dung có hàng triệu sắc thái chuyển màu mượt mà thì phải lưu kiểu này (JPEG, PNG, WebP). Nhưng nếu em kéo bức ảnh ô vuông đó phóng to gấp 10 lần lên tấm biển quảng cáo, từng ô vuông sẽ lộ to tướng và tạo răng cưa mờ nhòe.
- **Đồ họa vectơ (Vector) giống như một bản công thức chỉ dẫn vẽ.** Thay vì lưu từng ô màu, máy tính lưu dòng lệnh toán học: "Vẽ một hình tròn tâm ở giữa trang, bán kính bằng 1/4 chiều rộng, tô nền đỏ, viền đen". Dù em in lên con tem thư nhỏ xíu hay phóng lên phông sân khấu rộng 4 mét, máy tính chỉ cần tính lại công thức đó ở kích thước mới nên nét vẽ luôn sắc mịn (SVG, AI, EPS).

Từ nền tảng chung lớp 10, nếu theo định hướng **Tin học ứng dụng (ICT)**, em sẽ làm chủ quy trình dựng logo, áp phích bằng Inkscape hoặc xử lý ảnh bằng GIMP. Nếu theo định hướng **Khoa học máy tính (CS)**, em sẽ nhìn thấy bên dưới tệp SVG thực chất là các thẻ văn bản XML (`<path>`, `<circle>`) cùng toán học của đường cong Bézier, làm nền trực tiếp cho thiết kế web HTML/CSS và xử lý ảnh học máy ở lớp 12.

::spoiler{title="Đối chiếu nhanh 3 bộ sách giáo khoa (KNTT, CTST, Cánh diều)"}
Cả ba bộ sách GDPT 2018 đều hướng tới năng lực sáng tạo sản phẩm truyền thông số bằng phần mềm nguồn mở:

- **Kết nối tri thức với cuộc sống (KNTT):** Chọn chuyên sâu đồ họa vectơ với Inkscape: đối tượng cơ bản, tô màu Fill/Stroke, phép toán trên đường dẫn Path (Union, Difference, Intersection, Exclusion, Division), tinh chỉnh đường cong Bézier bằng công cụ Node, đặt chữ theo đường cong (`Put on Path`) và xuất PNG.
- **Chân trời sáng tạo (CTST):** Dùng Inkscape làm công cụ chính, bổ sung thêm nguyên tắc bố cục thị giác, phối màu hài hòa (RGB/HSL/CMYK) và thiết kế bộ ấn phẩm tuyên truyền.
- **Cánh diều (CD):** Cho phép chọn thực hành linh hoạt với GIMP (xử lý ảnh bitmap bằng vùng chọn, lớp ảnh Layer, tẩy xóa chi tiết, chỉnh màu) hoặc Inkscape (vẽ vectơ), chú trọng phân biệt tác vụ nào nên dùng phần mềm nào.
::

---

## 2. Khám phá từng dạng bài (Từ dễ đến khó)

Đừng cố học thuộc vị trí nút bấm trên menu. Ở mỗi dạng dưới đây, em hãy đọc phần gốc vấn đề để hiểu máy tính thực sự tính toán gì đằng sau hình vẽ, rồi thử giải ba ví dụ từ dễ đến khó.

:::::problem-type-tabs
::::problem-type-tab{title="Dạng 1: Đồ họa vectơ và đồ họa điểm ảnh (Bitmap)" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đứng trước một yêu cầu thiết kế, việc chọn Vectơ hay Bitmap chỉ phụ thuộc vào hai câu hỏi: **Hình này có phải là tập hợp hình học, chữ viết, biểu tượng cần phóng to thu nhỏ liên tục không?** và **Hình này có chứa hàng triệu chi tiết chuyển màu tự nhiên như ảnh chụp không?**

1. Cần độ sắc nét tuyệt đối ở mọi kích thước (logo, biểu tượng web, bản vẽ kỹ thuật, phông chữ) $\to$ dùng **Đồ họa vectơ** (Inkscape, Illustrator; định dạng `.svg`, `.ai`, `.eps`, `.pdf`).
2. Cần thể hiện ánh sáng, bóng đổ, màu da người hay cảnh thiên nhiên chân thực $\to$ dùng **Đồ họa điểm ảnh** (GIMP, Photoshop; định dạng `.png`, `.jpg`, `.webp`, `.bmp`). Lưu ý nhỏ khi xuất web hoặc chèn nền: `.jpg` nén nhẹ cho ảnh chụp nhưng **không có nền trong suốt**, còn `.png` và `.svg` giữ được nền trong suốt.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Phân loại các tệp và phần mềm sau vào hai nhóm Đồ họa Vectơ và Đồ họa Điểm ảnh (Bitmap): `logo_clb.svg`, `anh_tap_the.jpg`, `icon_menu.png`, phần mềm `Inkscape`, phần mềm `GIMP`.

**Cùng nghĩ trước khi làm.** Hãy tự hỏi từng mục đang lưu bằng công thức hình học hay bằng lưới ô màu pixel.

:::step-walkthrough
::step{number="1" title="Nhóm Đồ họa Vectơ"}
- `logo_clb.svg`: Định dạng SVG lưu đối tượng hình học theo công thức toán học $\to$ **Vectơ**.
- `Inkscape`: Phần mềm chuyên vẽ và chỉnh sửa hình học vectơ nguồn mở $\to$ **Vectơ**.
::
::step{number="2" title="Nhóm Đồ họa Điểm ảnh (Bitmap)"}
- `anh_tap_the.jpg` và `icon_menu.png`: Đều lưu bức ảnh dưới dạng lưới điểm ảnh màu cố định $\to$ **Bitmap**.
- `GIMP`: Phần mềm xử lý, cắt ghép và chỉnh sửa ảnh điểm ảnh nguồn mở $\to$ **Bitmap**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Câu lạc bộ Tin học thiết kế một huy hiệu hình tròn kèm tên câu lạc bộ để dùng cho ba mục đích: (1) gắn làm biểu tượng nhỏ trên trang web của trường, (2) chèn đè lên góc một bức ảnh chụp kỷ yếu (cần nền xung quanh huy hiệu trong suốt), và (3) gửi nhà in phóng to làm phông nền sân khấu rộng $4\text{ m} \times 2\text{ m}$. Em hãy chọn định dạng tệp phù hợp nhất cho từng mục đích.

:::step-walkthrough
::step{number="1" title="Chọn định dạng cho web và chèn nền trong suốt"}
- Trên trang web hiện đại, dùng định dạng **`.svg`** giúp biểu tượng siêu nhẹ và sắc nét trên cả màn hình điện thoại mật độ điểm ảnh cao.
- Khi cần chèn vào các phần mềm trình chiếu hoặc ảnh chụp chỉ nhận ảnh điểm ảnh có nền trong suốt, dùng **`.png`** (vì PNG hỗ trợ kênh Alpha trong suốt, không biến nền thành màu trắng đục như `.jpg`).
::
::step{number="2" title="Chọn định dạng gửi in phông sân khấu khổ lớn"}
Phải xuất định dạng vectơ (**`.pdf`** hoặc **`.svg`**) trực tiếp từ Inkscape để máy in khổ lớn tính lại đường nét sắc mịn tuyệt đối ở kích thước $4\text{ m} \times 2\text{ m}$, không bị vỡ hạt.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi mở lại một bức ảnh chụp `.jpg` bằng Inkscape rồi lưu sang `.svg`, bức ảnh đó có tự biến thành ảnh vectơ phóng to không vỡ không?"}
Không. Nếu chỉ nhúng nguyên tấm ảnh `.jpg` vào trong tệp `.svg` mà không đồ lại thành đường nét hình học (Trace Bitmap), bên trong vẫn là lưới điểm ảnh cũ nên khi phóng to vẫn lộ răng cưa như thường.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán (Đúng/Sai theo cấu trúc THPT mới).** Một nhóm học sinh dùng Inkscape thiết kế áp phích cho ngày hội STEM. Khi hoàn tất, các bạn muốn lưu một bản để tuần sau chỉnh sửa tiếp, một bản đăng lên trang web của trường với yêu cầu nền trong suốt ở các góc bo tròn, và một bản in màu trên giấy A3. Xét tính đúng sai của bốn nhận định sau:

- a) Để tuần sau tiếp tục tách rời và đổi màu từng chữ cái, nhóm cần lưu tệp gốc ở định dạng `.svg`.
- b) Để giữ được nền trong suốt ở các góc khi đưa lên mạng, nhóm nên xuất ra định dạng `.jpg` với chất lượng 100%.
- c) Nếu nhóm chọn chế độ xuất `Export PNG` toàn trang (`Page`) dù bản vẽ logo chỉ nằm gọn ở góc nhỏ, ảnh thu được sẽ có nhiều khoảng trắng thừa xung quanh.
- d) Khi xuất ảnh PNG để xem trên màn hình laptop thường chỉ cần mật độ $96\text{ DPI}$, nhưng khi gửi đi in ấn sắc nét trên giấy cần đặt độ phân giải cao hơn (như $300\text{ DPI}$).

:::method-compare
::method-tab{title="Góc nhìn 1: Kiểm tra theo đặc tính kỹ thuật của từng định dạng"}
- Ý a) Đúng. Định dạng `.svg` giữ nguyên cấu trúc từng đối tượng, lớp ảnh và thuộc tính chữ để chỉnh sửa lại bất cứ lúc nào.
- Ý b) Sai. Định dạng `.jpg` hoàn toàn không hỗ trợ kênh trong suốt (Alpha); vùng nền rỗng sẽ tự động bị lấp thành màu trắng đục. Muốn giữ nền trong suốt phải dùng `.png`, `.webp` hoặc `.svg`.
- Ý c) Đúng. Chế độ `Page` xuất toàn bộ khổ giấy trang vẽ, còn muốn lấy gọn vừa khít phần đã chọn phải chuyển sang chế độ `Selection` hoặc `Drawing`.
- Ý d) Đúng. Màn hình hiển thị thường dùng chuẩn $72$ đến $96\text{ DPI}$, trong khi bản in giấy nhìn gần cần $300\text{ DPI}$ để không thấy hạt răng cưa.
::
::method-tab{title="Góc nhìn 2: Kiểm tra bằng kịch bản lỗi thực tế"}
Hầu hết lỗi của người mới dùng Inkscape rơi đúng vào hai tình huống:
1. **Nhầm nơi lưu gốc với nơi xuất thành phẩm:** Xuất xong `.png` hoặc `.jpg` rồi đóng phần mềm mà quên lưu `.svg` là mất quyền sửa từng hình bên trong. Nên ý a) đúng.
2. **Nhầm chế độ xuất và mất nền:** `Page` dính lề giấy trắng (ý c đúng), còn `.jpg` biến nền trong suốt thành nền trắng (ý b sai).
::
:::

::::

::::problem-type-tab{title="Dạng 2: Không gian màu và kênh Alpha với Opacity" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Màu sắc trên máy tính khác nhau tùy vào nơi hiển thị là **màn hình phát sáng** hay **giấy in phản xạ mực**:

1. **Hệ màu cộng RGB** (Đỏ, Xanh lá, Xanh dương): Màn hình tự phát ra ánh sáng. Khi trộn cả ba ánh sáng tối đa `(255, 255, 255)` ta được màu **trắng**; tắt hết `(0, 0, 0)` ra màu **đen**. Mỗi kênh dùng $8\text{ bit}$ ($0..255$), thường viết gọn bằng mã Hex `#RRGGBB`.
2. **Hệ màu trừ CMYK** (Xanh lơ, Hồng cánh sen, Vàng, Đen): Dùng cho máy in. Mực in hấp thụ ánh sáng, trộn mực chồng lên nhau càng tối dần nên dùng cho in ấn.
3. **Kênh Alpha với Opacity:** Một hình vẽ vectơ có hai phần tô riêng là màu nền bên trong (**Fill**) và màu đường viền bao quanh (**Stroke**). Nếu em giảm thanh trượt **Alpha (A)** của riêng phần Fill, chỉ nền bên trong mờ đi còn đường viền vẫn đậm $100\%$. Nếu em giảm **Opacity (O)** của cả đối tượng, cả nền lẫn viền đều mờ đi cùng lúc.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Trong bảng chọn màu RGB của phần mềm đồ họa, một màu sắc có thông số `(R=0, G=0, B=255)` và một màu khác có thông số `(R=255, G=255, B=255)`. Cho biết màu sắc hiển thị của hai mã màu trên.

**Cùng nghĩ trước khi làm.** Nhớ nguyên tắc trộn ánh sáng phát ra trên màn hình đen: bật hết đèn là màu gì, chỉ bật đèn xanh dương là màu gì?

:::step-walkthrough
::step{number="1" title="Đọc từng kênh ánh sáng"}
- `(0, 0, 255)` nghĩa là tắt hoàn toàn ánh sáng Đỏ (R) và Xanh lá (G), chỉ bật hết mức ánh sáng Xanh dương (B) $\to$ hiển thị **màu xanh dương thuần**.
::
::step{number="2" title="Xác định kết quả khi trộn cả 3 kênh tối đa"}
- `(255, 255, 255)` là bật cả 3 tia sáng Đỏ, Xanh lá, Xanh dương ở cường độ cao nhất $\to$ mắt người nhận thấy **màu trắng**.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Khi thiết kế hộp chú thích cho một bức ảnh, An vẽ một hình chữ nhật màu xanh dương có viền vàng dày $4\text{ px}$ đặt đè lên bức ảnh. An muốn phần nền xanh của hình chữ nhật mờ $50\%$ để nhìn xuyên qua thấy bức ảnh phía dưới, nhưng đường viền vàng vẫn phải đậm nét rõ ràng $100\%$. An kéo thanh `Opacity` xuống $50\%$ thì thấy cả đường viền vàng cũng bị mờ theo. Hãy giải thích lỗi và chỉ cách sửa đúng.

:::step-walkthrough
::step{number="1" title="Tìm nguyên nhân lỗi"}
Thuộc tính `Opacity` tác động lên **toàn bộ đối tượng** (gồm cả Fill, Stroke và mọi phần tử bên trong nhóm), nên giảm `Opacity` xuống $50\%$ làm đường viền vàng bị mờ đi một nửa.
::
::step{number="2" title="Sửa bằng kênh Alpha riêng của Fill"}
Giữ nguyên `Opacity = 100%` của đối tượng. Chuyển sang thẻ **Fill**, giữ màu xanh dương và kéo riêng thanh trượt **A (Alpha)** về $50\%$ (tức giá trị khoảng $128$ trên thang $255$). Lúc này chỉ có nền xanh trong suốt một nửa, còn viền vàng trong thẻ **Stroke Paint** giữ `Alpha = 100%` nên vẫn đậm nét hoàn toàn.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Giá trị màu HSL gồm 3 thành phần nào giúp người thiết kế chỉnh độ sáng tối tự nhiên hơn RGB?"}
HSL gồm **Hue** (tông màu trên vòng tròn $0^\circ$ đến $360^\circ$), **Saturation** (độ bão hòa / độ tươi của màu từ $0\%$ đến $100\%$) và **Lightness** (độ sáng tối từ đen $0\%$ qua màu chuẩn $50\%$ tới trắng $100\%$).
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một học sinh tạo nút bấm trang web bằng Inkscape có nền xanh lam `#2563EB` trên màn hình laptop nhìn rất rực rỡ. Khi đem tệp đó đi in tờ rơi trên giấy bằng máy in màu văn phòng mà không kiểm tra hệ màu, bản in ra bị xỉn và tối hơn nhiều so với màn hình. Hãy phân tích nguyên nhân theo hai góc nhìn: vật lý hiển thị và quy trình chỉnh màu trước khi xuất.

:::method-compare
::method-tab{title="Góc nhìn 1: Bản chất vật lý giữa RGB và CMYK"}
Màn hình máy tính tự phát sáng theo hệ màu cộng **RGB** có dải màu rực rỡ rất rộng (đặc biệt là các tông xanh lam neon như `#2563EB`). Ngược lại, mực in trên giấy hoạt động theo hệ màu trừ **CMYK** dựa vào ánh sáng phản xạ từ môi trường, có không gian màu hẹp hơn RGB. Nhiều sắc độ xanh sáng trên màn hình không thể pha ra chính xác bằng mực in CMYK nên khi máy in tự động chuyển đổi sẽ bị xỉn xuống.
::
::method-tab{title="Góc nhìn 2: Quy trình kiểm tra và điều chỉnh khi thiết kế"}
1. Nếu thiết kế chỉ đăng web hay trình chiếu: giữ nguyên không gian màu RGB.
2. Nếu thiết kế để in ấn: chuyển bảng màu tham chiếu sang hệ CMYK ngay từ đầu hoặc kiểm tra gam màu in (tránh chọn các màu quá chói nằm ngoài ngưỡng mực CMYK), đồng thời in thử một bản nháp cỡ nhỏ trước khi in hàng loạt.
::
:::

::::

::::problem-type-tab{title="Dạng 3: Phép toán Path Boolean và thứ tự lớp Z-order" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Thay vì phải nắn tay vẽ những hình phức tạp như trăng lưỡi liềm hay bánh răng, đồ họa vectơ cho phép em lấy hai hình đơn giản ghép hoặc cắt nhau như xếp giấy thủ công. Nhưng để không bao giờ chọn nhầm kết quả khi làm bài tập cắt hình, em chỉ cần nhớ đúng một quy tắc về **Z-order (thứ tự xếp chồng trên dưới)**:

- Trong Inkscape, khi thực hiện phép **Difference (Hiệu)**, đối tượng nằm **bên dưới** đóng vai trò là tờ giấy nền, còn đối tượng nằm **bên trên** đóng vai trò là con dao cắt bỏ phần chồng lên. Tức là luôn lấy **Hình Dưới trừ Hình Trên** (chứ không phụ thuộc vào việc em bấm chuột chọn hình nào trước!).
- **Union (Hợp):** Hàn dính các hình thành một đường dẫn duy nhất, bỏ nét cắt ở giữa và dùng chung một màu của hình dưới.
- **Intersection (Giao):** Chỉ giữ lại đúng phần diện tích chồng lên nhau của hai hình.
- **Exclusion (Loại trừ):** Giữ lại mọi phần không chồng lên nhau và khoét rỗng phần giao ở giữa.
- **Division (Chia cắt):** Dùng đường viền của hình trên làm dao cắt rời hình dưới thành nhiều mảnh rời nhau.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Phân biệt kết quả khi chọn một hình tròn đỏ và một hình vuông xanh giao nhau rồi bấm lệnh `Object -> Group` (`Ctrl+G`) so với lệnh `Path -> Union` (`Ctrl++`).

**Cùng nghĩ trước khi làm.** Một bên là buộc dây chun gom chung lại để dời đi, một bên là hàn dính bằng keo thành một miếng duy nhất. Bên nào vẫn giữ hai màu khác nhau và tách lại dễ dàng?

:::step-walkthrough
::step{number="1" title="Khi dùng Group (Nhóm đối tượng)"}
Hình tròn vẫn giữ màu đỏ, hình vuông vẫn giữ màu xanh; em chỉ gom tạm chúng thành một nhóm để kéo đi cùng lúc hoặc phóng to thu nhỏ chung. Bấm `Ungroup` là hai hình tách rời nguyên vẹn như ban đầu.
::
::step{number="2" title="Khi dùng Union (Hợp đường dẫn)"}
Đường viền giao ở giữa biến mất hoàn toàn, hai hình bị hàn thành **một đối tượng Path duy nhất** và dùng chung một kiểu tô màu (màu của hình nằm dưới). Không thể tách lại bằng lệnh `Ungroup`.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Cho hình vuông màu xanh dương `A` nằm ở lớp dưới, và hình tròn màu cam `B` có tâm trùng một góc của hình vuông `A` nằm đè lên lớp trên. Hãy mô tả hình thu được và màu sắc của nó nếu ta chọn cả hai rồi thực hiện lần lượt từng phép độc lập: (1) `Difference`, (2) `Intersection`, (3) Nếu đổi hình vuông `A` lên trên hình tròn `B` rồi mới bấm `Difference` thì kết quả đổi thành gì?

:::step-walkthrough
::step{number="1" title="Xác định hình kết quả khi B nằm trên A"}
- **`Difference` (Hình dưới A trừ hình trên B):** Hình vuông xanh `A` bị hình tròn `B` khoét mất một phần góc tư bên trên, kết quả còn lại phần hình vuông bị khuyết màu xanh dương.
- **`Intersection` (Giao giữa A và B):** Chỉ giữ lại đúng mảnh hình quạt (1/4 hình tròn) nằm chồng lên nhau, mang màu của hình nằm dưới (xanh dương).
::
::step{number="2" title="Kiểm tra khi đảo ngược Z-order (A lên trên B)"}
Khi đưa hình vuông `A` lên trên hình tròn `B` (bằng phím `Page Up`), lúc này `A` trở thành con dao cắt. Lệnh `Difference` sẽ lấy hình tròn cam `B` ở dưới trừ đi góc vuông `A` ở trên, để lại mảnh hình tròn màu cam bị khuyết mất 1/4 góc.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Muốn cắt một hình tròn thành 2 nửa riêng biệt bằng một đường thẳng đặt ngang qua tâm thì dùng lệnh Path nào?"}
Đặt đường thẳng lên trên hình tròn rồi chọn cả hai và bấm **`Path -> Division`** (Chia cắt). Đường thẳng ở trên sẽ cắt đôi hình tròn ở dưới thành hai nửa bán nguyệt tách rời nhau, và đường thẳng dao cắt tự biến mất.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Thiết kế biểu tượng một hình trăng lưỡi liềm cân đối ôm lấy một ngôi sao năm cánh (sao cho đường cong ngoài và đường cong trong của trăng lưỡi liềm sắc nét tuyệt đối, không gồ ghề). Hãy so sánh hai cách tiếp cận dựng hình trăng lưỡi liềm trên Inkscape.

:::method-compare
::method-tab{title="Góc nhìn 1: Dựng bằng phép toán Path Difference"}
1. Vẽ hình tròn `A` (giữ `Ctrl` để tròn đều), nhân đôi thành hình tròn `B` rồi dịch `B` lệch nhẹ sang một phía và nằm trên `A`.
2. Chọn cả hai hình tròn và thực hiện `Path -> Difference`. Hình tròn `B` ở trên khoét đúng một phần hình tròn `A` ở dưới, tạo ngay hình trăng lưỡi liềm có hai cung tròn đều tăm tắp.
3. Dùng công cụ Star vẽ ngôi sao năm cánh đặt vào phần khuyết. Cách này cho hình học cân đối tuyệt đối, ít phụ thuộc độ khéo tay và sửa bán kính cực nhanh.
::
::method-tab{title="Góc nhìn 2: Vẽ trực tiếp bằng đường cong Bézier (Pen + Node)"}
1. Dùng công cụ Pen chấm 2 điểm neo ở hai đầu nhọn của lưỡi liềm rồi nối khép kín.
2. Chuyển 2 điểm đầu nhọn thành Corner node (đỉnh nhọn) để đường lưng và đường bụng đổi hướng gắt tại hai mũi nhọn.
3. Kéo hai đường nối cong sang cùng một phía để tạo lưng ngoài và bụng trong. Cách này rất nhẹ về số lượng điểm neo, phù hợp khi cần cách điệu nét vẽ nghệ thuật tự do không tuân theo cung tròn chuẩn.
::
:::

::::

::::problem-type-tab{title="Dạng 4: Đường cong Bézier, chữ theo đường dẫn và ảnh Bitmap" badge="3 ví dụ"}

### Hiểu gốc vấn đề

Đường cong trong đồ họa vectơ được điều khiển bởi các **điểm neo (Node)** và các **tay đòn (Handle)** kéo ra từ điểm neo đó:

1. **Smooth / Symmetric node (Điểm neo trơn):** Hai tay đòn luôn thẳng hàng với nhau qua điểm neo như một cái bập bênh. Nhờ thẳng hàng, đường cong đi qua điểm neo luôn uốn lượn trơn mượt không bị gãy góc.
2. **Corner / Cusp node (Điểm góc nhọn):** Hai tay đòn bẻ gập độc lập với nhau thành chữ V, dùng để vẽ mũi nhọn của cánh hoa, chiếc lá hay mũi trăng lưỡi liềm.
3. **Chữ uốn theo đường dẫn (`Put on Path`):** Thực chất chữ vẫn đang bám nhờ vào hình tròn vô hình bên cạnh. Nếu em xóa hình tròn đó trước khi chuyển chữ thành hình vẽ (`Object to Path`), chữ sẽ mất điểm tựa và bật thẳng trở lại.
4. **Chỉnh sửa ảnh Bitmap không phá hủy (GIMP):** Thay vì dùng cục tẩy (Eraser) xóa cứng các pixel trên ảnh gốc khiến không thể khôi phục lại chi tiết lỡ xóa nhầm, người thiết kế chuyên nghiệp dùng **Mặt nạ lớp (Layer Mask)** vẽ màu đen để che đi và màu trắng để hiện lại bất cứ lúc nào.

#### Ví dụ 1 (Khởi động - Dễ)

**Bài toán.** Khi dùng công cụ Node chỉnh sửa cánh một bông hoa vectơ trong Inkscape, em muốn đầu cánh hoa uốn tròn mượt mà và một chiếc lá bên cạnh có đỉnh mũi nhọn gắt. Em cần chọn loại điểm neo nào cho mỗi vị trí?

**Cùng nghĩ trước khi làm.** Hãy nhớ chuyển động của cái bập bênh thẳng hàng so với hai cánh tay bẻ gập độc lập.

:::step-walkthrough
::step{number="1" title="Chọn điểm neo cho đầu cánh hoa mượt"}
Dùng **Smooth node** (hoặc Symmetric node): hai tay đòn luôn thẳng hàng, giúp đường cong đi qua đỉnh cánh hoa trơn tru liên tục.
::
::step{number="2" title="Chọn điểm neo cho đỉnh mũi lá nhọn"}
Dùng **Corner / Cusp node**: cho phép bẻ hướng hai tay đòn độc lập tại đúng đỉnh lá để tạo góc nhọn sắc nét.
::
:::

#### Ví dụ 2 (Hiểu sâu - Vừa)

**Bài toán.** Bảo vẽ một hình tròn, nhập dòng chữ `"CLB TIN HOC"` rồi chọn cả hai và bấm `Text -> Put on Path` để uốn cong chữ theo hình tròn. Sau đó, Bảo muốn giấu đường viền hình tròn đi nên bấm chọn hình tròn và nhấn phím `Delete`. Ngay lập tức, dòng chữ bật thẳng lại thành hàng ngang. Ngoài ra, khi Bảo gửi tệp `.svg` này sang máy tính khác để in, phông chữ nghệ thuật bị tự động đổi sang phông mặc định xấu xí. Hãy chỉ ra nguyên nhân và cách làm đúng cho cả hai vấn đề.

:::step-walkthrough
::step{number="1" title="Ẩn đường dẫn đúng cách mà không làm hỏng chữ"}
Khi chưa chuyển chữ thành đường dẫn, đối tượng Text vẫn đang đọc tọa độ từ hình tròn phụ. Xóa hình tròn làm chữ mất đường dẫn để bám theo. Cách đúng: giữ nguyên hình tròn đó, mở bảng `Fill and Stroke` và tắt cả nền lẫn viền (`Fill = None`, `Stroke = None`) để hình tròn tàng hình nhưng vẫn giữ độ cong cho chữ.
::
::step{number="2" title="Chống lỗi phông chữ khi mở trên máy khác"}
Máy khác bị đổi phông vì máy đó chưa cài sẵn bộ phông chữ nghệ thuật của Bảo. Trước khi xuất bản gửi đi in (sau khi đã lưu một bản `.svg` gốc dự phòng), hãy chọn dòng chữ và chạy **`Path -> Object to Path`** để biến các chữ cái thành các hình vẽ vectơ thuần túy. Khi đã biến thành Path, có thể xóa hình tròn phụ và mở trên bất kỳ máy tính nào cũng không bao giờ bị lỗi phông chữ.
::
:::

::spoiler{title="Tự kiểm tra nhanh: Khi đặt chữ ở nửa dưới hình tròn mà chữ bị lộn ngược từ phải sang trái, xử lý thế nào?"}
Chỉ cần chọn hình tròn dẫn hướng rồi lật ngang/dọc (phím `H` hoặc `V`) hoặc chạy `Path -> Reverse` để đảo chiều đường dẫn; dòng chữ sẽ tự động chạy vào mặt trong hoặc xoay thuận chiều đọc từ trái sang phải.
::

#### Ví dụ 3 (Thử thách - Khó)

**Bài toán.** Một học sinh dùng GIMP ghép bức ảnh chân dung một bạn học sinh (Layer trên) vào nền phong cảnh sân trường (Layer dưới). Sau khi tách nền xong, bạn nhận ra đã lỡ xóa mất một phần vành tai của nhân vật. Hãy so sánh cách dùng công cụ Tẩy (`Eraser`) trực tiếp so với dùng Mặt nạ lớp (`Layer Mask`) trong tình huống này.

:::method-compare
::method-tab{title="Góc nhìn 1: Dùng công cụ Tẩy (Eraser) trực tiếp"}
Công cụ `Eraser` xóa vĩnh viễn dữ liệu điểm ảnh tại vùng quét trên lớp ảnh đó. Nếu đã làm thêm 20 bước chỉnh màu tiếp theo mới phát hiện phần vành tai bị lẹm, người dùng không thể undo lại dễ dàng vì dữ liệu pixel gốc tại vùng vành tai đã biến mất khỏi bộ nhớ lớp ảnh.
::
::method-tab{title="Góc nhìn 2: Dùng Mặt nạ lớp (Layer Mask) không phá hủy"}
Với `Layer Mask`, toàn bộ bức ảnh gốc vẫn còn nguyên vẹn $100\%$. Mặt nạ chỉ là một lớp phụ trắng đen gắn kèm: vùng tô **đen** trên mặt nạ sẽ làm lớp ảnh ẩn đi (trong suốt), vùng tô **trắng** sẽ làm lớp ảnh hiện ra. Khi phát hiện phần vành tai bị che nhầm, chỉ cần chọn cọ vẽ màu trắng tô nhẹ lên đúng chỗ đó trên mặt nạ là vành tai hiện lại nguyên vẹn ngay lập tức.
::
:::

::::
:::::

---

## 3. Những chỗ dễ vướng và cách tự gỡ

Khi thực hành vẽ hoặc làm câu hỏi trắc nghiệm đồ họa số, phần lớn lỗi sai rơi vào bốn tình huống quen thuộc sau.

::trap-alert{title="Vướng 1: Nghĩ rằng chọn hình nào trước thì phép Difference sẽ cắt hình đó"}
Trong Inkscape, thứ tự bấm chuột chọn trước hay chọn sau **không quyết định** kết quả phép hiệu (`Difference`). Lệnh `Difference` luôn lấy **đối tượng nằm ở lớp dưới trừ đi đối tượng nằm ở lớp trên** (theo Z-order). Cách tự gỡ: trước khi bấm `Ctrl+-`, liếc xem hình nào đang đè lên trên hình kia; nếu muốn đổi vai trò dao cắt, bấm `Page Up` hoặc `Page Down` để đảo lớp trước.
::

::trap-alert{title="Vướng 2: Xóa đường dẫn phụ ngay sau khi dùng Put on Path"}
Nếu em xóa vòng tròn dẫn hướng trong khi dòng chữ vẫn đang ở dạng văn bản gõ được (`Text`), chữ sẽ lập tức nhảy thẳng hàng trở lại. Muốn giấu vòng tròn mà vẫn sửa được lỗi chính tả sau này, hãy đặt `Fill = None` và `Stroke = None` cho vòng tròn đó; chỉ xóa vòng tròn khi đã chạy `Path -> Object to Path`.
::

::trap-alert{title="Vướng 3: Xuất logo nền trong suốt sang định dạng .jpg hoặc quên chọn Selection"}
Định dạng `.jpg` không có kênh Alpha nên mọi vùng nền rỗng sẽ biến thành nền trắng đục. Tương tự, nếu bấm `Export PNG` mà để mặc định `Page`, ảnh xuất ra sẽ ôm theo cả khoảng trắng thừa của khổ giấy A4. Cách kiểm tra nhanh: muốn nền trong suốt phải chọn `.png` hoặc `.svg`, và kiểm tra lại nút `Selection` ở góc bảng Export.
::

::trap-alert{title="Vướng 4: Nhầm Group với Union, và xuất ảnh 96 DPI đem đi in giấy"}
`Group` (`Ctrl+G`) chỉ gom tạm các hình giữ nguyên màu riêng và tách ra được (`Ungroup`). `Union` (`Ctrl++`) hàn chết thành một đối tượng Path duy nhất dùng chung một màu. Ngoài ra, đừng thấy ảnh PNG $96\text{ DPI}$ nét trên màn hình laptop mà mang đi in giấy, vì bản in cần $300\text{ DPI}$ hoặc xuất thẳng vectơ `.pdf`/`.svg`.
::

---

## 4. Ghi chú biên tập và hiển thị trên Ahademy

Phần này phục vụ đội ngũ biên tập và kỹ sư Ahademy khi dựng bài giảng tương tác cho Chương 3 Tin học 10.

### Khối Markdown và tương tác cần hỗ trợ

- **Các khối đã có sẵn trong Ahademy:**
  - GFM Table và Task List (`ComarkMarkdownRenderer`): Dùng cho bảng so sánh Vector vs Bitmap, bảng phím tắt Inkscape tối giản, bảng định dạng tệp (SVG, PNG, JPG, PDF, WebP) và checklist kiểm tra trước khi xuất ấn phẩm.
  - `LogicTileSorterManipulative` (`interactive-lab.ts`): Dùng để học sinh kéo thả phân loại định dạng tệp, phần mềm và tình huống sử dụng vào hai nhóm Đồ họa Vectơ và Đồ họa Điểm ảnh.
  - Alert Callouts: Nhắc lỗi Z-order và lỗi nền trắng JPEG.
- **Các khối cần xây mới hoặc nâng cấp:**
  - **`vector-raster-compare` [Ưu tiên P1, Xây mới]:** Khung chia đôi tương tác cho phép kéo thanh trượt phóng đại đồng thời (từ 100% đến 800%) một hình SVG vectơ và phiên bản Bitmap của nó để quan sát răng cưa và dung lượng.
  - **`path-boolean-sandbox` [Ưu tiên P1, Xây mới]:** Cho chọn hai hình cơ bản, bấm nút đảo thứ tự Z-order và thử ngay 5 phép toán `Union`, `Difference`, `Intersection`, `Exclusion`, `Division` với kết quả SVG cập nhật tức thì.
  - **`color-space-lab` [Ưu tiên P2, Xây mới]:** Thanh trượt chỉnh R, G, B (0 đến 255), kênh Alpha (0% đến 100%), xem mã Hex `#RRGGBB` và minh họa khác biệt giữa `Opacity` toàn đối tượng với `Alpha` riêng của `Fill` (tận dụng nền tảng `packages/ui/src/components/color-picker.tsx`).

````markdown
```vector-raster-compare
{
  "shape": "star-badge",
  "zoomMin": 100,
  "zoomMax": 800,
  "defaultZoom": 400,
  "rasterResolutionPx": 64,
  "showPixelGrid": true,
  "caption": "Kéo mức thu phóng lên 600% để quan sát sự khác biệt giữa công thức vectơ và lưới điểm ảnh"
}
```
````

````markdown
```path-boolean-sandbox
{
  "bottomShape": { "type": "rect", "color": "#2563eb", "label": "Hình vuông (dưới)" },
  "topShape": { "type": "circle", "color": "#f97316", "label": "Hình tròn (trên)" },
  "allowSwapZOrder": true,
  "operations": ["union", "difference", "intersection", "exclusion", "division"]
}
```
````

````markdown
```color-space-lab
{
  "initialHex": "#2563EB",
  "showRgb": true,
  "showHsl": true,
  "showAlphaVsOpacityDemo": true
}
```
````

### Liên kết đề thi và mẫu câu hỏi tương tự

| Kỳ thi | Dạng bài thường gặp | Mức độ | Liên kết chương sau |
| --- | --- | --- | --- |
| THPT Tin học (từ 2025) | 0 đến 1 câu nền tảng Phần I về số hóa ảnh hoặc phân biệt định dạng ảnh vectơ/bitmap | NB đến TH | Tạo trang web HTML/CSS (nhúng SVG, PNG, WebP, mã màu Hex/RGB) ở lớp 12 |
| Đánh giá trên lớp & Dự án STEM | Thiết kế logo, áp phích, bộ nhận diện câu lạc bộ theo rubric thực hành | TH đến VD | Dự án số và truyền thông đa phương tiện |

- **Khung sinh đề biến thể:**
  - **NB (35%):** Phân biệt đồ họa vectơ và bitmap, nhận diện đuôi tệp `.svg`, `.png`, `.jpg`, phân biệt Fill và Stroke.
  - **TH (40%):** Dự đoán kết quả phép toán Path Boolean với thứ tự Z-order cho trước, nhận diện chế độ xuất ảnh, phân biệt Group với Union.
  - **VD (25%):** Phân rã một logo có sẵn thành chuỗi bước dựng hình từ hình cơ bản và phép toán Path, hoặc chẩn đoán lỗi quy trình (chữ bật thẳng, nền bị trắng, lỗi phông chữ khi chuyển máy).

### Điểm mù kỹ thuật cần lưu ý

1. **Nối mạch từ Inkscape lớp 10 sang thẻ `<svg>` trong HTML/CSS lớp 12:** Bổ sung hộp nhỏ "Nhìn dưới nắp ca-pô tệp SVG" (5 dòng mã XML) để học sinh thấy tệp `.svg` không chỉ là ảnh xuất ra mà còn nhúng trực tiếp vào mã web lớp 12.
2. **Rào cản cài đặt phần mềm trên điện thoại hoặc Chromebook:** Học sinh ôn bài ở nhà trên di động không mở được Inkscape/GIMP; các sandbox tương tác trên trình duyệt giúp nắm trọn tư duy cốt lõi mà không cần cài phần mềm.
3. **Nền lưới ca-rô trung tính cho minh họa trong Dark Mode:** Minh họa nét đen (`stroke="#000000"`) trên nền trong suốt sẽ tàng hình khi bật giao diện tối; cần đặt hình minh họa trên nền lưới ca-rô trung tính (checkerboard canvas) hoặc dùng token màu ngữ nghĩa.
4. **Trợ năng cho người mù màu (Color Vision Deficiency):** Mọi ví dụ về phép toán Path và phối màu không chỉ phân biệt hai hình bằng đỏ và xanh lá mà phải kết hợp hoa văn nét đứt và nhãn chữ `A`, `B` rõ ràng.
5. **Liên kết bản quyền phông chữ tiếng Việt:** Hướng dẫn tìm phông chữ hỗ trợ đầy đủ dấu tiếng Việt (như Google Fonts) và gắn liên kết chéo sang bài Bản quyền số ở Chương 2.
