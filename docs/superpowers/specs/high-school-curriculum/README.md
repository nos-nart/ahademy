# Mục lục đặc tả chương trình THPT (Lớp 10, 11, 12) cho Ahademy

Thư mục này chứa **95 tệp đặc tả chi tiết** (43,084 dòng) bao phủ toàn bộ 5 môn STEM cốt lõi (Toán, Vật lí, Hóa học, Sinh học, Tin học) theo từng chương của chương trình GDPT 2018, 6 môn THPT mở rộng, 2 báo cáo kiểm toán mã nguồn, cùng bản tổng hợp kiến trúc khối Markdown tại [MASTER-MARKDOWN-BLOCKS-AND-GAPS.md](./MASTER-MARKDOWN-BLOCKS-AND-GAPS.md).

Mỗi tệp đặc tả chủ đề (93 bài) đều có cấu trúc 4 phần thân thiện với học sinh và tách riêng phần kỹ thuật: YAML frontmatter (đối chiếu 3 bộ sách KNTT/CTST/CD, trọng số thi, tiên quyết), mở đầu khích lệ gắn với trực giác đời thường và bảng đối chiếu SGK thu gọn trong `::spoiler`, từng dạng bài đặt trong các tab tương tác `:::::problem-type-tabs` (giải thích gốc vấn đề thay vì mẹo học vẹt, kèm 3 ví dụ minh họa từ dễ đến khó), hướng dẫn gỡ lỗi mang tính nâng đỡ (`::trap-alert`), và phần ghi chú biên tập/kỹ thuật tách riêng ở cuối bài (khối STEM Markdown, ma trận đề thi THPT 2025/ĐGNL và các điểm mù hệ thống).

## Báo cáo kiểm toán bộ render và hệ sinh thái (2 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [_audit/01-markdown-renderer-and-latex-audit.md](./_audit/01-markdown-renderer-and-latex-audit.md) | Kiểm toán bộ render Markdown, LaTeX, khối STEM và trình soạn thảo cho hệ thống bài học THPT | 443 |
| [_audit/02-missing-pedagogy-cms-and-ecosystem-gaps.md](./_audit/02-missing-pedagogy-cms-and-ecosystem-gaps.md) | Kiểm toán lỗ hổng sư phạm, Admin CMS, chân bài học và hệ sinh thái THPT | 229 |

## Toán học lớp 10 (GDPT 2018) (8 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [math/grade-10/01-menh-de-va-tap-hop.md](./math/grade-10/01-menh-de-va-tap-hop.md) | Mệnh đề và tập hợp | 436 |
| [math/grade-10/02-bat-phuong-trinh-he-bat-phuong-trinh-bac-nhat-hai-an.md](./math/grade-10/02-bat-phuong-trinh-he-bat-phuong-trinh-bac-nhat-hai-an.md) | Bất phương trình và hệ bất phương trình bậc nhất hai ẩn | 459 |
| [math/grade-10/03-ham-so-bac-hai-va-do-thi.md](./math/grade-10/03-ham-so-bac-hai-va-do-thi.md) | Hàm số, hàm số bậc hai, dấu tam thức bậc hai và phương trình quy về bậc hai | 445 |
| [math/grade-10/04-he-thuc-luong-trong-tam-giac-va-vecto.md](./math/grade-10/04-he-thuc-luong-trong-tam-giac-va-vecto.md) | Hệ thức lượng trong tam giác và vectơ | 416 |
| [math/grade-10/05-thong-ke-mau-so-lieu-khong-ghep-nhom.md](./math/grade-10/05-thong-ke-mau-so-lieu-khong-ghep-nhom.md) | Thống kê: Số gần đúng, sai số và các số đặc trưng của mẫu số liệu không ghép nhóm | 358 |
| [math/grade-10/06-dai-so-to-hop-va-xac-suat-co-dien.md](./math/grade-10/06-dai-so-to-hop-va-xac-suat-co-dien.md) | Đại số tổ hợp và xác suất cổ điển | 428 |
| [math/grade-10/07-phuong-phap-toa-do-trong-mat-phang-oxy.md](./math/grade-10/07-phuong-phap-toa-do-trong-mat-phang-oxy.md) | Phương pháp tọa độ trong mặt phẳng Oxy | 350 |
| [math/grade-10/08-chuyen-de-hoc-tap-toan-10.md](./math/grade-10/08-chuyen-de-hoc-tap-toan-10.md) | Chuyên đề học tập Toán 10 (Hệ 3 ẩn, Quy nạp và Nhị thức Newton, Ba đường conic nâng cao) | 426 |

## Toán học lớp 11 (GDPT 2018) (10 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [math/grade-11/01-ham-so-luong-giac-va-phuong-trinh-luong-giac.md](./math/grade-11/01-ham-so-luong-giac-va-phuong-trinh-luong-giac.md) | Hàm số lượng giác và phương trình lượng giác | 548 |
| [math/grade-11/02-day-so-cap-so-cong-va-cap-so-nhan.md](./math/grade-11/02-day-so-cap-so-cong-va-cap-so-nhan.md) | Dãy số, cấp số cộng và cấp số nhân | 450 |
| [math/grade-11/03-thong-ke-mau-so-lieu-ghep-nhom.md](./math/grade-11/03-thong-ke-mau-so-lieu-ghep-nhom.md) | Các số đặc trưng đo xu thế trung tâm của mẫu số liệu ghép nhóm | 440 |
| [math/grade-11/04-gioi-han-va-ham-so-lien-tuc.md](./math/grade-11/04-gioi-han-va-ham-so-lien-tuc.md) | Giới hạn và hàm số liên tục | 447 |
| [math/grade-11/05-quan-he-song-song-trong-khong-gian.md](./math/grade-11/05-quan-he-song-song-trong-khong-gian.md) | Quan hệ song song trong không gian | 510 |
| [math/grade-11/06-ham-so-mu-va-ham-so-logarit.md](./math/grade-11/06-ham-so-mu-va-ham-so-logarit.md) | Hàm số mũ và hàm số lôgarit | 523 |
| [math/grade-11/07-dao-ham.md](./math/grade-11/07-dao-ham.md) | Đạo hàm | 442 |
| [math/grade-11/08-quan-he-vuong-goc-trong-khong-gian.md](./math/grade-11/08-quan-he-vuong-goc-trong-khong-gian.md) | Quan hệ vuông góc trong không gian | 506 |
| [math/grade-11/09-quy-tac-tinh-xac-suat.md](./math/grade-11/09-quy-tac-tinh-xac-suat.md) | Các quy tắc tính xác suất | 482 |
| [math/grade-11/10-chuyen-de-hoc-tap-toan-11.md](./math/grade-11/10-chuyen-de-hoc-tap-toan-11.md) | Chuyên đề học tập Toán 11 | 458 |

## Toán học lớp 12 (GDPT 2018) (7 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [math/grade-12/01-ung-dung-dao-ham-khao-sat-va-ve-do-thi-ham-so.md](./math/grade-12/01-ung-dung-dao-ham-khao-sat-va-ve-do-thi-ham-so.md) | Ứng dụng đạo hàm để khảo sát và vẽ đồ thị hàm số | 565 |
| [math/grade-12/02-vecto-va-he-toa-do-trong-khong-gian-oxyz.md](./math/grade-12/02-vecto-va-he-toa-do-trong-khong-gian-oxyz.md) | Vectơ và hệ trục tọa độ trong không gian Oxyz | 389 |
| [math/grade-12/03-do-muc-do-phan-tan-mau-so-lieu-ghep-nhom.md](./math/grade-12/03-do-muc-do-phan-tan-mau-so-lieu-ghep-nhom.md) | Các số đặc trưng đo mức độ phân tán của mẫu số liệu ghép nhóm | 365 |
| [math/grade-12/04-nguyen-ham-tich-phan-va-ung-dung.md](./math/grade-12/04-nguyen-ham-tich-phan-va-ung-dung.md) | Nguyên hàm, tích phân và ứng dụng | 490 |
| [math/grade-12/05-phuong-phap-toa-do-trong-khong-gian-oxyz.md](./math/grade-12/05-phuong-phap-toa-do-trong-khong-gian-oxyz.md) | Phương pháp tọa độ trong không gian Oxyz | 469 |
| [math/grade-12/06-xac-suat-co-dieu-kien-va-bayes.md](./math/grade-12/06-xac-suat-co-dieu-kien-va-bayes.md) | Xác suất có điều kiện và công thức Bayes | 411 |
| [math/grade-12/07-chuyen-de-hoc-tap-toan-12.md](./math/grade-12/07-chuyen-de-hoc-tap-toan-12.md) | Chuyên đề học tập Toán 12 (Biến ngẫu nhiên rời rạc, Tài chính và Quy hoạch tuyến tính) | 376 |

## Vật lí lớp 10 (GDPT 2018) (6 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [physics/grade-10/01-mo-dau-va-sai-so-phep-do.md](./physics/grade-10/01-mo-dau-va-sai-so-phep-do.md) | Mở đầu, an toàn phòng thí nghiệm và sai số phép đo | 398 |
| [physics/grade-10/02-dong-hoc.md](./physics/grade-10/02-dong-hoc.md) | Động học | 504 |
| [physics/grade-10/03-dong-luc-hoc.md](./physics/grade-10/03-dong-luc-hoc.md) | Động lực học | 450 |
| [physics/grade-10/04-cong-nang-luong-cong-suat.md](./physics/grade-10/04-cong-nang-luong-cong-suat.md) | Công, năng lượng và công suất | 398 |
| [physics/grade-10/05-dong-luong.md](./physics/grade-10/05-dong-luong.md) | Động lượng | 368 |
| [physics/grade-10/06-chuyen-dong-tron-va-bien-dang-vat-ran.md](./physics/grade-10/06-chuyen-dong-tron-va-bien-dang-vat-ran.md) | Chuyển động tròn đều và biến dạng của vật rắn | 402 |

## Vật lí lớp 11 (GDPT 2018) (4 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [physics/grade-11/01-dao-dong.md](./physics/grade-11/01-dao-dong.md) | Dao động | 491 |
| [physics/grade-11/02-song.md](./physics/grade-11/02-song.md) | Sóng | 413 |
| [physics/grade-11/03-dien-truong.md](./physics/grade-11/03-dien-truong.md) | Điện trường | 435 |
| [physics/grade-11/04-dong-dien-va-mach-dien.md](./physics/grade-11/04-dong-dien-va-mach-dien.md) | Dòng điện và mạch điện | 417 |

## Vật lí lớp 12 (GDPT 2018) (4 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [physics/grade-12/01-vat-li-nhiet.md](./physics/grade-12/01-vat-li-nhiet.md) | Vật lí nhiệt | 440 |
| [physics/grade-12/02-khi-li-tuong.md](./physics/grade-12/02-khi-li-tuong.md) | Khí lí tưởng | 432 |
| [physics/grade-12/03-tu-truong-va-cam-ung-dien-tu.md](./physics/grade-12/03-tu-truong-va-cam-ung-dien-tu.md) | Từ trường và cảm ứng điện từ | 424 |
| [physics/grade-12/04-vat-li-hat-nhan.md](./physics/grade-12/04-vat-li-hat-nhan.md) | Vật lí hạt nhân | 441 |

## Hóa học lớp 10 (GDPT 2018) (7 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [chemistry/grade-10/01-cau-tao-nguyen-tu.md](./chemistry/grade-10/01-cau-tao-nguyen-tu.md) | Cấu tạo nguyên tử | 445 |
| [chemistry/grade-10/02-bang-tuan-hoan-cac-nguyen-to-hoa-hoc.md](./chemistry/grade-10/02-bang-tuan-hoan-cac-nguyen-to-hoa-hoc.md) | Bảng tuần hoàn các nguyên tố hóa học | 442 |
| [chemistry/grade-10/03-lien-ket-hoa-hoc.md](./chemistry/grade-10/03-lien-ket-hoa-hoc.md) | Liên kết hóa học | 429 |
| [chemistry/grade-10/04-phan-ung-oxi-hoa-khu.md](./chemistry/grade-10/04-phan-ung-oxi-hoa-khu.md) | Phản ứng oxi hóa - khử | 436 |
| [chemistry/grade-10/05-nang-luong-hoa-hoc-enthalpy.md](./chemistry/grade-10/05-nang-luong-hoa-hoc-enthalpy.md) | Năng lượng hóa học (Enthalpy) | 443 |
| [chemistry/grade-10/06-toc-do-phan-ung-hoa-hoc.md](./chemistry/grade-10/06-toc-do-phan-ung-hoa-hoc.md) | Tốc độ phản ứng hóa học | 445 |
| [chemistry/grade-10/07-nguyen-to-nhom-viia-halogen.md](./chemistry/grade-10/07-nguyen-to-nhom-viia-halogen.md) | Nguyên tố nhóm VIIA (Halogen) | 439 |

## Hóa học lớp 11 (GDPT 2018) (6 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [chemistry/grade-11/01-can-bang-hoa-hoc.md](./chemistry/grade-11/01-can-bang-hoa-hoc.md) | Cân bằng hóa học | 448 |
| [chemistry/grade-11/02-nitrogen-va-sulfur.md](./chemistry/grade-11/02-nitrogen-va-sulfur.md) | Nitrogen và Sulfur | 455 |
| [chemistry/grade-11/03-dai-cuong-hoa-hoc-huu-co.md](./chemistry/grade-11/03-dai-cuong-hoa-hoc-huu-co.md) | Đại cương về hóa học hữu cơ | 440 |
| [chemistry/grade-11/04-hydrocarbon.md](./chemistry/grade-11/04-hydrocarbon.md) | Hydrocarbon (Alkane, Alkene, Alkyne, Arene) | 420 |
| [chemistry/grade-11/05-dan-xuat-halogen-alcohol-phenol.md](./chemistry/grade-11/05-dan-xuat-halogen-alcohol-phenol.md) | Dẫn xuất halogen, Alcohol và Phenol | 428 |
| [chemistry/grade-11/06-hop-chat-carbonyl-va-carboxylic-acid.md](./chemistry/grade-11/06-hop-chat-carbonyl-va-carboxylic-acid.md) | Hợp chất carbonyl và Carboxylic acid | 408 |

## Hóa học lớp 12 (GDPT 2018) (7 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [chemistry/grade-12/01-ester-va-lipid.md](./chemistry/grade-12/01-ester-va-lipid.md) | Ester và lipid | 513 |
| [chemistry/grade-12/02-carbohydrate.md](./chemistry/grade-12/02-carbohydrate.md) | Carbohydrate | 431 |
| [chemistry/grade-12/03-amine-amino-acid-peptide-va-protein.md](./chemistry/grade-12/03-amine-amino-acid-peptide-va-protein.md) | Hợp chất chứa nitrogen: Amine, amino acid, peptide và protein | 423 |
| [chemistry/grade-12/04-polymer.md](./chemistry/grade-12/04-polymer.md) | Polymer và vật liệu polymer | 429 |
| [chemistry/grade-12/05-pin-dien-va-dien-phan.md](./chemistry/grade-12/05-pin-dien-va-dien-phan.md) | Pin điện và điện phân | 468 |
| [chemistry/grade-12/06-dai-cuong-kim-loai-va-kim-loai-nhom-ia-iia.md](./chemistry/grade-12/06-dai-cuong-kim-loai-va-kim-loai-nhom-ia-iia.md) | Đại cương về kim loại và nguyên tố nhóm IA, nhóm IIA | 513 |
| [chemistry/grade-12/07-kim-loai-chuyen-tiep-thu-nhat-va-phuc-chat.md](./chemistry/grade-12/07-kim-loai-chuyen-tiep-thu-nhat-va-phuc-chat.md) | Sơ lược về dãy kim loại chuyển tiếp thứ nhất và phức chất | 443 |

## Sinh học lớp 10 (GDPT 2018) (5 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [biology/grade-10/01-thanh-phan-hoa-hoc-va-cau-truc-te-bao.md](./biology/grade-10/01-thanh-phan-hoa-hoc-va-cau-truc-te-bao.md) | Thành phần hóa học và cấu trúc tế bào | 491 |
| [biology/grade-10/02-trao-doi-chat-va-chuyen-hoa-nang-luong-te-bao.md](./biology/grade-10/02-trao-doi-chat-va-chuyen-hoa-nang-luong-te-bao.md) | Trao đổi chất và chuyển hóa năng lượng ở tế bào | 488 |
| [biology/grade-10/03-chu-ki-te-bao-nguyen-phan-va-giam-phan.md](./biology/grade-10/03-chu-ki-te-bao-nguyen-phan-va-giam-phan.md) | Chu kì tế bào, nguyên phân và giảm phân | 477 |
| [biology/grade-10/04-sinh-hoc-vi-sinh-vat-va-virus.md](./biology/grade-10/04-sinh-hoc-vi-sinh-vat-va-virus.md) | Sinh học vi sinh vật và virus | 499 |
| [biology/grade-10/05-cong-nghe-te-bao-va-enzyme.md](./biology/grade-10/05-cong-nghe-te-bao-va-enzyme.md) | Công nghệ tế bào và enzyme | 460 |

## Sinh học lớp 11 (GDPT 2018) (5 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [biology/grade-11/01-trao-doi-chat-va-chuyen-hoa-nang-luong-o-thuc-vat.md](./biology/grade-11/01-trao-doi-chat-va-chuyen-hoa-nang-luong-o-thuc-vat.md) | Trao đổi chất và chuyển hóa năng lượng ở thực vật | 466 |
| [biology/grade-11/02-trao-doi-chat-va-chuyen-hoa-nang-luong-o-dong-vat.md](./biology/grade-11/02-trao-doi-chat-va-chuyen-hoa-nang-luong-o-dong-vat.md) | Trao đổi chất và chuyển hóa năng lượng ở động vật | 450 |
| [biology/grade-11/03-cam-ung-o-sinh-vat.md](./biology/grade-11/03-cam-ung-o-sinh-vat.md) | Cảm ứng ở sinh vật | 458 |
| [biology/grade-11/04-sinh-truong-va-phat-trien-o-sinh-vat.md](./biology/grade-11/04-sinh-truong-va-phat-trien-o-sinh-vat.md) | Sinh trưởng và phát triển ở sinh vật | 478 |
| [biology/grade-11/05-sinh-san-o-sinh-vat.md](./biology/grade-11/05-sinh-san-o-sinh-vat.md) | Sinh sản ở sinh vật | 424 |

## Sinh học lớp 12 (GDPT 2018) (6 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [biology/grade-12/01-di-truyen-phan-tu.md](./biology/grade-12/01-di-truyen-phan-tu.md) | Di truyền phân tử | 559 |
| [biology/grade-12/02-di-truyen-nhiem-sac-the.md](./biology/grade-12/02-di-truyen-nhiem-sac-the.md) | Di truyền nhiễm sắc thể | 478 |
| [biology/grade-12/03-cac-quy-luat-di-truyen.md](./biology/grade-12/03-cac-quy-luat-di-truyen.md) | Các quy luật di truyền | 501 |
| [biology/grade-12/04-di-truyen-quan-the-va-di-truyen-nguoi.md](./biology/grade-12/04-di-truyen-quan-the-va-di-truyen-nguoi.md) | Di truyền quần thể và di truyền người | 520 |
| [biology/grade-12/05-tien-hoa.md](./biology/grade-12/05-tien-hoa.md) | Tiến hóa | 502 |
| [biology/grade-12/06-sinh-thai-hoc-va-moi-truong.md](./biology/grade-12/06-sinh-thai-hoc-va-moi-truong.md) | Sinh thái học và môi trường | 494 |

## Tin học lớp 10 (GDPT 2018) (4 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [informatics/grade-10/01-bieu-dien-thong-tin-va-he-thong-may-tinh.md](./informatics/grade-10/01-bieu-dien-thong-tin-va-he-thong-may-tinh.md) | Biểu diễn thông tin và hệ thống máy tính | 456 |
| [informatics/grade-10/02-mang-may-tinh-va-an-toan-thong-tin.md](./informatics/grade-10/02-mang-may-tinh-va-an-toan-thong-tin.md) | Mạng máy tính, Internet và an toàn thông tin | 352 |
| [informatics/grade-10/03-thiet-ke-do-hoa-so.md](./informatics/grade-10/03-thiet-ke-do-hoa-so.md) | Thiết kế đồ họa số | 392 |
| [informatics/grade-10/04-lap-trinh-python-co-ban.md](./informatics/grade-10/04-lap-trinh-python-co-ban.md) | Lập trình Python cơ bản và giải quyết vấn đề | 640 |

## Tin học lớp 11 (GDPT 2018, phân nhánh CS và ICT) (4 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [informatics/grade-11/01-he-dieu-hanh-va-phan-mem-nguon-mo.md](./informatics/grade-11/01-he-dieu-hanh-va-phan-mem-nguon-mo.md) | Hệ điều hành, phần mềm nguồn mở và kiến trúc phần cứng | 427 |
| [informatics/grade-11/02-co-so-du-lieu-quan-he-va-sql.md](./informatics/grade-11/02-co-so-du-lieu-quan-he-va-sql.md) | Cơ sở dữ liệu quan hệ và ngôn ngữ truy vấn SQL | 487 |
| [informatics/grade-11/03-cs-cau-truc-du-lieu-va-thuat-toan.md](./informatics/grade-11/03-cs-cau-truc-du-lieu-va-thuat-toan.md) | Cấu trúc dữ liệu và thuật toán (Định hướng Khoa học máy tính) | 497 |
| [informatics/grade-11/04-ict-thuc-hanh-he-quan-tri-csdl.md](./informatics/grade-11/04-ict-thuc-hanh-he-quan-tri-csdl.md) | Thực hành tạo và khai thác Hệ quản trị cơ sở dữ liệu (Định hướng Tin học ứng dụng) | 460 |

## Tin học lớp 12 (GDPT 2018, phân nhánh CS và ICT) (4 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [informatics/grade-12/01-tri-tue-nhan-tao-va-ung-dung.md](./informatics/grade-12/01-tri-tue-nhan-tao-va-ung-dung.md) | Trí tuệ nhân tạo và ứng dụng trong đời sống | 323 |
| [informatics/grade-12/02-mang-may-tinh-va-giao-thuc-truyen-thong.md](./informatics/grade-12/02-mang-may-tinh-va-giao-thuc-truyen-thong.md) | Mạng máy tính, thiết bị mạng và giao thức truyền thông | 464 |
| [informatics/grade-12/03-tao-trang-web-html-va-css.md](./informatics/grade-12/03-tao-trang-web-html-va-css.md) | Tạo trang web với HTML và CSS | 565 |
| [informatics/grade-12/04-cs-ict-mo-phong-hoc-may-va-du-an-so.md](./informatics/grade-12/04-cs-ict-mo-phong-hoc-may-va-du-an-so.md) | Định hướng chuyên sâu CS (Mô phỏng, Khoa học dữ liệu, Học máy), ICT (Dự án trang web, Bảo trì hệ thống) và Hướng nghiệp Tin học | 476 |

## 6 môn THPT mở rộng (Tiếng Anh, Ngữ văn, Lịch sử, Địa lí, GDKT&PL, Công nghệ) (6 tệp)

| Tệp đặc tả | Tiêu đề | Số dòng |
| --- | --- | ---: |
| [extended/economics-law/grades-10-12-overview-and-archetypes.md](./extended/economics-law/grades-10-12-overview-and-archetypes.md) | Giáo dục kinh tế và pháp luật THPT (Lớp 10, 11, 12): Khung chương trình GDPT 2018, phân dạng đề 2025 và kiến trúc mở rộng Ahademy | 435 |
| [extended/english/grades-10-12-overview-and-archetypes.md](./extended/english/grades-10-12-overview-and-archetypes.md) | Tiếng Anh THPT (Lớp 10, 11, 12): Khung chương trình GDPT 2018, phân dạng đề 2025 và kiến trúc mở rộng Ahademy | 566 |
| [extended/geography/grades-10-12-overview-and-archetypes.md](./extended/geography/grades-10-12-overview-and-archetypes.md) | Địa lí THPT (Lớp 10, 11, 12): Khung chương trình GDPT 2018, phân dạng đề 2025 và kiến trúc mở rộng Ahademy | 511 |
| [extended/history/grades-10-12-overview-and-archetypes.md](./extended/history/grades-10-12-overview-and-archetypes.md) | Lịch sử THPT (Lớp 10, 11, 12): Khung chương trình GDPT 2018, phân dạng đề 2025 và kiến trúc mở rộng Ahademy | 440 |
| [extended/literature/grades-10-12-overview-and-archetypes.md](./extended/literature/grades-10-12-overview-and-archetypes.md) | Ngữ văn THPT (Lớp 10, 11, 12): Khung chương trình GDPT 2018, phân dạng đề 2025 và kiến trúc mở rộng Ahademy | 484 |
| [extended/technology/grades-10-12-overview-and-archetypes.md](./extended/technology/grades-10-12-overview-and-archetypes.md) | Công nghệ THPT (Công nghiệp và Nông nghiệp, Lớp 10, 11, 12): Khung chương trình GDPT 2018, phân dạng đề 2025 và kiến trúc mở rộng Ahademy | 592 |
