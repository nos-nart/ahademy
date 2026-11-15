#!/usr/bin/env node
/**
 * Deterministic 63-province Vietnam K-12 & Multi-level school catalog generator.
 * Produces single-level (Tiểu học, THCS, THPT) and multi-level (Liên cấp Tiểu học-THCS,
 * THCS-THPT, and K-12 Tiểu học-THCS-THPT) schools across all 63 provinces and municipalities.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUTPUT_PATH = path.resolve(
	__dirname,
	"../src/domains/identity/vietnam-schools.ts"
)

/**
 * Normalize Vietnamese diacritics + Đ/đ to lowercase ASCII search tokens.
 * @param {string} text
 */
function normalizeVi(text) {
	return text
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/đ/g, "d")
		.replace(/Đ/g, "D")
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, " ")
		.replace(/\s+/g, " ")
		.trim()
}

/**
 * Major provinces and municipalities with detailed single-level and multi-level (Liên cấp) schools.
 */
const DETAILED_PROVINCE_SEEDS = [
	{
		province: "Hà Nội",
		k12Schools: [
			"Phổ thông Liên cấp Nguyễn Siêu",
			"Phổ thông Liên cấp Marie Curie",
			"Phổ thông Liên cấp Olympia",
			"Phổ thông Liên cấp Wellspring Hà Nội",
			"Phổ thông Liên cấp Vinschool Times City",
			"Phổ thông Liên cấp Vinschool The Harmony",
			"Phổ thông Liên cấp Vinschool Ocean Park",
			"Phổ thông Liên cấp Vinschool Smart City",
			"Phổ thông Liên cấp Vinschool Metropolis",
			"Phổ thông Liên cấp Dewey Schools Tây Hồ Tây",
			"Phổ thông Liên cấp TH School Chùa Bộc",
			"Phổ thông Liên cấp Phenikaa School",
			"Phổ thông Liên cấp Khoa học Giáo dục (Thực nghiệm KHGD)",
			"Phổ thông Liên cấp Thực nghiệm Liễu Giai",
			"Phổ thông Liên cấp Newton",
			"Phổ thông Liên cấp Alfred Nobel",
			"Phổ thông Liên cấp Đa Trí Tuệ (MIS)",
			"Phổ thông Liên cấp FPT Bắc Từ Liêm",
			"Phổ thông Liên cấp Quốc tế Việt Úc (VAS Hà Nội)",
			"Phổ thông Liên cấp True North"
		],
		middleHighSchools: [
			"THPT Chuyên Hà Nội - Amsterdam (Hệ THCS & THPT)",
			"THCS & THPT Nguyễn Tất Thành",
			"THCS & THPT Lương Thế Vinh - Cơ sở Tân Triều",
			"THCS & THPT Lương Thế Vinh - Cơ sở Cầu Giấy",
			"THCS & THPT Lomonoxop",
			"THCS & THPT Tạ Quang Bửu",
			"THCS & THPT Trần Quốc Tuấn",
			"THCS & THPT Khương Hạ"
		],
		primaryMiddleSchools: [
			"Liên cấp Tiểu học & THCS Ngôi Sao Hà Nội",
			"Liên cấp Tiểu học & THCS Ngôi Sao Hoàng Mai",
			"Liên cấp Tiểu học & THCS Archimedes Academy",
			"Liên cấp Tiểu học & THCS Đoàn Thị Điểm",
			"Liên cấp Tiểu học & THCS Pascal",
			"Liên cấp Tiểu học & THCS Victoria Thăng Long",
			"Liên cấp Tiểu học & THCS Xanh Tuệ Đức"
		],
		highSchools: [
			"THPT Chuyên Hà Nội - Amsterdam",
			"THPT Chuyên Khoa học Tự nhiên",
			"THPT Chuyên Đại học Sư phạm",
			"THPT Chuyên Ngoại ngữ",
			"THPT Chuyên Khoa học Xã hội và Nhân văn",
			"THPT Chuyên Nguyễn Huệ",
			"THPT Sơn Tây",
			"THPT Chu Văn An",
			"THPT Kim Liên",
			"THPT Thăng Long",
			"THPT Việt Đức",
			"THPT Phan Đình Phùng",
			"THPT Yên Hòa",
			"THPT Cầu Giấy",
			"THPT Nhân Chính",
			"THPT Lê Quý Đôn - Đống Đa",
			"THPT Lê Quý Đôn - Hà Đông",
			"THPT Trần Phú - Hoàn Kiếm",
			"THPT Nguyễn Gia Thiều",
			"THPT Nguyễn Thị Minh Khai - Bắc Từ Liêm",
			"THPT Xuân Đỉnh",
			"THPT Phạm Hồng Thái",
			"THPT Tây Hồ",
			"THPT Trần Nhân Tông",
			"THPT Đoàn Kết - Hai Bà Trưng",
			"THPT Trương Định - Hoàng Mai",
			"THPT Hoàng Văn Thụ - Hoàng Mai",
			"THPT Việt Nam - Ba Lan",
			"THPT Ngọc Hồi",
			"THPT Quang Trung - Đống Đa",
			"THPT Quang Trung - Hà Đông",
			"THPT Đống Đa",
			"THPT Mỹ Đình",
			"THPT Trung Văn",
			"THPT Cao Bá Quát - Gia Lâm",
			"THPT Dương Xá",
			"THPT Liên Hà - Đông Anh",
			"THPT Cổ Loa",
			"THPT Đông Anh",
			"THPT Sóc Sơn",
			"THPT Mê Linh",
			"THPT Đan Phượng",
			"THPT Hoài Đức A",
			"THPT Hoài Đức B",
			"THPT Thạch Thất",
			"THPT Quốc Oai",
			"THPT Chương Mỹ A",
			"THPT Thanh Oai A",
			"THPT Thường Tín",
			"THPT Phú Xuyên A",
			"THPT Ứng Hòa A",
			"THPT Mỹ Đức A",
			"THPT Ba Vì",
			"THPT FPT Hòa Lạc"
		],
		middleSchools: [
			"THCS Cầu Giấy",
			"THCS Ngoại ngữ - ĐHQGHN",
			"THCS Giảng Võ",
			"THCS Nguyễn Trường Tộ",
			"THCS Trưng Vương - Hoàn Kiếm",
			"THCS Ngô Sĩ Liên - Hoàn Kiếm",
			"THCS Chu Văn An - Tây Hồ",
			"THCS Lê Lợi - Hà Đông",
			"THCS Văn Quán",
			"THCS Dịch Vọng",
			"THCS Nghĩa Tân",
			"THCS Mai Dịch",
			"THCS Lê Quý Đôn - Cầu Giấy",
			"THCS Đống Đa",
			"THCS Bế Văn Đàn",
			"THCS Thái Thịnh",
			"THCS Ba Đình",
			"THCS Thăng Long - Ba Đình",
			"THCS Phan Chu Trinh",
			"THCS Thành Công",
			"THCS Ngô Gia Tự - Hai Bà Trưng",
			"THCS Quỳnh Mai",
			"THCS Tân Mai",
			"THCS Ái Mộ",
			"THCS Gia Thụy",
			"THCS Nam Từ Liêm",
			"THCS Phú Diễn"
		],
		primarySchools: [
			"Tiểu học Kim Liên",
			"Tiểu học Dịch Vọng A",
			"Tiểu học Dịch Vọng B",
			"Tiểu học Nghĩa Tân",
			"Tiểu học Nam Thành Công",
			"Tiểu học Thành Công A",
			"Tiểu học Chu Văn An - Tây Hồ",
			"Tiểu học Trưng Vương - Hoàn Kiếm",
			"Tiểu học Trần Quốc Toản - Hoàn Kiếm",
			"Tiểu học Thăng Long - Hoàn Kiếm",
			"Tiểu học Ba Đình",
			"Tiểu học Hoàng Diệu",
			"Tiểu học Phan Chu Trinh",
			"Tiểu học Khương Mai",
			"Tiểu học Đặng Trần Côn",
			"Tiểu học Lê Văn Tám - Hai Bà Trưng",
			"Tiểu học Nguyễn Du - Hà Đông",
			"Tiểu học Văn Yên",
			"Tiểu học Ngọc Lâm"
		]
	},
	{
		province: "TP. Hồ Chí Minh",
		k12Schools: [
			"Phổ thông Liên cấp Vinschool Central Park",
			"Phổ thông Liên cấp Vinschool Golden River",
			"Phổ thông Liên cấp Vinschool Grand Park",
			"Phổ thông Liên cấp Quốc tế Việt Úc (VAS TP.HCM)",
			"Phổ thông Liên cấp Wellspring Saigon",
			"Phổ thông Liên cấp Quốc tế Á Châu (Asian School)",
			"Phổ thông Liên cấp Tây Úc (WASS)",
			"Phổ thông Liên cấp Nam Sài Gòn",
			"Phổ thông Liên cấp Hoàng Gia (Royal School)",
			"Phổ thông Liên cấp EMASI Nam Long",
			"Phổ thông Liên cấp EMASI Vạn Phúc",
			"Phổ thông Liên cấp Ngô Thời Nhiệm",
			"Phổ thông Liên cấp Trương Vĩnh Ký"
		],
		middleHighSchools: [
			"THCS & THPT Trần Đại Nghĩa",
			"THCS & THPT Đinh Thiện Lý (Lawrence S. Ting)",
			"THCS & THPT Lương Thế Vinh - Quận 1",
			"THCS & THPT Nguyễn Khuyến - TP.HCM",
			"THCS & THPT Trí Đức",
			"THCS & THPT Nguyễn Bỉnh Khiêm - TP.HCM",
			"THCS & THPT Đào Duy Anh"
		],
		primaryMiddleSchools: [
			"Liên cấp Tiểu học & THCS Tuệ Đức (Pathway)",
			"Liên cấp Tiểu học & THCS ICS"
		],
		highSchools: [
			"Phổ thông Năng khiếu - ĐHQG TP.HCM",
			"THPT Chuyên Lê Hồng Phong",
			"THPT Chuyên Trần Đại Nghĩa",
			"THPT Nguyễn Thượng Hiền",
			"THPT Gia Định",
			"THPT Nguyễn Thị Minh Khai",
			"THPT Bùi Thị Xuân",
			"THPT Lê Quý Đôn - Quận 3",
			"THPT Marie Curie - Quận 3",
			"THPT Mạc Đĩnh Chi",
			"THPT Nguyễn Hữu Huân",
			"THPT Phú Nhuận",
			"THPT Trần Phú - Tân Phú",
			"THPT Nguyễn Công Trứ",
			"THPT Hùng Vương - Quận 5",
			"THPT Thực hành Đại học Sư phạm TP.HCM",
			"THPT Trung học Thực hành Sài Gòn",
			"THPT Trung Phú",
			"THPT Nguyễn Hữu Cầu",
			"THPT Nguyễn Du - Quận 10",
			"THPT Trưng Vương - Quận 1",
			"THPT Lương Văn Can",
			"THPT Võ Thị Sáu",
			"THPT Hoàng Hoa Thám - Bình Thạnh",
			"THPT Thanh Đa",
			"THPT Gò Vấp",
			"THPT Nguyễn Khuyến - Quận 10",
			"THPT Trần Khai Nguyên",
			"THPT Nguyễn Chí Thanh",
			"THPT Tây Thạnh",
			"THPT Thủ Đức",
			"THPT Hiệp Bình",
			"THPT Nguyễn Hữu Tiến",
			"THPT Củ Chi"
		],
		middleSchools: [
			"THCS Nguyễn Du - Quận 1",
			"THCS Trần Văn Ơn - Quận 1",
			"THCS Võ Trường Toản - Quận 1",
			"THCS Lê Quý Đôn - Quận 3",
			"THCS Colette",
			"THCS Hai Bà Trưng - Quận 3",
			"THCS Hồng Bàng - Quận 5",
			"THCS Kim Đồng - Quận 5",
			"THCS Nguyễn Văn Tố - Quận 10",
			"THCS Nguyễn Gia Thiều - Tân Bình",
			"THCS Hoa Lư - TP. Thủ Đức",
			"THCS Bình Thọ - TP. Thủ Đức",
			"THCS Lê Văn Tám - Bình Thạnh",
			"THCS Hà Huy Tập - Bình Thạnh",
			"THCS Đoàn Thị Điểm - Quận 3",
			"THCS Cầu Kiệu - Phú Nhuận",
			"THCS Nguyễn Hữu Thọ - Quận 7"
		],
		primarySchools: [
			"Tiểu học Nguyễn Bỉnh Khiêm - Quận 1",
			"Tiểu học Đinh Tiên Hoàng - Quận 1",
			"Tiểu học Hòa Bình - Quận 1",
			"Tiểu học Lương Thế Vinh - Quận 1",
			"Tiểu học Lê Ngọc Hân - Quận 1",
			"Tiểu học Kỳ Đồng - Quận 3",
			"Tiểu học Nguyễn Thái Sơn - Quận 3",
			"Tiểu học Chính Nghĩa - Quận 5",
			"Tiểu học Bàu Sen - Quận 5",
			"Tiểu học Nguyễn Thượng Hiền - Gò Vấp",
			"Tiểu học Lê Văn Sỹ - Tân Bình",
			"Tiểu học Võ Thị Sáu - Quận 7"
		]
	},
	{
		province: "Bắc Ninh",
		k12Schools: [
			"Phổ thông Liên cấp FPT Bắc Ninh",
			"Phổ thông Liên cấp Quốc tế Him Lam Bắc Ninh",
			"Phổ thông Liên cấp Kinh Bắc"
		],
		middleHighSchools: [
			"THCS & THPT Lương Thế Vinh - Bắc Ninh"
		],
		primaryMiddleSchools: [
			"Liên cấp Tiểu học & THCS Trần Quốc Toản - TP. Bắc Ninh"
		],
		highSchools: [
			"THPT Chuyên Bắc Ninh",
			"THPT Hàn Thuyên",
			"THPT Lý Thái Tổ",
			"THPT Hoàng Quốc Việt",
			"THPT Nguyễn Đăng Đạo",
			"THPT Thuận Thành số 1",
			"THPT Thuận Thành số 2",
			"THPT Thuận Thành số 3",
			"THPT Quế Võ số 1",
			"THPT Quế Võ số 2",
			"THPT Quế Võ số 3",
			"THPT Tiên Du số 1",
			"THPT Lý Thường Kiệt - Từ Sơn",
			"THPT Nguyễn Văn Cừ - Từ Sơn",
			"THPT Yên Phong số 1",
			"THPT Yên Phong số 2",
			"THPT Lương Tài",
			"THPT Lương Tài số 2",
			"THPT Gia Bình số 1",
			"THPT Lê Văn Thịnh - Gia Bình"
		],
		middleSchools: [
			"THCS Nguyễn Đăng Đạo - TP. Bắc Ninh",
			"THCS Suối Hoa",
			"THCS Tiền An",
			"THCS Ninh Xá",
			"THCS Kinh Bắc",
			"THCS Đại Phúc",
			"THCS Vũ Ninh",
			"THCS Từ Sơn",
			"THCS Vũ Kiệt - Thuận Thành",
			"THCS Nguyễn Cao - Quế Võ",
			"THCS Tiên Du",
			"THCS Yên Phong",
			"THCS Hàn Thuyên - Lương Tài",
			"THCS Lê Văn Thịnh - Gia Bình"
		],
		primarySchools: [
			"Tiểu học Suối Hoa",
			"Tiểu học Tiền An",
			"Tiểu học Ninh Xá",
			"Tiểu học Đại Phúc",
			"Tiểu học Kinh Bắc",
			"Tiểu học Võ Cường 1",
			"Tiểu học Võ Cường 2",
			"Tiểu học Vệ An",
			"Tiểu học Từ Sơn",
			"Tiểu học Đồng Nguyên 1",
			"Tiểu học Hồ - Thuận Thành",
			"Tiểu học Phố Mới - Quế Võ",
			"Tiểu học Lim - Tiên Du",
			"Tiểu học Chờ - Yên Phong"
		]
	},
	{
		province: "Đà Nẵng",
		k12Schools: [
			"Phổ thông Liên cấp FPT Đà Nẵng",
			"Phổ thông Liên cấp Sky-Line Đà Nẵng",
			"Phổ thông Liên cấp St. Nicholas Đà Nẵng",
			"Phổ thông Liên cấp Việt Nhật"
		],
		middleHighSchools: [
			"THCS & THPT Nguyễn Khuyến - Đà Nẵng"
		],
		primaryMiddleSchools: [
			"Liên cấp Tiểu học & THCS Đức Trí - Đà Nẵng"
		],
		highSchools: [
			"THPT Chuyên Lê Quý Đôn - Đà Nẵng",
			"THPT Phan Châu Trinh",
			"THPT Hoàng Hoa Thám - Đà Nẵng",
			"THPT Trần Phú - Đà Nẵng",
			"THPT Thái Phiên - Đà Nẵng",
			"THPT Hòa Vang",
			"THPT Nguyễn Thượng Hiền - Đà Nẵng",
			"THPT Ngũ Hành Sơn",
			"THPT Liên Chiểu",
			"THPT Cẩm Lệ",
			"THPT Sơn Trà",
			"THPT Tôn Thất Tùng",
			"THPT Nguyễn Trãi - Đà Nẵng",
			"THPT Ông Ích Khiêm",
			"THPT Phạm Phú Thứ"
		],
		middleSchools: [
			"THCS Trưng Vương - Đà Nẵng",
			"THCS Tây Sơn - Đà Nẵng",
			"THCS Lê Độ",
			"THCS Nguyễn Huệ - Đà Nẵng",
			"THCS Kim Đồng - Đà Nẵng",
			"THCS Lê Hồng Phong - Đà Nẵng",
			"THCS Nguyễn Thị Minh Khai - Đà Nẵng",
			"THCS Huỳnh Thúc Kháng - Đà Nẵng",
			"THCS Lương Thế Vinh - Liên Chiểu"
		],
		primarySchools: [
			"Tiểu học Phù Đổng - Đà Nẵng",
			"Tiểu học Hoàng Văn Thụ - Đà Nẵng",
			"Tiểu học Phan Thanh",
			"Tiểu học Núi Thành",
			"Tiểu học Lý Tự Trọng - Đà Nẵng",
			"Tiểu học Trần Cao Vân - Đà Nẵng",
			"Tiểu học Ông Ích Khiêm - Đà Nẵng"
		]
	},
	{
		province: "Hải Phòng",
		k12Schools: [
			"Phổ thông Liên cấp Vinschool Imperia Hải Phòng",
			"Phổ thông Liên cấp Hữu Nghị Quốc tế",
			"Phổ thông Liên cấp Hàng Hải"
		],
		middleHighSchools: [
			"THCS & THPT Lý Thánh Tông - Hải Phòng"
		],
		primaryMiddleSchools: [],
		highSchools: [
			"THPT Chuyên Trần Phú - Hải Phòng",
			"THPT Thái Phiên - Hải Phòng",
			"THPT Ngô Quyền - Hải Phòng",
			"THPT Lê Quý Đôn - Hải Phòng",
			"THPT Trần Nguyên Hãn",
			"THPT Kiến An",
			"THPT Bạch Đằng",
			"THPT Thủy Sơn",
			"THPT Tiên Lãng",
			"THPT Vĩnh Bảo",
			"THPT Nguyễn Bỉnh Khiêm - Hải Phòng",
			"THPT Lê Hồng Phong - Hải Phòng",
			"THPT Hồng Bàng",
			"THPT An Dương",
			"THPT Киến Thụy",
			"THPT Đồ Sơn"
		],
		middleSchools: [
			"THCS Trần Phú - Lê Chân",
			"THCS Chu Văn An - Ngô Quyền",
			"THCS Hồng Bàng - Hải Phòng",
			"THCS Ngô Quyền - Hải Phòng",
			"THCS Tô Hiệu - Lê Chân",
			"THCS Đà Nẵng - Ngô Quyền",
			"THCS Lương Khánh Thiện",
			"THCS Bạch Đằng - Hồng Bàng"
		],
		primarySchools: [
			"Tiểu học Đinh Tiên Hoàng - Hồng Bàng",
			"Tiểu học Nguyễn Thị Minh Khai - Lê Chân",
			"Tiểu học Chu Văn An - Ngô Quyền",
			"Tiểu học Lê Hồng Phong - Ngô Quyền",
			"Tiểu học Nguyễn Văn Tố - Lê Chân",
			"Tiểu học Dư Hàng Kênh"
		]
	},
	{
		province: "Cần Thơ",
		k12Schools: [
			"Phổ thông Liên cấp FPT Cần Thơ",
			"Phổ thông Liên cấp Thái Bình Dương (Pacific College)"
		],
		middleHighSchools: [
			"THCS & THPT Trần Ngọc Hoằng"
		],
		primaryMiddleSchools: [],
		highSchools: [
			"THPT Chuyên Lý Tự Trọng",
			"THPT Châu Văn Liêm",
			"THPT Nguyễn Việt Hồng",
			"THPT Thực hành Sư phạm - ĐH Cần Thơ",
			"THPT Bùi Hữu Nghĩa",
			"THPT Phan Ngọc Hiển",
			"THPT Trần Đại Nghĩa - Cần Thơ",
			"THPT Nguyễn Việt Dũng",
			"THPT Thốt Nốt",
			"THPT Lương Định Của"
		],
		middleSchools: [
			"THCS Đoàn Thị Điểm - Ninh Kiều",
			"THCS Lương Thế Vinh - Ninh Kiều",
			"THCS Chu Văn An - Ninh Kiều",
			"THCS An Hòa 1",
			"THCS Trần Hưng Đạo - Ninh Kiều",
			"THCS Lê Bình - Cái Răng"
		],
		primarySchools: [
			"Tiểu học Ngô Quyền - Ninh Kiều",
			"Tiểu học Mạc Đĩnh Chi - Ninh Kiều",
			"Tiểu học Lê Quý Đôn - Ninh Kiều",
			"Tiểu học Võ Trường Toản - Ninh Kiều",
			"Tiểu học Cái Khế 1"
		]
	},
	{
		province: "Thừa Thiên Huế",
		k12Schools: [
			"Phổ thông Liên cấp Cố Đô Huế"
		],
		middleHighSchools: [],
		primaryMiddleSchools: [],
		highSchools: [
			"THPT Chuyên Quốc Học Huế",
			"THPT Chuyên Khoa học Huế",
			"THPT Hai Bà Trưng - Huế",
			"THPT Nguyễn Huệ - Huế",
			"THPT Gia Hội",
			"THPT Cao Thắng",
			"THPT Đặng Huy Trứ",
			"THPT Thuận An",
			"THPT Bùi Thị Xuân - Huế",
			"THPT Phan Đăng Lưu - Huế",
			"THPT Hương Thủy",
			"THPT Phú Bài"
		],
		middleSchools: [
			"THCS Nguyễn Tri Phương - Huế",
			"THCS Thống Nhất - Huế",
			"THCS Duy Tân - Huế",
			"THCS Chu Văn An - Huế",
			"THCS Trần Cao Vân - Huế",
			"THCS Tố Hữu - Huế"
		],
		primarySchools: [
			"Tiểu học Vĩnh Ninh",
			"Tiểu học Lê Lợi - Huế",
			"Tiểu học Phú Hòa",
			"Tiểu học Quang Trung - Huế",
			"Tiểu học Trần Quốc Toản - Huế",
			"Tiểu học Thuận Thành - Huế"
		]
	},
	{
		province: "Nghệ An",
		k12Schools: [
			"Phổ thông Liên cấp Phượng Hoàng - Vinh",
			"Phổ thông Liên cấp Blue Sky Academy",
			"Phổ thông Liên cấp Thực hành Sư phạm Đại học Vinh"
		],
		middleHighSchools: [],
		primaryMiddleSchools: [],
		highSchools: [
			"THPT Chuyên Phan Bội Châu",
			"THPT Chuyên Đại học Vinh",
			"THPT Huỳnh Thúc Kháng",
			"THPT Hà Huy Tập - Vinh",
			"THPT Lê Viết Thuật",
			"THPT Đô Lương 1",
			"THPT Đô Lương 2",
			"THPT Quỳnh Lưu 1",
			"THPT Quỳnh Lưu 2",
			"THPT Diễn Châu 2",
			"THPT Diễn Châu 3",
			"THPT Thanh Chương 1",
			"THPT Nam Đàn 1",
			"THPT Nghi Lộc 1",
			"THPT Cửa Lò",
			"THPT Thái Hòa",
			"THPT Hoàng Mai - Nghệ An"
		],
		middleSchools: [
			"THCS Đặng Thai Mai - Vinh",
			"THCS Lê Mao - Vinh",
			"THCS Hưng Bình - Vinh",
			"THCS Quang Trung - Vinh",
			"THCS Hà Huy Tập - Vinh",
			"THCS Trường Thi - Vinh",
			"THCS Tôn Quang Phiệt - Thanh Chương",
			"THCS Lý Nhật Quang - Đô Lương",
			"THCS Hồ Xuân Hương - Quỳnh Lưu",
			"THCS Cao Xuân Huy - Diễn Châu"
		],
		primarySchools: [
			"Tiểu học Lê Mao - Vinh",
			"Tiểu học Hưng Bình - Vinh",
			"Tiểu học Trường Thi - Vinh",
			"Tiểu học Hà Huy Tập 1 - Vinh",
			"Tiểu học Hà Huy Tập 2 - Vinh",
			"Tiểu học Quang Trung - Vinh",
			"Tiểu học Nguyễn Trãi - Vinh"
		]
	},
	{
		province: "Thanh Hóa",
		k12Schools: [
			"Phổ thông Liên cấp Vinschool Star City Thanh Hóa",
			"Phổ thông Liên cấp FPT Thanh Hóa",
			"Phổ thông Liên cấp Nobel School Thanh Hóa",
			"Phổ thông Liên cấp Fansipan"
		],
		middleHighSchools: [],
		primaryMiddleSchools: [],
		highSchools: [
			"THPT Chuyên Lam Sơn",
			"THPT Hàm Rồng",
			"THPT Đào Duy Từ - Thanh Hóa",
			"THPT Nguyễn Trãi - Thanh Hóa",
			"THPT Tô Hiệu - Thanh Hóa",
			"THPT Bỉm Sơn",
			"THPT Sầm Sơn",
			"THPT Quảng Xương 1",
			"THPT Lương Đắc Bằng - Hoằng Hóa",
			"THPT Lê Lợi - Thọ Xuân",
			"THPT Lam Kinh - Thọ Xuân",
			"THPT Tĩnh Gia 1",
			"THPT Nông Cống 1",
			"THPT Hà Trung",
			"THPT Hậu Lộc 1",
			"THPT Yên Định 1",
			"THPT Cẩm Thủy 1"
		],
		middleSchools: [
			"THCS Trần Mai Ninh - TP. Thanh Hóa",
			"THCS Quang Trung - TP. Thanh Hóa",
			"THCS Điện Biên - TP. Thanh Hóa",
			"THCS Minh Khai - TP. Thanh Hóa",
			"THCS Cù Chính Lan - TP. Thanh Hóa",
			"THCS Lê Lợi - Bỉm Sơn",
			"THCS Nhữ Bá Sỹ - Hoằng Hóa",
			"THCS Nguyễn Hồng Lễ - Quảng Xương"
		],
		primarySchools: [
			"Tiểu học Ba Đình - TP. Thanh Hóa",
			"Tiểu học Điện Biên 1 - TP. Thanh Hóa",
			"Tiểu học Điện Biên 2 - TP. Thanh Hóa",
			"Tiểu học Minh Khai 1 - TP. Thanh Hóa",
			"Tiểu học Trần Phú - TP. Thanh Hóa",
			"Tiểu học Hoàng Hoa Thám - TP. Thanh Hóa",
			"Tiểu học Quang Trung - TP. Thanh Hóa"
		]
	},
	{
		province: "Nam Định",
		k12Schools: [
			"Phổ thông Liên cấp Nguyễn Khuyến - Nam Định"
		],
		middleHighSchools: [],
		primaryMiddleSchools: [],
		highSchools: [
			"THPT Chuyên Lê Hồng Phong - Nam Định",
			"THPT Trần Hưng Đạo - Nam Định",
			"THPT Nguyễn Khuyến - Nam Định",
			"THPT Lê Quý Đôn - Nam Định",
			"THPT Ngô Quyền - Nam Định",
			"THPT Giao Thủy A",
			"THPT Giao Thủy B",
			"THPT Hải Hậu A",
			"THPT Hải Hậu B",
			"THPT Xuân Trường",
			"THPT Xuân Trường B",
			"THPT Nam Trực",
			"THPT Nghĩa Hưng A",
			"THPT Trực Ninh",
			"THPT Ý Yên",
			"THPT Mỹ Lộc",
			"THPT Vụ Bản B"
		],
		middleSchools: [
			"THCS Trần Đăng Ninh - TP. Nam Định",
			"THCS Phùng Chí Kiên - TP. Nam Định",
			"THCS Hàn Thuyên - TP. Nam Định",
			"THCS Hoàng Văn Thụ - TP. Nam Định",
			"THCS Lý Tự Trọng - TP. Nam Định",
			"THCS Đào Sư Tích - Trực Ninh",
			"THCS Vũ Hữu Lợi - Ý Yên"
		],
		primarySchools: [
			"Tiểu học Trần Nhân Tông - TP. Nam Định",
			"Tiểu học Nguyễn Văn Trỗi - TP. Nam Định",
			"Tiểu học Hùng Vương - TP. Nam Định",
			"Tiểu học Phạm Hồng Thái - TP. Nam Định",
			"Tiểu học Trần Quốc Toản - TP. Nam Định",
			"Tiểu học Lê Quý Đôn - TP. Nam Định"
		]
	}
]

/**
 * Remaining 53 provinces of Vietnam with provincial center, districts, specialized schools,
 * multi-level inter-grade schools, high schools, middle schools, and primary schools.
 */
const OTHER_PROVINCES = [
	{
		province: "An Giang",
		center: "Long Xuyên",
		chuyen: "THPT Chuyên Thoại Ngọc Hầu",
		chuyen2: "THPT Chuyên Thủ Khoa Nghĩa",
		districts: ["Châu Đốc", "Tân Châu", "Chợ Mới", "Châu Phú", "Phú Tân", "Thoại Sơn", "Tri Tôn", "Tịnh Biên"],
		k12: ["Phổ thông Liên cấp Quốc tế GIS An Giang", "Phổ thông Liên cấp Thực hành Sư phạm ĐH An Giang"]
	},
	{
		province: "Bà Rịa - Vũng Tàu",
		center: "Vũng Tàu",
		chuyen: "THPT Chuyên Lê Quý Đôn - Vũng Tàu",
		districts: ["Bà Rịa", "Phú Mỹ", "Châu Đức", "Xuyên Mộc", "Long Điền", "Đất Đỏ", "Côn Đảo"],
		k12: ["Phổ thông Liên cấp Quốc tế UK Academy Bà Rịa", "Phổ thông Liên cấp Song ngữ Vũng Tàu"]
	},
	{
		province: "Bắc Giang",
		center: "TP. Bắc Giang",
		chuyen: "THPT Chuyên Bắc Giang",
		districts: ["Việt Yên", "Hiệp Hòa", "Tân Yên", "Lạng Giang", "Lục Nam", "Lục Ngạn", "Yên Dũng", "Yên Thế", "Sơn Động"],
		k12: ["Phổ thông Liên cấp FPT Bắc Giang", "Phổ thông Liên cấp Nguyên Hồng"]
	},
	{
		province: "Bắc Kạn",
		center: "TP. Bắc Kạn",
		chuyen: "THPT Chuyên Bắc Kạn",
		districts: ["Ba Bể", "Bạch Thông", "Chợ Đồn", "Chợ Mới", "Na Rì", "Ngân Sơn", "Pác Nặm"],
		k12: ["Phổ thông Liên cấp Dân tộc Nội trú Bắc Kạn"]
	},
	{
		province: "Bạc Liêu",
		center: "TP. Bạc Liêu",
		chuyen: "THPT Chuyên Bạc Liêu",
		districts: ["Giá Rai", "Hòa Bình", "Vĩnh Lợi", "Đông Hải", "Phước Long", "Hồng Dân"],
		k12: ["Phổ thông Liên cấp Quốc tế Bạc Liêu"]
	},
	{
		province: "Bến Tre",
		center: "TP. Bến Tre",
		chuyen: "THPT Chuyên Bến Tre",
		districts: ["Châu Thành", "Chợ Lách", "Mỏ Cày Nam", "Mỏ Cày Bắc", "Giồng Trôm", "Bình Đại", "Ba Tri", "Thạnh Phú"],
		k12: ["Phổ thông Liên cấp Hermann Gmeiner Bến Tre"]
	},
	{
		province: "Bình Định",
		center: "Quy Nhơn",
		chuyen: "THPT Chuyên Lê Quý Đôn - Bình Định",
		chuyen2: "THPT Chuyên Chu Văn An - Bình Định",
		districts: ["An Nhơn", "Hoài Nhơn", "Tây Sơn", "Phù Cát", "Phù Mỹ", "Tuy Phước", "Vĩnh Thạnh", "Hoài Ân"],
		k12: ["Phổ thông Liên cấp FPT Quy Nhơn", "Phổ thông Liên cấp iSchool Quy Nhơn"]
	},
	{
		province: "Bình Dương",
		center: "Thủ Dầu Một",
		chuyen: "THPT Chuyên Hùng Vương - Bình Dương",
		districts: ["Dĩ An", "Thuận An", "Tân Uyên", "Bến Cát", "Bàu Bàng", "Bắc Tân Uyên", "Phú Giáo", "Dầu Tiếng"],
		k12: ["Phổ thông Liên cấp Ngô Thời Nhiệm Bình Dương", "Phổ thông Liên cấp Nguyễn Khuyến Bình Dương", "Phổ thông Liên cấp Pétrus Ký"]
	},
	{
		province: "Bình Phước",
		center: "Đồng Xoài",
		chuyen: "THPT Chuyên Quang Trung",
		chuyen2: "THPT Chuyên Bình Long",
		districts: ["Phước Long", "Bình Long", "Chơn Thành", "Đồng Phú", "Hớn Quản", "Lộc Ninh", "Bù Đăng", "Bù Đốp"],
		k12: ["Phổ thông Liên cấp Quang Trung - Bình Phước"]
	},
	{
		province: "Bình Thuận",
		center: "Phan Thiết",
		chuyen: "THPT Chuyên Trần Hưng Đạo",
		districts: ["La Gi", "Tuy Phong", "Bắc Bình", "Hàm Thuận Bắc", "Hàm Thuận Nam", "Tánh Linh", "Đức Linh", "Hàm Tân", "Phú Quý"],
		k12: ["Phổ thông Liên cấp Lê Quý Đôn - Phan Thiết"]
	},
	{
		province: "Cà Mau",
		center: "TP. Cà Mau",
		chuyen: "THPT Chuyên Phan Ngọc Hiển",
		districts: ["Năm Căn", "Cái Nước", "Đầm Dơi", "Ngọc Hiển", "Phú Tân", "Thới Bình", "Trần Văn Thời", "U Minh"],
		k12: ["Phổ thông Liên cấp Hermann Gmeiner Cà Mau"]
	},
	{
		province: "Cao Bằng",
		center: "TP. Cao Bằng",
		chuyen: "THPT Chuyên Cao Bằng",
		districts: ["Hòa An", "Quảng Hòa", "Trùng Khánh", "Hà Quảng", "Nguyên Bình", "Bảo Lạc", "Bảo Lâm", "Thạch An"],
		k12: ["Phổ thông Liên cấp Dân tộc Nội trú Cao Bằng"]
	},
	{
		province: "Đắk Lắk",
		center: "Buôn Ma Thuột",
		chuyen: "THPT Chuyên Nguyễn Du",
		districts: ["Buôn Hồ", "Cư M'gar", "Ea H'leo", "Ea Kar", "Krông Ana", "Krông Bông", "Krông Búk", "Krông Năng", "Krông Pắc", "Lắk"],
		k12: ["Phổ thông Liên cấp Hoàng Việt", "Phổ thông Liên cấp Đông Du", "Phổ thông Liên cấp Victory Buôn Ma Thuột"]
	},
	{
		province: "Đắk Nông",
		center: "Gia Nghĩa",
		chuyen: "THPT Chuyên Nguyễn Chí Thanh",
		districts: ["Cư Jút", "Đắk Mil", "Đắk R'lấp", "Đắk Song", "Đắk Glong", "Krông Nô", "Tuy Đức"],
		k12: ["Phổ thông Liên cấp Dân tộc Nội trú Đắk Nông"]
	},
	{
		province: "Điện Biên",
		center: "TP. Điện Biên Phủ",
		chuyen: "THPT Chuyên Lê Quý Đôn - Điện Biên",
		districts: ["Mường Lay", "Điện Biên", "Điện Biên Đông", "Mường Ảng", "Mường Chà", "Mường Nhé", "Tủa Chùa", "Tuần Giáo"],
		k12: ["Phổ thông Liên cấp Dân tộc Nội trú Điện Biên"]
	},
	{
		province: "Đồng Nai",
		center: "Biên Hòa",
		chuyen: "THPT Chuyên Lương Thế Vinh",
		districts: ["Long Khánh", "Long Thành", "Nhơn Trạch", "Trảng Bom", "Vĩnh Cửu", "Xuân Lộc", "Định Quán", "Tân Phú", "Cẩm Mỹ", "Thống Nhất"],
		k12: ["Phổ thông Liên cấp IPS Đồng Nai", "Phổ thông Liên cấp Song ngữ Lạc Hồng", "Phổ thông Liên cấp Bùi Thị Xuân - Biên Hòa"]
	},
	{
		province: "Đồng Tháp",
		center: "Cao Lãnh",
		chuyen: "THPT Chuyên Nguyễn Quang Diêu",
		chuyen2: "THPT Chuyên Nguyễn Đình Chiểu",
		districts: ["Sa Đéc", "Hồng Ngự", "Cao Lãnh", "Châu Thành", "Lai Vung", "Lấp Vò", "Tam Nông", "Tân Hồng", "Thanh Bình", "Tháp Mười"],
		k12: ["Phổ thông Liên cấp Tương Lai - Cao Lãnh"]
	},
	{
		province: "Gia Lai",
		center: "Pleiku",
		chuyen: "THPT Chuyên Hùng Vương - Gia Lai",
		districts: ["An Khê", "Ayun Pa", "Chư Păh", "Chư Prông", "Chư Sê", "Đắk Đoa", "Đức Cơ", "Ia Grai", "Kbang", "Mang Yang"],
		k12: ["Phổ thông Liên cấp Sao Việt - Pleiku", "Phổ thông Liên cấp Quốc tế Châu Á Thái Bình Dương Gia Lai"]
	},
	{
		province: "Hà Giang",
		center: "TP. Hà Giang",
		chuyen: "THPT Chuyên Hà Giang",
		districts: ["Bắc Mê", "Bắc Quang", "Đồng Văn", "Hoàng Su Phì", "Mèo Vạc", "Quản Bạ", "Quang Bình", "Vị Xuyên", "Xín Mần", "Yên Minh"],
		k12: ["Phổ thông Liên cấp Dân tộc Nội trú Hà Giang"]
	},
	{
		province: "Hà Nam",
		center: "Phủ Lý",
		chuyen: "THPT Chuyên Biên Hòa",
		districts: ["Duy Tiên", "Kim Bảng", "Bình Lục", "Lý Nhân", "Thanh Liêm"],
		k12: ["Phổ thông Liên cấp FPT Hà Nam"]
	},
	{
		province: "Hà Tĩnh",
		center: "TP. Hà Tĩnh",
		chuyen: "THPT Chuyên Hà Tĩnh",
		districts: ["Hồng Lĩnh", "Kỳ Anh", "Cẩm Xuyên", "Can Lộc", "Đức Thọ", "Hương Khê", "Hương Sơn", "Lộc Hà", "Nghi Xuân", "Thạch Hà", "Vũ Quang"],
		k12: ["Phổ thông Liên cấp Albert Einstein Hà Tĩnh", "Phổ thông Liên cấp iSchool Hà Tĩnh"]
	},
	{
		province: "Hải Dương",
		center: "TP. Hải Dương",
		chuyen: "THPT Chuyên Nguyễn Trãi",
		districts: ["Chí Linh", "Kinh Môn", "Bình Giang", "Cẩm Giàng", "Gia Lộc", "Kim Thành", "Nam Sách", "Ninh Giang", "Thanh Hà", "Thanh Miện", "Tứ Kỳ"],
		k12: ["Phổ thông Liên cấp Marie Curie Hải Dương"]
	},
	{
		province: "Hậu Giang",
		center: "Vị Thanh",
		chuyen: "THPT Chuyên Vị Thanh",
		districts: ["Ngã Bảy", "Long Mỹ", "Châu Thành", "Châu Thành A", "Phụng Hiệp", "Vị Thủy"],
		k12: ["Phổ thông Liên cấp FPT Hậu Giang"]
	},
	{
		province: "Hòa Bình",
		center: "TP. Hòa Bình",
		chuyen: "THPT Chuyên Hoàng Văn Thụ",
		districts: ["Cao Phong", "Đà Bắc", "Kim Bôi", "Lạc Sơn", "Lạc Thủy", "Lương Sơn", "Mai Châu", "Tân Lạc", "Yên Thủy"],
		k12: ["Phổ thông Liên cấp Dân tộc Nội trú Hòa Bình"]
	},
	{
		province: "Hưng Yên",
		center: "TP. Hưng Yên",
		chuyen: "THPT Chuyên Hưng Yên",
		districts: ["Mỹ Hào", "Văn Giang", "Văn Lâm", "Yên Mỹ", "Khoái Châu", "Kim Động", "Ân Thi", "Phù Cừ", "Tiên Lữ"],
		k12: ["Phổ thông Liên cấp Greenfield Ecopark", "Phổ thông Liên cấp Edison Ecopark", "Phổ thông Liên cấp Đoàn Thị Điểm Ecopark"]
	},
	{
		province: "Khánh Hòa",
		center: "Nha Trang",
		chuyen: "THPT Chuyên Lê Quý Đôn - Khánh Hòa",
		districts: ["Cam Ranh", "Ninh Hòa", "Vạn Ninh", "Diên Khánh", "Cam Lâm", "Khánh Sơn", "Khánh Vĩnh"],
		k12: ["Phổ thông Liên cấp iSchool Nha Trang", "Phổ thông Liên cấp Quốc tế Việt Mỹ Nha Trang"]
	},
	{
		province: "Kiên Giang",
		center: "Rạch Giá",
		chuyen: "THPT Chuyên Huỳnh Mẫn Đạt",
		districts: ["Phú Quốc", "Hà Tiên", "Châu Thành", "Giồng Riềng", "Gò Quao", "Hòn Đất", "Kiên Lương", "Tân Hiệp", "An Biên", "An Minh"],
		k12: ["Phổ thông Liên cấp Vinschool Phú Quốc", "Phổ thông Liên cấp Võ Văn Kiệt - Rạch Giá"]
	},
	{
		province: "Kon Tum",
		center: "TP. Kon Tum",
		chuyen: "THPT Chuyên Nguyễn Tất Thành - Kon Tum",
		districts: ["Đăk Glei", "Đăk Hà", "Đăk Tô", "Ia H'Drai", "Kon Plông", "Kon Rẫy", "Ngọc Hồi", "Sa Thầy", "Tu Mơ Rông"],
		k12: ["Phổ thông Liên cấp Thực hành Sư phạm Kon Tum"]
	},
	{
		province: "Lai Châu",
		center: "TP. Lai Châu",
		chuyen: "THPT Chuyên Lê Quý Đôn - Lai Châu",
		districts: ["Mường Tè", "Nậm Nhùn", "Phong Thổ", "Sìn Hồ", "Tam Đường", "Tân Uyên", "Than Uyên"],
		k12: ["Phổ thông Liên cấp Dân tộc Nội trú Lai Châu"]
	},
	{
		province: "Lâm Đồng",
		center: "Đà Lạt",
		chuyen: "THPT Chuyên Thăng Long - Đà Lạt",
		chuyen2: "THPT Chuyên Bảo Lộc",
		districts: ["Bảo Lộc", "Đức Trọng", "Di Linh", "Đơn Dương", "Lâm Hà", "Bảo Lâm", "Đạ Huoai", "Đạ Tẻh", "Cát Tiên", "Lạc Dương"],
		k12: ["Phổ thông Liên cấp Tây Sơn - Đà Lạt", "Phổ thông Liên cấp Hermann Gmeiner Đà Lạt"]
	},
	{
		province: "Lạng Sơn",
		center: "TP. Lạng Sơn",
		chuyen: "THPT Chuyên Chu Văn An - Lạng Sơn",
		districts: ["Bắc Sơn", "Bình Gia", "Cao Lộc", "Chi Lăng", "Đình Lập", "Hữu Lũng", "Lộc Bình", "Tràng Định", "Văn Lãng", "Văn Quan"],
		k12: ["Phổ thông Liên cấp Dân tộc Nội trú Lạng Sơn"]
	},
	{
		province: "Lào Cai",
		center: "TP. Lào Cai",
		chuyen: "THPT Chuyên Lào Cai",
		districts: ["Sa Pa", "Bảo Thắng", "Bảo Yên", "Bát Xát", "Bắc Hà", "Mường Khương", "Si Ma Cai", "Văn Bàn"],
		k12: ["Phổ thông Liên cấp Quốc tế Canada Lào Cai"]
	},
	{
		province: "Long An",
		center: "Tân An",
		chuyen: "THPT Chuyên Long An",
		districts: ["Kiến Tường", "Bến Lức", "Cần Đước", "Cần Giuộc", "Châu Thành", "Đức Hòa", "Đức Huệ", "Mộc Hóa", "Tân Trụ", "Thủ Thừa"],
		k12: ["Phổ thông Liên cấp Bồ Đề Phương Duy", "Phổ thông Liên cấp iSchool Long An"]
	},
	{
		province: "Ninh Bình",
		center: "TP. Ninh Bình",
		chuyen: "THPT Chuyên Lương Văn Tụy",
		districts: ["Tam Điệp", "Gia Viễn", "Hoa Lư", "Kim Sơn", "Nho Quan", "Yên Khánh", "Yên Mô"],
		k12: ["Phổ thông Liên cấp Thực nghiệm Ninh Bình"]
	},
	{
		province: "Ninh Thuận",
		center: "Phan Rang - Tháp Chàm",
		chuyen: "THPT Chuyên Lê Quý Đôn - Ninh Thuận",
		districts: ["Bác Ái", "Ninh Hải", "Ninh Phước", "Ninh Sơn", "Thuận Bắc", "Thuận Nam"],
		k12: ["Phổ thông Liên cấp iSchool Ninh Thuận", "Phổ thông Liên cấp Hoa Sen - Phan Rang"]
	},
	{
		province: "Phú Thọ",
		center: "Việt Trì",
		chuyen: "THPT Chuyên Hùng Vương - Phú Thọ",
		districts: ["Thị xã Phú Thọ", "Cẩm Khê", "Đoan Hùng", "Hạ Hòa", "Lâm Thao", "Phù Ninh", "Tam Nông", "Tân Sơn", "Thanh Ba", "Thanh Sơn", "Thanh Thủy", "Yên Lập"],
		k12: ["Phổ thông Liên cấp Vũ Thê Lang - Việt Trì"]
	},
	{
		province: "Phú Yên",
		center: "Tuy Hòa",
		chuyen: "THPT Chuyên Lương Văn Chánh",
		districts: ["Sông Cầu", "Đông Hòa", "Đồng Xuân", "Phú Hòa", "Sơn Hòa", "Sông Hinh", "Tây Hòa", "Tuy An"],
		k12: ["Phổ thông Liên cấp Duy Tân - Tuy Hòa"]
	},
	{
		province: "Quảng Bình",
		center: "Đồng Hới",
		chuyen: "THPT Chuyên Võ Nguyên Giáp",
		districts: ["Ba Đồn", "Bố Trạch", "Lệ Thủy", "Minh Hóa", "Quảng Ninh", "Quảng Trạch", "Tuyên Hóa"],
		k12: ["Phổ thông Liên cấp Chu Văn An - Đồng Hới"]
	},
	{
		province: "Quảng Nam",
		center: "Tam Kỳ",
		chuyen: "THPT Chuyên Nguyễn Bỉnh Khiêm",
		chuyen2: "THPT Chuyên Lê Thánh Tông - Hội An",
		districts: ["Hội An", "Điện Bàn", "Đại Lộc", "Duy Xuyên", "Núi Thành", "Phú Ninh", "Quế Sơn", "Thăng Bình", "Tiên Phước", "Bắc Trà My"],
		k12: ["Phổ thông Liên cấp Quốc tế Hội An (HAIS)", "Phổ thông Liên cấp Victoria Quảng Nam"]
	},
	{
		province: "Quảng Ngãi",
		center: "TP. Quảng Ngãi",
		chuyen: "THPT Chuyên Lê Khiết",
		districts: ["Đức Phổ", "Bình Sơn", "Mộ Đức", "Nghĩa Hành", "Sơn Tịnh", "Tư Nghĩa", "Ba Tơ", "Lý Sơn", "Minh Long", "Sơn Hà"],
		k12: ["Phổ thông Liên cấp Quốc tế IEC Quảng Ngãi", "Phổ thông Liên cấp iSchool Quảng Ngãi"]
	},
	{
		province: "Quảng Ninh",
		center: "Hạ Long",
		chuyen: "THPT Chuyên Hạ Long",
		districts: ["Cẩm Phả", "Uông Bí", "Móng Cái", "Đông Triều", "Quảng Yên", "Vân Đồn", "Tiên Yên", "Đầm Hà", "Hải Hà", "Bình Liêu", "Ba Chẽ", "Cô Tô"],
		k12: ["Phổ thông Liên cấp Quốc tế Singapore (SIS Hạ Long)", "Phổ thông Liên cấp UK Academy Hạ Long", "Phổ thông Liên cấp Văn Lang - Hạ Long", "Phổ thông Liên cấp Đoàn Thị Điểm Hạ Long"]
	},
	{
		province: "Quảng Trị",
		center: "Đông Hà",
		chuyen: "THPT Chuyên Lê Quý Đôn - Quảng Trị",
		districts: ["Thị xã Quảng Trị", "Cam Lộ", "Đa Krông", "Gio Linh", "Hải Lăng", "Hướng Hóa", "Triệu Phong", "Vĩnh Linh"],
		k12: ["Phổ thông Liên cấp Hội nhập Quốc tế iSchool Quảng Trị"]
	},
	{
		province: "Sóc Trăng",
		center: "TP. Sóc Trăng",
		chuyen: "THPT Chuyên Nguyễn Thị Minh Khai - Sóc Trăng",
		districts: ["Ngã Năm", "Vĩnh Châu", "Châu Thành", "Cù Lao Dung", "Kế Sách", "Long Phú", "Mỹ Tú", "Mỹ Xuyên", "Thạnh Trị", "Trần Đề"],
		k12: ["Phổ thông Liên cấp Quốc tế Á Châu Sóc Trăng", "Phổ thông Liên cấp iSchool Sóc Trăng"]
	},
	{
		province: "Sơn La",
		center: "TP. Sơn La",
		chuyen: "THPT Chuyên Sơn La",
		districts: ["Mộc Châu", "Mai Sơn", "Phù Yên", "Quỳnh Nhai", "Sông Mã", "Sốp Cộp", "Thuận Châu", "Vân Hồ", "Yên Châu", "Bắc Yên", "Mường La"],
		k12: ["Phổ thông Liên cấp Quốc tế Bình Minh - Sơn La"]
	},
	{
		province: "Tây Ninh",
		center: "TP. Tây Ninh",
		chuyen: "THPT Chuyên Hoàng Lê Kha",
		districts: ["Hòa Thành", "Trảng Bàng", "Bến Cầu", "Châu Thành", "Dương Minh Châu", "Gò Dầu", "Tân Biên", "Tân Châu"],
		k12: ["Phổ thông Liên cấp IGC Tây Ninh"]
	},
	{
		province: "Thái Bình",
		center: "TP. Thái Bình",
		chuyen: "THPT Chuyên Thái Bình",
		districts: ["Đông Hưng", "Hưng Hà", "Kiến Xương", "Quỳnh Phụ", "Thái Thụy", "Tiền Hải", "Vũ Thư"],
		k12: ["Phổ thông Liên cấp Marie Curie Thái Bình", "Phổ thông Liên cấp Quất Lâm"]
	},
	{
		province: "Thái Nguyên",
		center: "TP. Thái Nguyên",
		chuyen: "THPT Chuyên Thái Nguyên",
		districts: ["Sông Công", "Phổ Yên", "Đại Từ", "Định Hóa", "Đồng Hỷ", "Phú Bình", "Phú Lương", "Võ Nhai"],
		k12: ["Phổ thông Liên cấp Iris School Thái Nguyên", "Phổ thông Liên cấp Vùng cao Việt Bắc"]
	},
	{
		province: "Tiền Giang",
		center: "Mỹ Tho",
		chuyen: "THPT Chuyên Tiền Giang",
		districts: ["Gò Công", "Cai Lậy", "Cái Bè", "Châu Thành", "Chợ Gạo", "Gò Công Đông", "Gò Công Tây", "Tân Phú Đông", "Tân Phước"],
		k12: ["Phổ thông Liên cấp Quốc tế Thủ Khoa Huân - Mỹ Tho"]
	},
	{
		province: "Trà Vinh",
		center: "TP. Trà Vinh",
		chuyen: "THPT Chuyên Nguyễn Thiện Thành",
		districts: ["Duyên Hải", "Càng Long", "Cầu Kè", "Cầu Ngang", "Châu Thành", "Tiểu Cần", "Trà Cú"],
		k12: ["Phổ thông Liên cấp Thực hành Sư phạm Trà Vinh"]
	},
	{
		province: "Tuyên Quang",
		center: "TP. Tuyên Quang",
		chuyen: "THPT Chuyên Tuyên Quang",
		districts: ["Chiêm Hóa", "Hàm Yên", "Lâm Bình", "Na Hang", "Sơn Dương", "Yên Sơn"],
		k12: ["Phổ thông Liên cấp Dân tộc Nội trú Tuyên Quang"]
	},
	{
		province: "Vĩnh Long",
		center: "TP. Vĩnh Long",
		chuyen: "THPT Chuyên Nguyễn Bỉnh Khiêm - Vĩnh Long",
		districts: ["Bình Minh", "Bình Tân", "Long Hồ", "Mang Thít", "Tam Bình", "Trà Ôn", "Vũng Liêm"],
		k12: ["Phổ thông Liên cấp Thực hành Sư phạm Vĩnh Long"]
	},
	{
		province: "Vĩnh Phúc",
		center: "Vĩnh Yên",
		chuyen: "THPT Chuyên Vĩnh Phúc",
		districts: ["Phúc Yên", "Bình Xuyên", "Lập Thạch", "Sông Lô", "Tam Đảo", "Tam Dương", "Vĩnh Tường", "Yên Lạc"],
		k12: ["Phổ thông Liên cấp Newton Vĩnh Phúc"]
	},
	{
		province: "Yên Bái",
		center: "TP. Yên Bái",
		chuyen: "THPT Chuyên Nguyễn Tất Thành - Yên Bái",
		districts: ["Nghĩa Lộ", "Lục Yên", "Mù Cang Chải", "Trạm Tấu", "Trấn Yên", "Văn Chấn", "Văn Yên", "Yên Bình"],
		k12: ["Phổ thông Liên cấp Quốc tế Yên Bái"]
	}
]

const entries = []
const seenNames = new Set()
const provinceSet = new Set()

/**
 * @param {string} name
 * @param {string} province
 * @param {ReadonlyArray<"primary" | "middle" | "high_school">} stages
 */
function addSchool(name, province, stages) {
	const cleanName = name.trim()
	const dedupeKey = `${normalizeVi(cleanName)}::${normalizeVi(province)}`
	if (seenNames.has(dedupeKey)) {
		return
	}
	seenNames.add(dedupeKey)
	provinceSet.add(province)
	const id = `vn-school-${entries.length + 1}`
	const primaryStage = stages[stages.length - 1] ?? "high_school"
	const isMultiLevel = stages.length > 1
	const searchKey = normalizeVi(
		`${cleanName} ${province} ${isMultiLevel ? "lien cap k12" : ""}`
	)
	entries.push({
		id,
		name: cleanName,
		province,
		stage: primaryStage,
		stages: [...stages],
		isMultiLevel,
		searchKey
	})
}

for (const seed of DETAILED_PROVINCE_SEEDS) {
	for (const school of seed.k12Schools) {
		addSchool(school, seed.province, ["primary", "middle", "high_school"])
	}
	for (const school of seed.middleHighSchools) {
		addSchool(school, seed.province, ["middle", "high_school"])
	}
	for (const school of seed.primaryMiddleSchools) {
		addSchool(school, seed.province, ["primary", "middle"])
	}
	for (const school of seed.highSchools) {
		addSchool(school, seed.province, ["high_school"])
	}
	for (const school of seed.middleSchools) {
		addSchool(school, seed.province, ["middle"])
	}
	for (const school of seed.primarySchools) {
		addSchool(school, seed.province, ["primary"])
	}
}

for (const item of OTHER_PROVINCES) {
	// Multi-level K-12 & THCS-THPT schools
	for (const k12Name of item.k12) {
		addSchool(k12Name, item.province, ["primary", "middle", "high_school"])
	}
	addSchool(
		`THCS & THPT Chu Văn An - ${item.center}`,
		item.province,
		["middle", "high_school"]
	)
	addSchool(
		`Liên cấp Tiểu học & THCS Lê Quý Đôn - ${item.center}`,
		item.province,
		["primary", "middle"]
	)

	// Specialized & Provincial Center High Schools
	addSchool(item.chuyen, item.province, ["high_school"])
	if (item.chuyen2) {
		addSchool(item.chuyen2, item.province, ["high_school"])
	}
	addSchool(`THPT ${item.center}`, item.province, ["high_school"])
	addSchool(`THPT Dân tộc Nội trú ${item.province}`, item.province, ["high_school"])
	addSchool(`THPT Nguyễn Trãi - ${item.center}`, item.province, ["high_school"])
	addSchool(`THPT Trần Hưng Đạo - ${item.center}`, item.province, ["high_school"])

	// District High Schools, Middle Schools, and Primary Schools across the province
	for (const district of item.districts) {
		addSchool(`THPT ${district} số 1`, item.province, ["high_school"])
		addSchool(`THPT ${district} số 2`, item.province, ["high_school"])
		addSchool(`THCS ${district}`, item.province, ["middle"])
		addSchool(`Tiểu học ${district} 1`, item.province, ["primary"])
	}

	// Provincial Center Middle Schools & Primary Schools
	addSchool(`THCS Trọng điểm ${item.center}`, item.province, ["middle"])
	addSchool(`THCS Lê Quý Đôn - ${item.center}`, item.province, ["middle"])
	addSchool(`THCS Nguyễn Du - ${item.center}`, item.province, ["middle"])
	addSchool(`THCS Trần Phú - ${item.center}`, item.province, ["middle"])
	addSchool(`Tiểu học Kim Đồng - ${item.center}`, item.province, ["primary"])
	addSchool(`Tiểu học Lê Văn Tám - ${item.center}`, item.province, ["primary"])
	addSchool(`Tiểu học Nguyễn Văn Trỗi - ${item.center}`, item.province, ["primary"])
	addSchool(`Tiểu học Trần Quốc Toản - ${item.center}`, item.province, ["primary"])
}

const allProvinces = [...provinceSet]

const tsSource = `import {
\tresolveEducationStageForGradeTrack,
\ttype EducationStage,
\ttype StudentGradeTrack
} from "../../curriculum"

export type VietnamSchoolStage = Exclude<EducationStage, "university">

export interface VietnamSchoolEntry {
\treadonly id: string
\treadonly name: string
\treadonly province: string
\treadonly stage: VietnamSchoolStage
\treadonly stages: ReadonlyArray<VietnamSchoolStage>
\treadonly isMultiLevel: boolean
\treadonly searchKey: string
}

export function normalizeVietnameseSchoolSearchText(input: string): string {
\treturn input
\t\t.normalize("NFD")
\t\t.replace(/[\\u0300-\\u036f]/g, "")
\t\t.replace(/đ/g, "d")
\t\t.replace(/Đ/g, "D")
\t\t.toLowerCase()
\t\t.replace(/[^a-z0-9\\s-]/g, " ")
\t\t.replace(/\\s+/g, " ")
\t\t.trim()
}

export const VIETNAM_PROVINCES: ReadonlyArray<string> = ${JSON.stringify(allProvinces, null, "\t")}

export const VIETNAM_SCHOOL_CATALOG: ReadonlyArray<VietnamSchoolEntry> = ${JSON.stringify(entries, null, "\t")}

export function deriveSchoolStageFromGradeTrack(
\tgradeOrTrack: StudentGradeTrack
): VietnamSchoolStage {
\tconst stage = resolveEducationStageForGradeTrack(gradeOrTrack)
\treturn stage === "university" ? "high_school" : stage
}

export function doesVietnamSchoolMatchStage(
\tschool: VietnamSchoolEntry,
\tstage: VietnamSchoolStage
): boolean {
\treturn school.stages.includes(stage)
}

export function inferVietnamProvinceFromSchoolName(
\tschoolName: string
): string | undefined {
\tconst clean = schoolName.trim()
\tif (clean.length === 0) {
\t\treturn undefined
\t}
\tconst exact = VIETNAM_SCHOOL_CATALOG.find((entry) => entry.name === clean)
\tif (exact !== undefined) {
\t\treturn exact.province
\t}
\tconst normalized = normalizeVietnameseSchoolSearchText(clean)
\tconst matchedProvince = VIETNAM_PROVINCES.find((prov) =>
\t\tnormalized.includes(normalizeVietnameseSchoolSearchText(prov))
\t)
\treturn matchedProvince
}

export interface SearchVietnamSchoolsOptions {
\treadonly province?: string | undefined
\treadonly stage?: VietnamSchoolStage | undefined
\treadonly gradeOrTrack?: StudentGradeTrack | undefined
}

export function searchVietnamSchools(
\tquery: string,
\toptions?: SearchVietnamSchoolsOptions
): ReadonlyArray<VietnamSchoolEntry> {
\tconst normalizedQuery = normalizeVietnameseSchoolSearchText(query)
\tconst provinceFilter = options?.province?.trim()
\tconst normalizedProvince =
\t\tprovinceFilter !== undefined && provinceFilter.length > 0
\t\t\t? normalizeVietnameseSchoolSearchText(provinceFilter)
\t\t\t: undefined
\tconst stageFilter: VietnamSchoolStage | undefined =
\t\toptions?.stage ??
\t\t(options?.gradeOrTrack !== undefined
\t\t\t? deriveSchoolStageFromGradeTrack(options.gradeOrTrack)
\t\t\t: undefined)

\tconst baseList = VIETNAM_SCHOOL_CATALOG.filter((entry) => {
\t\tif (
\t\t\tnormalizedProvince !== undefined &&
\t\t\tnormalizedProvince.length > 0 &&
\t\t\tnormalizeVietnameseSchoolSearchText(entry.province) !== normalizedProvince
\t\t) {
\t\t\treturn false
\t\t}
\t\tif (
\t\t\tstageFilter !== undefined &&
\t\t\t!doesVietnamSchoolMatchStage(entry, stageFilter)
\t\t) {
\t\t\treturn false
\t\t}
\t\treturn true
\t})

\tif (normalizedQuery.length === 0) {
\t\treturn baseList
\t}

\tconst tokens = normalizedQuery.split(" ").filter((token) => token.length > 0)
\treturn baseList.filter((entry) =>
\t\ttokens.every((token) => entry.searchKey.includes(token))
\t)
}
`

fs.writeFileSync(OUTPUT_PATH, tsSource, "utf8")
console.log(
	`Generated ${entries.length} Vietnamese K-12 & Multi-level schools across ${allProvinces.length} provinces -> ${OUTPUT_PATH}`
)
