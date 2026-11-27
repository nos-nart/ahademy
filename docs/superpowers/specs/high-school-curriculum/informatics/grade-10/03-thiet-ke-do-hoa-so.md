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

# Thiết kế đồ họa số

## 1. Bản chất kiến thức và mục tiêu học sinh cần đạt

### Bản chất cốt lõi và trực giác
Đồ họa máy tính chia làm hai thế giới hoàn toàn khác nhau về cách biểu diễn dữ liệu. Đồ họa điểm ảnh (Bitmap / Raster) lưu một lưới các ô màu cố định giống như tranh khảm gạch; khi phóng to, từng viên gạch to ra và lộ răng cưa. Đồ họa vectơ (Vector) không lưu điểm ảnh mà lưu công thức toán học mô tả hình học (tọa độ điểm neo, đường cong Bézier, màu tô, độ dày nét vẽ); khi phóng to gấp trăm lần, máy tính chỉ tính lại công thức ở độ phân giải mới nên đường nét luôn sắc mịn.

### Giải thích trực quan (ELI5)
Ảnh bitmap giống như bức tranh bạn vẽ sẵn trên giấy kẻ ô vuông: muốn phóng to lên tấm biển quảng cáo ngoài trời, bạn chỉ còn cách phóng từng ô vuông to tướng nên hình bị mờ nhòe. Ảnh vectơ giống như một bản công thức chỉ dẫn vẽ: "Vẽ một hình tròn tâm ở giữa trang, bán kính bằng 1/4 chiều rộng trang, tô màu đỏ". Dù bạn vẽ lên con tem thư hay lên bức tường tòa nhà, chỉ cần làm theo đúng công thức đó thì hình tròn vẫn tròn trĩnh và sắc nét.

### Điểm chạm thực tế
Logo trường học, biểu tượng ứng dụng điện thoại (SVG), phông chữ trên màn hình và bản vẽ kỹ thuật đều phải thiết kế bằng đồ họa vectơ để in sắc nét từ kích thước danh thiếp đến phông sân khấu. Ngược lại, ảnh chụp chân dung, phong cảnh thiên nhiên có hàng triệu sắc thái chuyển màu mượt mà thì phải dùng đồ họa điểm ảnh (JPEG, PNG, WebP). Khi làm trang web ở lớp 12, việc chọn sai định dạng ảnh (dùng PNG 5 MB thay vì SVG 8 KB cho biểu tượng) làm trang web tải chậm và mờ trên màn hình mật độ điểm ảnh cao (Retina).

### Phân hóa định hướng CS và ICT
- **Định hướng ICT.** Nắm chắc quy trình thiết kế sản phẩm truyền thông (logo, áp phích, tờ rơi) bằng phần mềm nguồn mở Inkscape hoặc GIMP, sử dụng thành thạo phép toán tập hợp trên đối tượng (Union, Difference, Intersection), đường cong Bézier, lớp (Layer) và xuất đúng định dạng PNG/PDF/SVG cho in ấn và web.
- **Định hướng CS.** Hiểu bản chất dữ liệu đằng sau tệp SVG (thực chất là văn bản XML mô tả thẻ `<path>`, `<circle>`, thuộc tính tọa độ và màu sắc) và toán học cơ bản của đường cong Bézier bậc ba, làm nền trực tiếp cho đồ họa web, CSS và xử lý ảnh trong Học máy lớp 12.

### Khác biệt giữa 3 bộ SGK GDPT 2018
- **Kết nối tri thức với cuộc sống (KNTT).** Chọn chuyên sâu đồ họa vectơ với phần mềm nguồn mở Inkscape: đối tượng cơ bản, tô màu Fill/Stroke, phép ghép Path (Union, Difference, Intersection, Exclusion, Division), tinh chỉnh đường cong Bézier bằng công cụ Node, đặt chữ theo đường cong (Put on Path) và xuất tệp PNG.
- **Chân trời sáng tạo (CTST).** Cũng sử dụng Inkscape làm công cụ chính, bổ sung thêm nguyên tắc bố cục thị giác, phối màu hài hòa (RGB/HSL/CMYK) và thiết kế ấn phẩm tuyên truyền trọn vẹn.
- **Cánh diều (CD).** Có lộ trình chọn phần mềm thực hành linh hoạt (GIMP cho xử lý ảnh bitmap với vùng chọn, lớp ảnh, tẩy xóa chi tiết, chỉnh màu; hoặc Inkscape cho vẽ vectơ), chú trọng phân biệt rõ tác vụ nào cần chỉnh sửa ảnh bitmap và tác vụ nào cần vẽ vectơ.

### Mục tiêu học sinh cần đạt
- Phân biệt chính xác đồ họa vectơ và đồ họa điểm ảnh về bản chất dữ liệu, khả năng co giãn, dung lượng tệp, định dạng phổ biến (SVG, AI, EPS vs PNG, JPG, BMP, WebP) và phần mềm tiêu biểu.
- Sử dụng đúng các phép toán tập hợp trên đường dẫn (Path Boolean operations) trong Inkscape để tạo hình phức tạp từ hình cơ bản.
- Phân biệt và thao tác đúng màu nền (Fill), màu viền (Stroke), độ mờ đục (Opacity), độ trong suốt kênh Alpha và thứ tự xếp chồng đối tượng (Z-order / Layer).
- Phân biệt được chỉnh sửa điểm neo trơn (Smooth node), điểm góc (Corner node) trên đường cong Bézier và quy trình đặt văn bản uốn lượn theo đường dẫn.

## 2. Cây phân dạng bài tập đầy đủ

### Dạng 1: Phân biệt Đồ họa Vectơ và Đồ họa Bitmap
- **Dạng 1.1: Nhận diện đặc tính, định dạng và phần mềm (NB).** Dấu hiệu nhận biết là đề liệt kê đuôi tệp (`.svg`, `.png`, `.jpg`, `.bmp`, `.eps`) hoặc tên phần mềm (Inkscape, Illustrator, GIMP, Photoshop) và hỏi thuộc loại đồ họa nào.
- **Dạng 1.2: Chọn loại đồ họa và thông số xuất tệp theo ngữ cảnh sử dụng (TH/VD).** Dấu hiệu nhận biết là yêu cầu chọn định dạng xuất cho phông sân khấu khổ lớn (SVG/PDF vectơ), logo nền trong suốt đăng web (SVG hoặc PNG hỗ trợ kênh Alpha), hay ảnh chụp nhiều màu tối ưu dung lượng (JPEG/WebP).

### Dạng 2: Không gian màu và thuộc tính hiển thị
- **Dạng 2.1: Phân biệt hệ màu RGB, CMYK và HSL/Alpha (NB/TH).** Dấu hiệu nhận biết là câu hỏi chọn hệ màu cộng RGB cho màn hình phát sáng hay hệ màu trừ CMYK cho in ấn, hoặc tác dụng của kênh Alpha (độ trong suốt).
- **Dạng 2.2: Phân biệt Opacity của cả đối tượng với Alpha của Fill/Stroke (TH/VD).** Dấu hiệu nhận biết là bài tập yêu cầu tạo một khung hình chữ nhật có nền mờ trong suốt nhưng đường viền vẫn đậm nét 100%.

### Dạng 3: Phép toán trên đối tượng vectơ (Path Boolean Operations) và Z-order
- **Dạng 3.1: Dự đoán hình kết quả của các phép ghép hình (TH/VD).** Dấu hiệu nhận biết là đề cho hai hình giao nhau (ví dụ hình tròn A nằm trên hình vuông B) và hỏi kết quả khi áp dụng Union (hợp), Difference (hiệu), Intersection (giao), Exclusion (loại trừ), Division (chia cắt).
- **Dạng 3.2: Phân tích thứ tự lớp (Z-order) ảnh hưởng đến kết quả phép hiệu (VD).** Dấu hiệu nhận biết là hình tạo ra bị mất phần sai mong muốn khi dùng lệnh Difference hoặc Clip/Mask vì đối tượng cắt nằm bên dưới đối tượng bị cắt.

### Dạng 4: Đường cong Bézier, văn bản theo đường dẫn và xử lý ảnh Bitmap (GIMP)
- **Dạng 4.1: Nhận diện loại điểm neo và tay đòn Bézier (TH).** Dấu hiệu nhận biết là mô tả điểm neo có hai tay đòn thẳng hàng (Smooth/Symmetric) tạo góc mượt so với hai tay đòn bẻ góc độc lập (Cusp/Corner) tạo đỉnh nhọn.
- **Dạng 4.2: Quy trình đặt chữ theo đường cong và chuyển đối tượng sang đường dẫn (TH/VD).** Dấu hiệu nhận biết là tình huống chữ bị ngược khi gắn vào vòng tròn, hoặc mất font chữ khi mở tệp SVG ở máy khác (cần `Object to Path`).
- **Dạng 4.3: Quản lý Layer, vùng chọn và bộ lọc trong chỉnh sửa ảnh Bitmap (TH/VD, theo nhánh GIMP của CD).** Dấu hiệu nhận biết là bài tập tách nền, lồng ghép ảnh bằng Layer Mask thay vì xóa cứng bằng công cụ tẩy (Eraser).

## 3. Chiến lược đa hướng tiếp cận cho bài khó

Xét bài toán thực hành và phân tích tư duy khó: **Thiết kế một biểu tượng hình trăng lưỡi liềm ôm lấy một ngôi sao năm cánh, đặt dòng chữ tên câu lạc bộ uốn cong phía dưới đáy hình tròn, sau đó xuất sang máy tính khác để in phông khổ $4\text{ m} \times 2\text{ m}$ mà không vỡ hình và không lỗi phông chữ.**

### Cách 1: Phương pháp dựng hình bằng phép toán hình học (Boolean Path)
- **Các bước thực hiện.**
  1. Vẽ hai hình tròn bằng nhau đặt lệch tâm sao cho hình tròn B nằm trên hình tròn A. Chọn cả hai rồi thực hiện `Path -> Difference` (Hiệu) để cắt khoét tạo hình trăng lưỡi liềm chính xác tuyệt đối.
  2. Dùng công cụ Star tạo ngôi sao đặt vào phần khuyết.
  3. Vẽ một hình tròn phụ làm đường dẫn, nhập văn bản, chọn cả hai rồi dùng `Text -> Put on Path`. Nếu chữ bị lộn ngược ở nửa dưới hình tròn, đảo chiều đường dẫn (`Path -> Reverse`) hoặc lật ngang/dọc hình tròn phụ trước khi gắn, rồi ẩn viền và nền của hình tròn phụ (không xóa hình tròn phụ khi chưa chuyển chữ sang Path).
  4. Lưu một bản gốc `.svg` để chỉnh sửa sau này. Trên bản xuất in, chuyển chữ thành đường dẫn (`Path -> Object to Path`) rồi xuất PDF hoặc SVG.
- **Khi nào dùng.** Khi cần hình học cân đối tuyệt đối (logo, huy hiệu, biểu tượng hình học).
- **Ưu điểm.** Cạnh cong đều tăm tắp, không phụ thuộc độ khéo tay khi di chuột, sửa lại cực nhanh.
- **Giới hạn dễ sai.** Nhầm thứ tự trên/dưới (Z-order) khiến lệnh `Difference` cắt mất hình sai; hoặc xóa hình tròn dẫn hướng trước khi dùng `Object to Path` làm chữ bật trở lại thành đường thẳng.

### Cách 2: Phương pháp vẽ tự do bằng đường cong Bézier (Pen Tool + Node Tool)
- **Các bước thực hiện.**
  1. Chấm 2 điểm neo ở hai đầu nhọn của trăng lưỡi liềm, chuyển cả 2 điểm thành Corner node (đỉnh nhọn).
  2. Kéo hai đoạn nối cong về cùng một phía với hai bán kính khác nhau bằng công cụ Node để tạo lưng ngoài và bụng trong của lưỡi liềm.
  3. Cân chỉnh tay đòn đối xứng nếu muốn hình cân đối.
- **Khi nào dùng.** Khi vẽ hình hữu cơ tự nhiên (lá cây, linh vật, đường nét nghệ thuật cách điệu) không ghép được từ hình tròn, hình vuông đơn giản.
- **Ưu điểm.** Linh hoạt tối đa, tạo ra ít điểm neo giúp tệp SVG nhẹ và dễ làm hoạt họa sau này.
- **Giới hạn dễ sai.** Học sinh mới học thường chấm quá nhiều điểm neo dày đặc làm đường cong bị gãy khúc, méo mó và rất khó nắn mượt.

### Cách 3: So sánh nhanh với quy trình chỉnh sửa ảnh Bitmap (GIMP) và lý do không chọn cho bài toán này
- **Phân tích.** Nếu vẽ trên ảnh Bitmap 1000x500 pixel bằng công cụ chọn vùng tròn rồi tô màu, khi phóng lên phông $4\text{ m} \times 2\text{ m}$ ở mật độ in 150 DPI sẽ cần tới $23622 \times 11811$ pixel, tạo tệp nặng hàng trăm MB hoặc bị vỡ hạt nghiêm trọng.
- **Khi nào dùng Bitmap.** Chỉ dùng khi cần ghép ảnh chụp thực tế của thành viên câu lạc bộ làm nền phía sau logo vectơ.

## 4. Các bẫy đề thi kinh điển

1. **Bẫy thứ tự Z-order trong lệnh `Difference` (Hiệu) và `Division` (Chia cắt).** Trong Inkscape, lệnh `Difference` luôn lấy **đối tượng ở dưới trừ đi đối tượng ở trên**. Học sinh hay tưởng chọn đối tượng nào trước thì đối tượng đó bị trừ, dẫn đến chọn sai kết quả hình học.
2. **Bẫy xóa đường dẫn sau khi dùng `Put on Path`.** Nếu xóa vòng tròn dẫn hướng trong khi văn bản vẫn là đối tượng Text, dòng chữ sẽ ngay lập tức mất độ cong và nhảy về hàng ngang. Muốn ẩn đường dẫn mà vẫn sửa được chữ, phải đặt `Stroke = None` và `Fill = None`; chỉ khi đã chạy `Object to Path` mới được xóa đường dẫn.
3. **Nhầm `Export PNG` toàn trang (`Page`) với vùng chọn (`Selection`) hoặc toàn bộ bản vẽ (`Drawing`).** Học sinh quên chọn chế độ `Selection` khi xuất logo nên ảnh PNG thu được dính khoảng trắng thừa khổng lồ của cả khổ giấy A4.
4. **Nhầm JPEG hỗ trợ nền trong suốt.** Nhiều học sinh xuất logo có nền trong suốt sang định dạng `.jpg` rồi ngạc nhiên khi nền tự động bị lấp thành màu trắng đục. Cần nhớ JPEG không có kênh Alpha; muốn giữ nền trong suốt phải dùng PNG, WebP hoặc SVG.
5. **Nhầm `Group` (Nhóm đối tượng) với `Union` (Hợp đường dẫn).** `Group` chỉ gộp tạm nhiều hình lại để dễ di chuyển, mỗi hình vẫn giữ màu sắc riêng và tách ra được (`Ungroup`). `Union` hàn chết các hình thành một đường dẫn duy nhất, xóa đường giao bên trong và dùng chung một kiểu tô màu.
6. **Bẫy độ phân giải màn hình (72/96 DPI) với độ phân giải in ấn (300 DPI).** Xuất ảnh PNG ở 96 DPI nhìn rất sắc nét trên laptop nhưng khi in lên giấy A4 lại bị nhòe.

## 5. Mẫu trình bày nội dung tối ưu cho chủ đề này

1. **Học bằng so sánh trực quan Trước và Sau (Before / After).** Mọi khái niệm đồ họa như Vector vs Bitmap, Fill vs Stroke, Smooth node vs Corner node, Group vs Union đều phải đi kèm hình ảnh cặp đôi đặt cạnh nhau, không mô tả thuần bằng chữ.
2. **Sơ đồ 5 phép toán Path đặt trong một lưới 2x3.** Dùng cùng một cặp hai hình mẫu (Hình vuông xanh nằm dưới, Hình tròn cam nằm trên) cho cả 5 phép `Union`, `Difference`, `Intersection`, `Exclusion`, `Division` để học sinh nhìn một lần là phân biệt trọn đời.
3. **Bảng phím tắt thực hành tối giản.** Liệt kê tối đa 6 đến 8 phím tắt quan trọng nhất của Inkscape (giữ `Ctrl` vẽ hình tròn/vuông đều, giữ `Shift` vẽ từ tâm, `Page Up`/`Page Down` đổi thứ tự Z-order, `Ctrl+G` nhóm, `Ctrl++` hợp, `Ctrl+-` hiệu) gắn ngay bên cạnh bước thực hành.
4. **Quy trình kiểm tra trước khi xuất tệp (Export Checklist).** Dùng Markdown Task List (`- [ ]`) liệt kê 4 bước kiểm tra: đã khóa/ẩn đường dẫn phụ, đã chuyển chữ sang Path cho bản in, đã chọn đúng vùng xuất (`Selection`/`Page`), đã chọn đúng định dạng (SVG/PDF/PNG).

## 6. Các khối Markdown Render cần hỗ trợ

### Các khối đã có sẵn trong Ahademy
- **GFM Table và Task List (`ComarkMarkdownRenderer`).** Đáp ứng tốt bảng so sánh Vector vs Bitmap, bảng phím tắt, bảng định dạng tệp (SVG, PNG, JPG, PDF, WebP) và checklist kiểm tra trước khi xuất ấn phẩm.
- **`LogicTileSorterManipulative` (`interactive-lab.ts`).** Dùng ngay để học sinh kéo thả phân loại định dạng tệp, phần mềm và tình huống sử dụng vào hai nhóm Đồ họa Vectơ và Đồ họa Bitmap.
- **Alert Callouts (`> [!TIP]`, `> [!WARNING]`).** Nhắc lỗi Z-order và lỗi nền trắng JPEG.

### Các khối cần xây mới hoặc nâng cấp
- **`vector-raster-compare` [Ưu tiên P1, Xây mới].** Khung chia đôi tương tác cho phép kéo thanh trượt phóng đại đồng thời (từ 100% đến 800%) một hình SVG vectơ và phiên bản Bitmap lưới pixel của nó, hiển thị trực tiếp sự xuất hiện của răng cưa và dung lượng tệp tương ứng.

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

- **`path-boolean-sandbox` [Ưu tiên P1, Xây mới].** Khối tương tác nhỏ cho phép chọn hai hình cơ bản, bấm nút đổi thứ tự Z-order (Đưa lên trên / Đưa xuống dưới) và bấm thử từng phép toán `Union`, `Difference`, `Intersection`, `Exclusion`, `Division` để xem hình kết quả SVG cập nhật tức thì.

```path-boolean-sandbox
{
  "bottomShape": { "type": "rect", "color": "#2563eb", "label": "Hình vuông (dưới)" },
  "topShape": { "type": "circle", "color": "#f97316", "label": "Hình tròn (trên)" },
  "allowSwapZOrder": true,
  "operations": ["union", "difference", "intersection", "exclusion", "division"]
}
```

- **`color-space-lab` [Ưu tiên P2, Xây mới].** Thanh trượt tương tác chỉnh R, G, B (0 đến 255), kênh Alpha (0% đến 100%) và xem mã màu Hex (`#RRGGBB`) kèm phân biệt `Opacity` toàn đối tượng với `Alpha` của riêng màu nền `Fill`. Lưu ý Ahademy đã có component `packages/ui/src/components/color-picker.tsx`, có thể tận dụng nền tảng này để gói thành khối Markdown học tập.

```color-space-lab
{
  "initialHex": "#2563EB",
  "showRgb": true,
  "showHsl": true,
  "showAlphaVsOpacityDemo": true
}
```

## 7. Cấu trúc bài tập tương tự và liên kết đề thi THPT Tin học, HSG và ĐGNL

### Cấu trúc ngân hàng bài tập tương tự
- **Mức NB (35%).** Phân biệt đồ họa vectơ và bitmap, nhận diện định dạng tệp `.svg`, `.png`, `.jpg`, phân biệt chức năng Fill và Stroke.
- **Mức TH (40%).** Dự đoán kết quả các phép toán Path Boolean với thứ tự Z-order cho trước, nhận diện chế độ xuất ảnh, phân biệt Group với Union.
- **Mức VD (25%).** Đề bài phân rã một logo có sẵn thành chuỗi bước dựng hình bằng hình cơ bản và phép toán Path, hoặc chẩn đoán lỗi sai trong một quy trình thiết kế (chữ bị ngược, nền bị trắng, phóng to bị mờ).

### Liên kết đề thi
- **Kỳ thi Tốt nghiệp THPT môn Tin học.** Chủ đề đồ họa số là chủ đề ứng dụng ở lớp 10 nên tỷ trọng câu hỏi trực tiếp trong đề thi tốt nghiệp THPT rất thấp (0 đến 1 câu nền tảng về số hóa ảnh/định dạng tệp ở Phần I). Giá trị lớn nhất của chương là chuẩn bị trực giác về SVG, mã màu Hex/RGB và định dạng tài nguyên đa phương tiện cho chủ đề Tạo trang web HTML/CSS lớp 12 (chiếm tỷ trọng lớn ở Phần I và Phần II).
- **Đánh giá thực hành trên lớp và dự án STEM.** Chiếm trọng số cao trong điểm kiểm tra giữa kỳ và cuối kỳ lớp 10; học sinh cần tiêu chí chấm điểm (rubric) rõ ràng cho sản phẩm áp phích hoặc bộ nhận diện câu lạc bộ.

## 8. Những điểm có thể đang bỏ sót

1. **Đứt gãy giữa bài học Inkscape lớp 10 và tệp SVG trong HTML/CSS lớp 12.** Học sinh vẽ xong hình trên Inkscape chỉ biết bấm xuất PNG mà không hề biết tệp `.svg` có thể mở bằng trình soạn thảo mã nguồn để xem cấu trúc thẻ hình học và nhúng trực tiếp vào trang web lớp 12. Một đoạn "Nhìn dưới nắp ca-pô tệp SVG" dài 5 dòng mã sẽ nối liền hai khối kiến thức này.
2. **Rào cản cài đặt phần mềm trên máy tính yếu hoặc điện thoại.** Nhiều học sinh ôn bài ở nhà bằng điện thoại, máy tính bảng hoặc Chromebook không cài được Inkscape/GIMP. Các khối tương tác nhỏ trên trình duyệt (`path-boolean-sandbox`, `vector-raster-compare`) giúp học sinh nắm trọn tư duy cốt lõi ngay cả khi chưa mở phần mềm trên máy tính để bàn.
3. **Tác hại của ảnh mẫu SVG bị vỡ màu trong chế độ nền tối (Dark Mode).** Khi minh họa nét vẽ đen (`stroke="#000000"`) trên nền trong suốt, chuyển sang Dark Mode sẽ làm hình tàng hình. Toàn bộ khối minh họa đồ họa trong Ahademy cần dùng token màu ngữ nghĩa hoặc đặt trên nền lưới ca-rô trung tính (checkerboard canvas) mô phỏng đúng vùng làm việc trong suốt.
4. **Trợ năng cho người mù màu (Color Vision Deficiency).** Các ví dụ về phối màu RGB/HSL và phân biệt 2 hình trong phép toán Path không được chỉ dựa vào màu sắc (ví dụ đỏ và xanh lá) mà phải kết hợp hoa văn nét đứt, nhãn chữ `A` và `B` rõ ràng.
5. **Thiếu hướng dẫn tìm và dùng tài nguyên vectơ, phông chữ hợp pháp.** Thiết kế đồ họa gắn chặt với bản quyền phông chữ tiếng Việt (như Google Fonts hỗ trợ đầy đủ dấu tiếng Việt) và biểu tượng miễn phí bản quyền. Nên liên kết chéo trực tiếp sang bài Bản quyền số ở Chương 2.
