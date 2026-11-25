import {
	resolveEducationStageForGradeTrack,
	type EducationStage,
	type StudentGradeTrack
} from "../../curriculum"

export type VietnamSchoolStage = Exclude<EducationStage, "university">

export interface VietnamSchoolEntry {
	readonly id: string
	readonly name: string
	readonly province: string
	readonly stage: VietnamSchoolStage
	readonly stages: ReadonlyArray<VietnamSchoolStage>
	readonly isMultiLevel: boolean
	readonly searchKey: string
}

export function normalizeVietnameseSchoolSearchText(input: string): string {
	return input
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.replace(/đ/g, "d")
		.replace(/Đ/g, "D")
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, " ")
		.replace(/\s+/g, " ")
		.trim()
}

export const VIETNAM_PROVINCES: ReadonlyArray<string> = [
	"Hà Nội",
	"TP. Hồ Chí Minh",
	"Bắc Ninh",
	"Đà Nẵng",
	"Hải Phòng",
	"Cần Thơ",
	"Thừa Thiên Huế",
	"Nghệ An",
	"Thanh Hóa",
	"Nam Định",
	"An Giang",
	"Bà Rịa - Vũng Tàu",
	"Bắc Giang",
	"Bắc Kạn",
	"Bạc Liêu",
	"Bến Tre",
	"Bình Định",
	"Bình Dương",
	"Bình Phước",
	"Bình Thuận",
	"Cà Mau",
	"Cao Bằng",
	"Đắk Lắk",
	"Đắk Nông",
	"Điện Biên",
	"Đồng Nai",
	"Đồng Tháp",
	"Gia Lai",
	"Hà Giang",
	"Hà Nam",
	"Hà Tĩnh",
	"Hải Dương",
	"Hậu Giang",
	"Hòa Bình",
	"Hưng Yên",
	"Khánh Hòa",
	"Kiên Giang",
	"Kon Tum",
	"Lai Châu",
	"Lâm Đồng",
	"Lạng Sơn",
	"Lào Cai",
	"Long An",
	"Ninh Bình",
	"Ninh Thuận",
	"Phú Thọ",
	"Phú Yên",
	"Quảng Bình",
	"Quảng Nam",
	"Quảng Ngãi",
	"Quảng Ninh",
	"Quảng Trị",
	"Sóc Trăng",
	"Sơn La",
	"Tây Ninh",
	"Thái Bình",
	"Thái Nguyên",
	"Tiền Giang",
	"Trà Vinh",
	"Tuyên Quang",
	"Vĩnh Long",
	"Vĩnh Phúc",
	"Yên Bái"
]

export const VIETNAM_SCHOOL_CATALOG: ReadonlyArray<VietnamSchoolEntry> = [
	{
		"id": "vn-school-1",
		"name": "Phổ thông Liên cấp Nguyễn Siêu",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap nguyen sieu ha noi lien cap k12"
	},
	{
		"id": "vn-school-2",
		"name": "Phổ thông Liên cấp Marie Curie",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap marie curie ha noi lien cap k12"
	},
	{
		"id": "vn-school-3",
		"name": "Phổ thông Liên cấp Olympia",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap olympia ha noi lien cap k12"
	},
	{
		"id": "vn-school-4",
		"name": "Phổ thông Liên cấp Wellspring Hà Nội",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap wellspring ha noi ha noi lien cap k12"
	},
	{
		"id": "vn-school-5",
		"name": "Phổ thông Liên cấp Vinschool Times City",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vinschool times city ha noi lien cap k12"
	},
	{
		"id": "vn-school-6",
		"name": "Phổ thông Liên cấp Vinschool The Harmony",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vinschool the harmony ha noi lien cap k12"
	},
	{
		"id": "vn-school-7",
		"name": "Phổ thông Liên cấp Vinschool Ocean Park",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vinschool ocean park ha noi lien cap k12"
	},
	{
		"id": "vn-school-8",
		"name": "Phổ thông Liên cấp Vinschool Smart City",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vinschool smart city ha noi lien cap k12"
	},
	{
		"id": "vn-school-9",
		"name": "Phổ thông Liên cấp Vinschool Metropolis",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vinschool metropolis ha noi lien cap k12"
	},
	{
		"id": "vn-school-10",
		"name": "Phổ thông Liên cấp Dewey Schools Tây Hồ Tây",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap dewey schools tay ho tay ha noi lien cap k12"
	},
	{
		"id": "vn-school-11",
		"name": "Phổ thông Liên cấp TH School Chùa Bộc",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap th school chua boc ha noi lien cap k12"
	},
	{
		"id": "vn-school-12",
		"name": "Phổ thông Liên cấp Phenikaa School",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap phenikaa school ha noi lien cap k12"
	},
	{
		"id": "vn-school-13",
		"name": "Phổ thông Liên cấp Khoa học Giáo dục (Thực nghiệm KHGD)",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap khoa hoc giao duc thuc nghiem khgd ha noi lien cap k12"
	},
	{
		"id": "vn-school-14",
		"name": "Phổ thông Liên cấp Thực nghiệm Liễu Giai",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap thuc nghiem lieu giai ha noi lien cap k12"
	},
	{
		"id": "vn-school-15",
		"name": "Phổ thông Liên cấp Newton",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap newton ha noi lien cap k12"
	},
	{
		"id": "vn-school-16",
		"name": "Phổ thông Liên cấp Alfred Nobel",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap alfred nobel ha noi lien cap k12"
	},
	{
		"id": "vn-school-17",
		"name": "Phổ thông Liên cấp Đa Trí Tuệ (MIS)",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap da tri tue mis ha noi lien cap k12"
	},
	{
		"id": "vn-school-18",
		"name": "Phổ thông Liên cấp FPT Bắc Từ Liêm",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap fpt bac tu liem ha noi lien cap k12"
	},
	{
		"id": "vn-school-19",
		"name": "Phổ thông Liên cấp Quốc tế Việt Úc (VAS Hà Nội)",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te viet uc vas ha noi ha noi lien cap k12"
	},
	{
		"id": "vn-school-20",
		"name": "Phổ thông Liên cấp True North",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap true north ha noi lien cap k12"
	},
	{
		"id": "vn-school-21",
		"name": "THPT Chuyên Hà Nội - Amsterdam (Hệ THCS & THPT)",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thpt chuyen ha noi - amsterdam he thcs thpt ha noi lien cap k12"
	},
	{
		"id": "vn-school-22",
		"name": "THCS & THPT Nguyễn Tất Thành",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt nguyen tat thanh ha noi lien cap k12"
	},
	{
		"id": "vn-school-23",
		"name": "THCS & THPT Lương Thế Vinh - Cơ sở Tân Triều",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt luong the vinh - co so tan trieu ha noi lien cap k12"
	},
	{
		"id": "vn-school-24",
		"name": "THCS & THPT Lương Thế Vinh - Cơ sở Cầu Giấy",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt luong the vinh - co so cau giay ha noi lien cap k12"
	},
	{
		"id": "vn-school-25",
		"name": "THCS & THPT Lomonoxop",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt lomonoxop ha noi lien cap k12"
	},
	{
		"id": "vn-school-26",
		"name": "THCS & THPT Tạ Quang Bửu",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt ta quang buu ha noi lien cap k12"
	},
	{
		"id": "vn-school-27",
		"name": "THCS & THPT Trần Quốc Tuấn",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt tran quoc tuan ha noi lien cap k12"
	},
	{
		"id": "vn-school-28",
		"name": "THCS & THPT Khương Hạ",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt khuong ha ha noi lien cap k12"
	},
	{
		"id": "vn-school-29",
		"name": "Liên cấp Tiểu học & THCS Ngôi Sao Hà Nội",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs ngoi sao ha noi ha noi lien cap k12"
	},
	{
		"id": "vn-school-30",
		"name": "Liên cấp Tiểu học & THCS Ngôi Sao Hoàng Mai",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs ngoi sao hoang mai ha noi lien cap k12"
	},
	{
		"id": "vn-school-31",
		"name": "Liên cấp Tiểu học & THCS Archimedes Academy",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs archimedes academy ha noi lien cap k12"
	},
	{
		"id": "vn-school-32",
		"name": "Liên cấp Tiểu học & THCS Đoàn Thị Điểm",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs doan thi diem ha noi lien cap k12"
	},
	{
		"id": "vn-school-33",
		"name": "Liên cấp Tiểu học & THCS Pascal",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs pascal ha noi lien cap k12"
	},
	{
		"id": "vn-school-34",
		"name": "Liên cấp Tiểu học & THCS Victoria Thăng Long",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs victoria thang long ha noi lien cap k12"
	},
	{
		"id": "vn-school-35",
		"name": "Liên cấp Tiểu học & THCS Xanh Tuệ Đức",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs xanh tue duc ha noi lien cap k12"
	},
	{
		"id": "vn-school-36",
		"name": "THPT Chuyên Hà Nội - Amsterdam",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen ha noi - amsterdam ha noi"
	},
	{
		"id": "vn-school-37",
		"name": "THPT Chuyên Khoa học Tự nhiên",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen khoa hoc tu nhien ha noi"
	},
	{
		"id": "vn-school-38",
		"name": "THPT Chuyên Đại học Sư phạm",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen dai hoc su pham ha noi"
	},
	{
		"id": "vn-school-39",
		"name": "THPT Chuyên Ngoại ngữ",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen ngoai ngu ha noi"
	},
	{
		"id": "vn-school-40",
		"name": "THPT Chuyên Khoa học Xã hội và Nhân văn",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen khoa hoc xa hoi va nhan van ha noi"
	},
	{
		"id": "vn-school-41",
		"name": "THPT Chuyên Nguyễn Huệ",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen nguyen hue ha noi"
	},
	{
		"id": "vn-school-42",
		"name": "THPT Sơn Tây",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt son tay ha noi"
	},
	{
		"id": "vn-school-43",
		"name": "THPT Chu Văn An",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chu van an ha noi"
	},
	{
		"id": "vn-school-44",
		"name": "THPT Kim Liên",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kim lien ha noi"
	},
	{
		"id": "vn-school-45",
		"name": "THPT Thăng Long",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thang long ha noi"
	},
	{
		"id": "vn-school-46",
		"name": "THPT Việt Đức",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt viet duc ha noi"
	},
	{
		"id": "vn-school-47",
		"name": "THPT Phan Đình Phùng",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phan dinh phung ha noi"
	},
	{
		"id": "vn-school-48",
		"name": "THPT Yên Hòa",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen hoa ha noi"
	},
	{
		"id": "vn-school-49",
		"name": "THPT Cầu Giấy",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cau giay ha noi"
	},
	{
		"id": "vn-school-50",
		"name": "THPT Nhân Chính",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nhan chinh ha noi"
	},
	{
		"id": "vn-school-51",
		"name": "THPT Lê Quý Đôn - Đống Đa",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt le quy don - dong da ha noi"
	},
	{
		"id": "vn-school-52",
		"name": "THPT Lê Quý Đôn - Hà Đông",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt le quy don - ha dong ha noi"
	},
	{
		"id": "vn-school-53",
		"name": "THPT Trần Phú - Hoàn Kiếm",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran phu - hoan kiem ha noi"
	},
	{
		"id": "vn-school-54",
		"name": "THPT Nguyễn Gia Thiều",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen gia thieu ha noi"
	},
	{
		"id": "vn-school-55",
		"name": "THPT Nguyễn Thị Minh Khai - Bắc Từ Liêm",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen thi minh khai - bac tu liem ha noi"
	},
	{
		"id": "vn-school-56",
		"name": "THPT Xuân Đỉnh",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt xuan dinh ha noi"
	},
	{
		"id": "vn-school-57",
		"name": "THPT Phạm Hồng Thái",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt pham hong thai ha noi"
	},
	{
		"id": "vn-school-58",
		"name": "THPT Tây Hồ",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tay ho ha noi"
	},
	{
		"id": "vn-school-59",
		"name": "THPT Trần Nhân Tông",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran nhan tong ha noi"
	},
	{
		"id": "vn-school-60",
		"name": "THPT Đoàn Kết - Hai Bà Trưng",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt doan ket - hai ba trung ha noi"
	},
	{
		"id": "vn-school-61",
		"name": "THPT Trương Định - Hoàng Mai",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt truong dinh - hoang mai ha noi"
	},
	{
		"id": "vn-school-62",
		"name": "THPT Hoàng Văn Thụ - Hoàng Mai",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoang van thu - hoang mai ha noi"
	},
	{
		"id": "vn-school-63",
		"name": "THPT Việt Nam - Ba Lan",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt viet nam - ba lan ha noi"
	},
	{
		"id": "vn-school-64",
		"name": "THPT Ngọc Hồi",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ngoc hoi ha noi"
	},
	{
		"id": "vn-school-65",
		"name": "THPT Quang Trung - Đống Đa",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quang trung - dong da ha noi"
	},
	{
		"id": "vn-school-66",
		"name": "THPT Quang Trung - Hà Đông",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quang trung - ha dong ha noi"
	},
	{
		"id": "vn-school-67",
		"name": "THPT Đống Đa",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong da ha noi"
	},
	{
		"id": "vn-school-68",
		"name": "THPT Mỹ Đình",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt my dinh ha noi"
	},
	{
		"id": "vn-school-69",
		"name": "THPT Trung Văn",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trung van ha noi"
	},
	{
		"id": "vn-school-70",
		"name": "THPT Cao Bá Quát - Gia Lâm",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cao ba quat - gia lam ha noi"
	},
	{
		"id": "vn-school-71",
		"name": "THPT Dương Xá",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duong xa ha noi"
	},
	{
		"id": "vn-school-72",
		"name": "THPT Liên Hà - Đông Anh",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lien ha - dong anh ha noi"
	},
	{
		"id": "vn-school-73",
		"name": "THPT Cổ Loa",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt co loa ha noi"
	},
	{
		"id": "vn-school-74",
		"name": "THPT Đông Anh",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong anh ha noi"
	},
	{
		"id": "vn-school-75",
		"name": "THPT Sóc Sơn",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt soc son ha noi"
	},
	{
		"id": "vn-school-76",
		"name": "THPT Mê Linh",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt me linh ha noi"
	},
	{
		"id": "vn-school-77",
		"name": "THPT Đan Phượng",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan phuong ha noi"
	},
	{
		"id": "vn-school-78",
		"name": "THPT Hoài Đức A",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoai duc a ha noi"
	},
	{
		"id": "vn-school-79",
		"name": "THPT Hoài Đức B",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoai duc b ha noi"
	},
	{
		"id": "vn-school-80",
		"name": "THPT Thạch Thất",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thach that ha noi"
	},
	{
		"id": "vn-school-81",
		"name": "THPT Quốc Oai",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quoc oai ha noi"
	},
	{
		"id": "vn-school-82",
		"name": "THPT Chương Mỹ A",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuong my a ha noi"
	},
	{
		"id": "vn-school-83",
		"name": "THPT Thanh Oai A",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh oai a ha noi"
	},
	{
		"id": "vn-school-84",
		"name": "THPT Thường Tín",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuong tin ha noi"
	},
	{
		"id": "vn-school-85",
		"name": "THPT Phú Xuyên A",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu xuyen a ha noi"
	},
	{
		"id": "vn-school-86",
		"name": "THPT Ứng Hòa A",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ung hoa a ha noi"
	},
	{
		"id": "vn-school-87",
		"name": "THPT Mỹ Đức A",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt my duc a ha noi"
	},
	{
		"id": "vn-school-88",
		"name": "THPT Ba Vì",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ba vi ha noi"
	},
	{
		"id": "vn-school-89",
		"name": "THPT FPT Hòa Lạc",
		"province": "Hà Nội",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt fpt hoa lac ha noi"
	},
	{
		"id": "vn-school-90",
		"name": "THCS Cầu Giấy",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cau giay ha noi"
	},
	{
		"id": "vn-school-91",
		"name": "THCS Ngoại ngữ - ĐHQGHN",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ngoai ngu - dhqghn ha noi"
	},
	{
		"id": "vn-school-92",
		"name": "THCS Giảng Võ",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs giang vo ha noi"
	},
	{
		"id": "vn-school-93",
		"name": "THCS Nguyễn Trường Tộ",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen truong to ha noi"
	},
	{
		"id": "vn-school-94",
		"name": "THCS Trưng Vương - Hoàn Kiếm",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trung vuong - hoan kiem ha noi"
	},
	{
		"id": "vn-school-95",
		"name": "THCS Ngô Sĩ Liên - Hoàn Kiếm",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ngo si lien - hoan kiem ha noi"
	},
	{
		"id": "vn-school-96",
		"name": "THCS Chu Văn An - Tây Hồ",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chu van an - tay ho ha noi"
	},
	{
		"id": "vn-school-97",
		"name": "THCS Lê Lợi - Hà Đông",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le loi - ha dong ha noi"
	},
	{
		"id": "vn-school-98",
		"name": "THCS Văn Quán",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs van quan ha noi"
	},
	{
		"id": "vn-school-99",
		"name": "THCS Dịch Vọng",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dich vong ha noi"
	},
	{
		"id": "vn-school-100",
		"name": "THCS Nghĩa Tân",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nghia tan ha noi"
	},
	{
		"id": "vn-school-101",
		"name": "THCS Mai Dịch",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs mai dich ha noi"
	},
	{
		"id": "vn-school-102",
		"name": "THCS Lê Quý Đôn - Cầu Giấy",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - cau giay ha noi"
	},
	{
		"id": "vn-school-103",
		"name": "THCS Đống Đa",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dong da ha noi"
	},
	{
		"id": "vn-school-104",
		"name": "THCS Bế Văn Đàn",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs be van dan ha noi"
	},
	{
		"id": "vn-school-105",
		"name": "THCS Thái Thịnh",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thai thinh ha noi"
	},
	{
		"id": "vn-school-106",
		"name": "THCS Ba Đình",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ba dinh ha noi"
	},
	{
		"id": "vn-school-107",
		"name": "THCS Thăng Long - Ba Đình",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thang long - ba dinh ha noi"
	},
	{
		"id": "vn-school-108",
		"name": "THCS Phan Chu Trinh",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phan chu trinh ha noi"
	},
	{
		"id": "vn-school-109",
		"name": "THCS Thành Công",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thanh cong ha noi"
	},
	{
		"id": "vn-school-110",
		"name": "THCS Ngô Gia Tự - Hai Bà Trưng",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ngo gia tu - hai ba trung ha noi"
	},
	{
		"id": "vn-school-111",
		"name": "THCS Quỳnh Mai",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs quynh mai ha noi"
	},
	{
		"id": "vn-school-112",
		"name": "THCS Tân Mai",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan mai ha noi"
	},
	{
		"id": "vn-school-113",
		"name": "THCS Ái Mộ",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ai mo ha noi"
	},
	{
		"id": "vn-school-114",
		"name": "THCS Gia Thụy",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs gia thuy ha noi"
	},
	{
		"id": "vn-school-115",
		"name": "THCS Nam Từ Liêm",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nam tu liem ha noi"
	},
	{
		"id": "vn-school-116",
		"name": "THCS Phú Diễn",
		"province": "Hà Nội",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu dien ha noi"
	},
	{
		"id": "vn-school-117",
		"name": "Tiểu học Kim Liên",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim lien ha noi"
	},
	{
		"id": "vn-school-118",
		"name": "Tiểu học Dịch Vọng A",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dich vong a ha noi"
	},
	{
		"id": "vn-school-119",
		"name": "Tiểu học Dịch Vọng B",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dich vong b ha noi"
	},
	{
		"id": "vn-school-120",
		"name": "Tiểu học Nghĩa Tân",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nghia tan ha noi"
	},
	{
		"id": "vn-school-121",
		"name": "Tiểu học Nam Thành Công",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nam thanh cong ha noi"
	},
	{
		"id": "vn-school-122",
		"name": "Tiểu học Thành Công A",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thanh cong a ha noi"
	},
	{
		"id": "vn-school-123",
		"name": "Tiểu học Chu Văn An - Tây Hồ",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chu van an - tay ho ha noi"
	},
	{
		"id": "vn-school-124",
		"name": "Tiểu học Trưng Vương - Hoàn Kiếm",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc trung vuong - hoan kiem ha noi"
	},
	{
		"id": "vn-school-125",
		"name": "Tiểu học Trần Quốc Toản - Hoàn Kiếm",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - hoan kiem ha noi"
	},
	{
		"id": "vn-school-126",
		"name": "Tiểu học Thăng Long - Hoàn Kiếm",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thang long - hoan kiem ha noi"
	},
	{
		"id": "vn-school-127",
		"name": "Tiểu học Ba Đình",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ba dinh ha noi"
	},
	{
		"id": "vn-school-128",
		"name": "Tiểu học Hoàng Diệu",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hoang dieu ha noi"
	},
	{
		"id": "vn-school-129",
		"name": "Tiểu học Phan Chu Trinh",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phan chu trinh ha noi"
	},
	{
		"id": "vn-school-130",
		"name": "Tiểu học Khương Mai",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc khuong mai ha noi"
	},
	{
		"id": "vn-school-131",
		"name": "Tiểu học Đặng Trần Côn",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dang tran con ha noi"
	},
	{
		"id": "vn-school-132",
		"name": "Tiểu học Lê Văn Tám - Hai Bà Trưng",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - hai ba trung ha noi"
	},
	{
		"id": "vn-school-133",
		"name": "Tiểu học Nguyễn Du - Hà Đông",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen du - ha dong ha noi"
	},
	{
		"id": "vn-school-134",
		"name": "Tiểu học Văn Yên",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc van yen ha noi"
	},
	{
		"id": "vn-school-135",
		"name": "Tiểu học Ngọc Lâm",
		"province": "Hà Nội",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ngoc lam ha noi"
	},
	{
		"id": "vn-school-136",
		"name": "Phổ thông Liên cấp Vinschool Central Park",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vinschool central park tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-137",
		"name": "Phổ thông Liên cấp Vinschool Golden River",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vinschool golden river tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-138",
		"name": "Phổ thông Liên cấp Vinschool Grand Park",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vinschool grand park tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-139",
		"name": "Phổ thông Liên cấp Quốc tế Việt Úc (VAS TP.HCM)",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te viet uc vas tp hcm tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-140",
		"name": "Phổ thông Liên cấp Wellspring Saigon",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap wellspring saigon tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-141",
		"name": "Phổ thông Liên cấp Quốc tế Á Châu (Asian School)",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te a chau asian school tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-142",
		"name": "Phổ thông Liên cấp Tây Úc (WASS)",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap tay uc wass tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-143",
		"name": "Phổ thông Liên cấp Nam Sài Gòn",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap nam sai gon tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-144",
		"name": "Phổ thông Liên cấp Hoàng Gia (Royal School)",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap hoang gia royal school tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-145",
		"name": "Phổ thông Liên cấp EMASI Nam Long",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap emasi nam long tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-146",
		"name": "Phổ thông Liên cấp EMASI Vạn Phúc",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap emasi van phuc tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-147",
		"name": "Phổ thông Liên cấp Ngô Thời Nhiệm",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap ngo thoi nhiem tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-148",
		"name": "Phổ thông Liên cấp Trương Vĩnh Ký",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap truong vinh ky tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-149",
		"name": "THCS & THPT Trần Đại Nghĩa",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt tran dai nghia tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-150",
		"name": "THCS & THPT Đinh Thiện Lý (Lawrence S. Ting)",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt dinh thien ly lawrence s ting tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-151",
		"name": "THCS & THPT Lương Thế Vinh - Quận 1",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt luong the vinh - quan 1 tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-152",
		"name": "THCS & THPT Nguyễn Khuyến - TP.HCM",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt nguyen khuyen - tp hcm tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-153",
		"name": "THCS & THPT Trí Đức",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt tri duc tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-154",
		"name": "THCS & THPT Nguyễn Bỉnh Khiêm - TP.HCM",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt nguyen binh khiem - tp hcm tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-155",
		"name": "THCS & THPT Đào Duy Anh",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt dao duy anh tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-156",
		"name": "Liên cấp Tiểu học & THCS Tuệ Đức (Pathway)",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs tue duc pathway tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-157",
		"name": "Liên cấp Tiểu học & THCS ICS",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs ics tp ho chi minh lien cap k12"
	},
	{
		"id": "vn-school-158",
		"name": "Phổ thông Năng khiếu - ĐHQG TP.HCM",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "pho thong nang khieu - dhqg tp hcm tp ho chi minh"
	},
	{
		"id": "vn-school-159",
		"name": "THPT Chuyên Lê Hồng Phong",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen le hong phong tp ho chi minh"
	},
	{
		"id": "vn-school-160",
		"name": "THPT Chuyên Trần Đại Nghĩa",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen tran dai nghia tp ho chi minh"
	},
	{
		"id": "vn-school-161",
		"name": "THPT Nguyễn Thượng Hiền",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen thuong hien tp ho chi minh"
	},
	{
		"id": "vn-school-162",
		"name": "THPT Gia Định",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt gia dinh tp ho chi minh"
	},
	{
		"id": "vn-school-163",
		"name": "THPT Nguyễn Thị Minh Khai",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen thi minh khai tp ho chi minh"
	},
	{
		"id": "vn-school-164",
		"name": "THPT Bùi Thị Xuân",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bui thi xuan tp ho chi minh"
	},
	{
		"id": "vn-school-165",
		"name": "THPT Lê Quý Đôn - Quận 3",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt le quy don - quan 3 tp ho chi minh"
	},
	{
		"id": "vn-school-166",
		"name": "THPT Marie Curie - Quận 3",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt marie curie - quan 3 tp ho chi minh"
	},
	{
		"id": "vn-school-167",
		"name": "THPT Mạc Đĩnh Chi",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mac dinh chi tp ho chi minh"
	},
	{
		"id": "vn-school-168",
		"name": "THPT Nguyễn Hữu Huân",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen huu huan tp ho chi minh"
	},
	{
		"id": "vn-school-169",
		"name": "THPT Phú Nhuận",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu nhuan tp ho chi minh"
	},
	{
		"id": "vn-school-170",
		"name": "THPT Trần Phú - Tân Phú",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran phu - tan phu tp ho chi minh"
	},
	{
		"id": "vn-school-171",
		"name": "THPT Nguyễn Công Trứ",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen cong tru tp ho chi minh"
	},
	{
		"id": "vn-school-172",
		"name": "THPT Hùng Vương - Quận 5",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hung vuong - quan 5 tp ho chi minh"
	},
	{
		"id": "vn-school-173",
		"name": "THPT Thực hành Đại học Sư phạm TP.HCM",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuc hanh dai hoc su pham tp hcm tp ho chi minh"
	},
	{
		"id": "vn-school-174",
		"name": "THPT Trung học Thực hành Sài Gòn",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trung hoc thuc hanh sai gon tp ho chi minh"
	},
	{
		"id": "vn-school-175",
		"name": "THPT Trung Phú",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trung phu tp ho chi minh"
	},
	{
		"id": "vn-school-176",
		"name": "THPT Nguyễn Hữu Cầu",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen huu cau tp ho chi minh"
	},
	{
		"id": "vn-school-177",
		"name": "THPT Nguyễn Du - Quận 10",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen du - quan 10 tp ho chi minh"
	},
	{
		"id": "vn-school-178",
		"name": "THPT Trưng Vương - Quận 1",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trung vuong - quan 1 tp ho chi minh"
	},
	{
		"id": "vn-school-179",
		"name": "THPT Lương Văn Can",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt luong van can tp ho chi minh"
	},
	{
		"id": "vn-school-180",
		"name": "THPT Võ Thị Sáu",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vo thi sau tp ho chi minh"
	},
	{
		"id": "vn-school-181",
		"name": "THPT Hoàng Hoa Thám - Bình Thạnh",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoang hoa tham - binh thanh tp ho chi minh"
	},
	{
		"id": "vn-school-182",
		"name": "THPT Thanh Đa",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh da tp ho chi minh"
	},
	{
		"id": "vn-school-183",
		"name": "THPT Gò Vấp",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt go vap tp ho chi minh"
	},
	{
		"id": "vn-school-184",
		"name": "THPT Nguyễn Khuyến - Quận 10",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen khuyen - quan 10 tp ho chi minh"
	},
	{
		"id": "vn-school-185",
		"name": "THPT Trần Khai Nguyên",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran khai nguyen tp ho chi minh"
	},
	{
		"id": "vn-school-186",
		"name": "THPT Nguyễn Chí Thanh",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen chi thanh tp ho chi minh"
	},
	{
		"id": "vn-school-187",
		"name": "THPT Tây Thạnh",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tay thanh tp ho chi minh"
	},
	{
		"id": "vn-school-188",
		"name": "THPT Thủ Đức",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thu duc tp ho chi minh"
	},
	{
		"id": "vn-school-189",
		"name": "THPT Hiệp Bình",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hiep binh tp ho chi minh"
	},
	{
		"id": "vn-school-190",
		"name": "THPT Nguyễn Hữu Tiến",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen huu tien tp ho chi minh"
	},
	{
		"id": "vn-school-191",
		"name": "THPT Củ Chi",
		"province": "TP. Hồ Chí Minh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cu chi tp ho chi minh"
	},
	{
		"id": "vn-school-192",
		"name": "THCS Nguyễn Du - Quận 1",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - quan 1 tp ho chi minh"
	},
	{
		"id": "vn-school-193",
		"name": "THCS Trần Văn Ơn - Quận 1",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran van on - quan 1 tp ho chi minh"
	},
	{
		"id": "vn-school-194",
		"name": "THCS Võ Trường Toản - Quận 1",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vo truong toan - quan 1 tp ho chi minh"
	},
	{
		"id": "vn-school-195",
		"name": "THCS Lê Quý Đôn - Quận 3",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - quan 3 tp ho chi minh"
	},
	{
		"id": "vn-school-196",
		"name": "THCS Colette",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs colette tp ho chi minh"
	},
	{
		"id": "vn-school-197",
		"name": "THCS Hai Bà Trưng - Quận 3",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hai ba trung - quan 3 tp ho chi minh"
	},
	{
		"id": "vn-school-198",
		"name": "THCS Hồng Bàng - Quận 5",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hong bang - quan 5 tp ho chi minh"
	},
	{
		"id": "vn-school-199",
		"name": "THCS Kim Đồng - Quận 5",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kim dong - quan 5 tp ho chi minh"
	},
	{
		"id": "vn-school-200",
		"name": "THCS Nguyễn Văn Tố - Quận 10",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen van to - quan 10 tp ho chi minh"
	},
	{
		"id": "vn-school-201",
		"name": "THCS Nguyễn Gia Thiều - Tân Bình",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen gia thieu - tan binh tp ho chi minh"
	},
	{
		"id": "vn-school-202",
		"name": "THCS Hoa Lư - TP. Thủ Đức",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hoa lu - tp thu duc tp ho chi minh"
	},
	{
		"id": "vn-school-203",
		"name": "THCS Bình Thọ - TP. Thủ Đức",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs binh tho - tp thu duc tp ho chi minh"
	},
	{
		"id": "vn-school-204",
		"name": "THCS Lê Văn Tám - Bình Thạnh",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le van tam - binh thanh tp ho chi minh"
	},
	{
		"id": "vn-school-205",
		"name": "THCS Hà Huy Tập - Bình Thạnh",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ha huy tap - binh thanh tp ho chi minh"
	},
	{
		"id": "vn-school-206",
		"name": "THCS Đoàn Thị Điểm - Quận 3",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs doan thi diem - quan 3 tp ho chi minh"
	},
	{
		"id": "vn-school-207",
		"name": "THCS Cầu Kiệu - Phú Nhuận",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cau kieu - phu nhuan tp ho chi minh"
	},
	{
		"id": "vn-school-208",
		"name": "THCS Nguyễn Hữu Thọ - Quận 7",
		"province": "TP. Hồ Chí Minh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen huu tho - quan 7 tp ho chi minh"
	},
	{
		"id": "vn-school-209",
		"name": "Tiểu học Nguyễn Bỉnh Khiêm - Quận 1",
		"province": "TP. Hồ Chí Minh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen binh khiem - quan 1 tp ho chi minh"
	},
	{
		"id": "vn-school-210",
		"name": "Tiểu học Đinh Tiên Hoàng - Quận 1",
		"province": "TP. Hồ Chí Minh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dinh tien hoang - quan 1 tp ho chi minh"
	},
	{
		"id": "vn-school-211",
		"name": "Tiểu học Hòa Bình - Quận 1",
		"province": "TP. Hồ Chí Minh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hoa binh - quan 1 tp ho chi minh"
	},
	{
		"id": "vn-school-212",
		"name": "Tiểu học Lương Thế Vinh - Quận 1",
		"province": "TP. Hồ Chí Minh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc luong the vinh - quan 1 tp ho chi minh"
	},
	{
		"id": "vn-school-213",
		"name": "Tiểu học Lê Ngọc Hân - Quận 1",
		"province": "TP. Hồ Chí Minh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le ngoc han - quan 1 tp ho chi minh"
	},
	{
		"id": "vn-school-214",
		"name": "Tiểu học Kỳ Đồng - Quận 3",
		"province": "TP. Hồ Chí Minh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ky dong - quan 3 tp ho chi minh"
	},
	{
		"id": "vn-school-215",
		"name": "Tiểu học Nguyễn Thái Sơn - Quận 3",
		"province": "TP. Hồ Chí Minh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen thai son - quan 3 tp ho chi minh"
	},
	{
		"id": "vn-school-216",
		"name": "Tiểu học Chính Nghĩa - Quận 5",
		"province": "TP. Hồ Chí Minh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chinh nghia - quan 5 tp ho chi minh"
	},
	{
		"id": "vn-school-217",
		"name": "Tiểu học Bàu Sen - Quận 5",
		"province": "TP. Hồ Chí Minh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bau sen - quan 5 tp ho chi minh"
	},
	{
		"id": "vn-school-218",
		"name": "Tiểu học Nguyễn Thượng Hiền - Gò Vấp",
		"province": "TP. Hồ Chí Minh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen thuong hien - go vap tp ho chi minh"
	},
	{
		"id": "vn-school-219",
		"name": "Tiểu học Lê Văn Sỹ - Tân Bình",
		"province": "TP. Hồ Chí Minh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van sy - tan binh tp ho chi minh"
	},
	{
		"id": "vn-school-220",
		"name": "Tiểu học Võ Thị Sáu - Quận 7",
		"province": "TP. Hồ Chí Minh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vo thi sau - quan 7 tp ho chi minh"
	},
	{
		"id": "vn-school-221",
		"name": "Phổ thông Liên cấp FPT Bắc Ninh",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap fpt bac ninh bac ninh lien cap k12"
	},
	{
		"id": "vn-school-222",
		"name": "Phổ thông Liên cấp Quốc tế Him Lam Bắc Ninh",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te him lam bac ninh bac ninh lien cap k12"
	},
	{
		"id": "vn-school-223",
		"name": "Phổ thông Liên cấp Kinh Bắc",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap kinh bac bac ninh lien cap k12"
	},
	{
		"id": "vn-school-224",
		"name": "THCS & THPT Lương Thế Vinh - Bắc Ninh",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt luong the vinh - bac ninh bac ninh lien cap k12"
	},
	{
		"id": "vn-school-225",
		"name": "Liên cấp Tiểu học & THCS Trần Quốc Toản - TP. Bắc Ninh",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs tran quoc toan - tp bac ninh bac ninh lien cap k12"
	},
	{
		"id": "vn-school-226",
		"name": "THPT Chuyên Bắc Ninh",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen bac ninh bac ninh"
	},
	{
		"id": "vn-school-227",
		"name": "THPT Hàn Thuyên",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt han thuyen bac ninh"
	},
	{
		"id": "vn-school-228",
		"name": "THPT Lý Thái Tổ",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ly thai to bac ninh"
	},
	{
		"id": "vn-school-229",
		"name": "THPT Hoàng Quốc Việt",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoang quoc viet bac ninh"
	},
	{
		"id": "vn-school-230",
		"name": "THPT Nguyễn Đăng Đạo",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen dang dao bac ninh"
	},
	{
		"id": "vn-school-231",
		"name": "THPT Thuận Thành số 1",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuan thanh so 1 bac ninh"
	},
	{
		"id": "vn-school-232",
		"name": "THPT Thuận Thành số 2",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuan thanh so 2 bac ninh"
	},
	{
		"id": "vn-school-233",
		"name": "THPT Thuận Thành số 3",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuan thanh so 3 bac ninh"
	},
	{
		"id": "vn-school-234",
		"name": "THPT Quế Võ số 1",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt que vo so 1 bac ninh"
	},
	{
		"id": "vn-school-235",
		"name": "THPT Quế Võ số 2",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt que vo so 2 bac ninh"
	},
	{
		"id": "vn-school-236",
		"name": "THPT Quế Võ số 3",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt que vo so 3 bac ninh"
	},
	{
		"id": "vn-school-237",
		"name": "THPT Tiên Du số 1",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tien du so 1 bac ninh"
	},
	{
		"id": "vn-school-238",
		"name": "THPT Lý Thường Kiệt - Từ Sơn",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ly thuong kiet - tu son bac ninh"
	},
	{
		"id": "vn-school-239",
		"name": "THPT Nguyễn Văn Cừ - Từ Sơn",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen van cu - tu son bac ninh"
	},
	{
		"id": "vn-school-240",
		"name": "THPT Yên Phong số 1",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen phong so 1 bac ninh"
	},
	{
		"id": "vn-school-241",
		"name": "THPT Yên Phong số 2",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen phong so 2 bac ninh"
	},
	{
		"id": "vn-school-242",
		"name": "THPT Lương Tài",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt luong tai bac ninh"
	},
	{
		"id": "vn-school-243",
		"name": "THPT Lương Tài số 2",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt luong tai so 2 bac ninh"
	},
	{
		"id": "vn-school-244",
		"name": "THPT Gia Bình số 1",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt gia binh so 1 bac ninh"
	},
	{
		"id": "vn-school-245",
		"name": "THPT Lê Văn Thịnh - Gia Bình",
		"province": "Bắc Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt le van thinh - gia binh bac ninh"
	},
	{
		"id": "vn-school-246",
		"name": "THCS Nguyễn Đăng Đạo - TP. Bắc Ninh",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen dang dao - tp bac ninh bac ninh"
	},
	{
		"id": "vn-school-247",
		"name": "THCS Suối Hoa",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs suoi hoa bac ninh"
	},
	{
		"id": "vn-school-248",
		"name": "THCS Tiền An",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tien an bac ninh"
	},
	{
		"id": "vn-school-249",
		"name": "THCS Ninh Xá",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ninh xa bac ninh"
	},
	{
		"id": "vn-school-250",
		"name": "THCS Kinh Bắc",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kinh bac bac ninh"
	},
	{
		"id": "vn-school-251",
		"name": "THCS Đại Phúc",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dai phuc bac ninh"
	},
	{
		"id": "vn-school-252",
		"name": "THCS Vũ Ninh",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vu ninh bac ninh"
	},
	{
		"id": "vn-school-253",
		"name": "THCS Từ Sơn",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tu son bac ninh"
	},
	{
		"id": "vn-school-254",
		"name": "THCS Vũ Kiệt - Thuận Thành",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vu kiet - thuan thanh bac ninh"
	},
	{
		"id": "vn-school-255",
		"name": "THCS Nguyễn Cao - Quế Võ",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen cao - que vo bac ninh"
	},
	{
		"id": "vn-school-256",
		"name": "THCS Tiên Du",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tien du bac ninh"
	},
	{
		"id": "vn-school-257",
		"name": "THCS Yên Phong",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs yen phong bac ninh"
	},
	{
		"id": "vn-school-258",
		"name": "THCS Hàn Thuyên - Lương Tài",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs han thuyen - luong tai bac ninh"
	},
	{
		"id": "vn-school-259",
		"name": "THCS Lê Văn Thịnh - Gia Bình",
		"province": "Bắc Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le van thinh - gia binh bac ninh"
	},
	{
		"id": "vn-school-260",
		"name": "Tiểu học Suối Hoa",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc suoi hoa bac ninh"
	},
	{
		"id": "vn-school-261",
		"name": "Tiểu học Tiền An",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tien an bac ninh"
	},
	{
		"id": "vn-school-262",
		"name": "Tiểu học Ninh Xá",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ninh xa bac ninh"
	},
	{
		"id": "vn-school-263",
		"name": "Tiểu học Đại Phúc",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dai phuc bac ninh"
	},
	{
		"id": "vn-school-264",
		"name": "Tiểu học Kinh Bắc",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kinh bac bac ninh"
	},
	{
		"id": "vn-school-265",
		"name": "Tiểu học Võ Cường 1",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vo cuong 1 bac ninh"
	},
	{
		"id": "vn-school-266",
		"name": "Tiểu học Võ Cường 2",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vo cuong 2 bac ninh"
	},
	{
		"id": "vn-school-267",
		"name": "Tiểu học Vệ An",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ve an bac ninh"
	},
	{
		"id": "vn-school-268",
		"name": "Tiểu học Từ Sơn",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tu son bac ninh"
	},
	{
		"id": "vn-school-269",
		"name": "Tiểu học Đồng Nguyên 1",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dong nguyen 1 bac ninh"
	},
	{
		"id": "vn-school-270",
		"name": "Tiểu học Hồ - Thuận Thành",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ho - thuan thanh bac ninh"
	},
	{
		"id": "vn-school-271",
		"name": "Tiểu học Phố Mới - Quế Võ",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc pho moi - que vo bac ninh"
	},
	{
		"id": "vn-school-272",
		"name": "Tiểu học Lim - Tiên Du",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc lim - tien du bac ninh"
	},
	{
		"id": "vn-school-273",
		"name": "Tiểu học Chờ - Yên Phong",
		"province": "Bắc Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cho - yen phong bac ninh"
	},
	{
		"id": "vn-school-274",
		"name": "Phổ thông Liên cấp FPT Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap fpt da nang da nang lien cap k12"
	},
	{
		"id": "vn-school-275",
		"name": "Phổ thông Liên cấp Sky-Line Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap sky-line da nang da nang lien cap k12"
	},
	{
		"id": "vn-school-276",
		"name": "Phổ thông Liên cấp St. Nicholas Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap st nicholas da nang da nang lien cap k12"
	},
	{
		"id": "vn-school-277",
		"name": "Phổ thông Liên cấp Việt Nhật",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap viet nhat da nang lien cap k12"
	},
	{
		"id": "vn-school-278",
		"name": "THCS & THPT Nguyễn Khuyến - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt nguyen khuyen - da nang da nang lien cap k12"
	},
	{
		"id": "vn-school-279",
		"name": "Liên cấp Tiểu học & THCS Đức Trí - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs duc tri - da nang da nang lien cap k12"
	},
	{
		"id": "vn-school-280",
		"name": "THPT Chuyên Lê Quý Đôn - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen le quy don - da nang da nang"
	},
	{
		"id": "vn-school-281",
		"name": "THPT Phan Châu Trinh",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phan chau trinh da nang"
	},
	{
		"id": "vn-school-282",
		"name": "THPT Hoàng Hoa Thám - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoang hoa tham - da nang da nang"
	},
	{
		"id": "vn-school-283",
		"name": "THPT Trần Phú - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran phu - da nang da nang"
	},
	{
		"id": "vn-school-284",
		"name": "THPT Thái Phiên - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thai phien - da nang da nang"
	},
	{
		"id": "vn-school-285",
		"name": "THPT Hòa Vang",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoa vang da nang"
	},
	{
		"id": "vn-school-286",
		"name": "THPT Nguyễn Thượng Hiền - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen thuong hien - da nang da nang"
	},
	{
		"id": "vn-school-287",
		"name": "THPT Ngũ Hành Sơn",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ngu hanh son da nang"
	},
	{
		"id": "vn-school-288",
		"name": "THPT Liên Chiểu",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lien chieu da nang"
	},
	{
		"id": "vn-school-289",
		"name": "THPT Cẩm Lệ",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam le da nang"
	},
	{
		"id": "vn-school-290",
		"name": "THPT Sơn Trà",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt son tra da nang"
	},
	{
		"id": "vn-school-291",
		"name": "THPT Tôn Thất Tùng",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ton that tung da nang"
	},
	{
		"id": "vn-school-292",
		"name": "THPT Nguyễn Trãi - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - da nang da nang"
	},
	{
		"id": "vn-school-293",
		"name": "THPT Ông Ích Khiêm",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ong ich khiem da nang"
	},
	{
		"id": "vn-school-294",
		"name": "THPT Phạm Phú Thứ",
		"province": "Đà Nẵng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt pham phu thu da nang"
	},
	{
		"id": "vn-school-295",
		"name": "THCS Trưng Vương - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trung vuong - da nang da nang"
	},
	{
		"id": "vn-school-296",
		"name": "THCS Tây Sơn - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tay son - da nang da nang"
	},
	{
		"id": "vn-school-297",
		"name": "THCS Lê Độ",
		"province": "Đà Nẵng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le do da nang"
	},
	{
		"id": "vn-school-298",
		"name": "THCS Nguyễn Huệ - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen hue - da nang da nang"
	},
	{
		"id": "vn-school-299",
		"name": "THCS Kim Đồng - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kim dong - da nang da nang"
	},
	{
		"id": "vn-school-300",
		"name": "THCS Lê Hồng Phong - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le hong phong - da nang da nang"
	},
	{
		"id": "vn-school-301",
		"name": "THCS Nguyễn Thị Minh Khai - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen thi minh khai - da nang da nang"
	},
	{
		"id": "vn-school-302",
		"name": "THCS Huỳnh Thúc Kháng - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs huynh thuc khang - da nang da nang"
	},
	{
		"id": "vn-school-303",
		"name": "THCS Lương Thế Vinh - Liên Chiểu",
		"province": "Đà Nẵng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs luong the vinh - lien chieu da nang"
	},
	{
		"id": "vn-school-304",
		"name": "Tiểu học Phù Đổng - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu dong - da nang da nang"
	},
	{
		"id": "vn-school-305",
		"name": "Tiểu học Hoàng Văn Thụ - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hoang van thu - da nang da nang"
	},
	{
		"id": "vn-school-306",
		"name": "Tiểu học Phan Thanh",
		"province": "Đà Nẵng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phan thanh da nang"
	},
	{
		"id": "vn-school-307",
		"name": "Tiểu học Núi Thành",
		"province": "Đà Nẵng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nui thanh da nang"
	},
	{
		"id": "vn-school-308",
		"name": "Tiểu học Lý Tự Trọng - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ly tu trong - da nang da nang"
	},
	{
		"id": "vn-school-309",
		"name": "Tiểu học Trần Cao Vân - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran cao van - da nang da nang"
	},
	{
		"id": "vn-school-310",
		"name": "Tiểu học Ông Ích Khiêm - Đà Nẵng",
		"province": "Đà Nẵng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ong ich khiem - da nang da nang"
	},
	{
		"id": "vn-school-311",
		"name": "Phổ thông Liên cấp Vinschool Imperia Hải Phòng",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vinschool imperia hai phong hai phong lien cap k12"
	},
	{
		"id": "vn-school-312",
		"name": "Phổ thông Liên cấp Hữu Nghị Quốc tế",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap huu nghi quoc te hai phong lien cap k12"
	},
	{
		"id": "vn-school-313",
		"name": "Phổ thông Liên cấp Hàng Hải",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap hang hai hai phong lien cap k12"
	},
	{
		"id": "vn-school-314",
		"name": "THCS & THPT Lý Thánh Tông - Hải Phòng",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt ly thanh tong - hai phong hai phong lien cap k12"
	},
	{
		"id": "vn-school-315",
		"name": "THPT Chuyên Trần Phú - Hải Phòng",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen tran phu - hai phong hai phong"
	},
	{
		"id": "vn-school-316",
		"name": "THPT Thái Phiên - Hải Phòng",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thai phien - hai phong hai phong"
	},
	{
		"id": "vn-school-317",
		"name": "THPT Ngô Quyền - Hải Phòng",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ngo quyen - hai phong hai phong"
	},
	{
		"id": "vn-school-318",
		"name": "THPT Lê Quý Đôn - Hải Phòng",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt le quy don - hai phong hai phong"
	},
	{
		"id": "vn-school-319",
		"name": "THPT Trần Nguyên Hãn",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran nguyen han hai phong"
	},
	{
		"id": "vn-school-320",
		"name": "THPT Kiến An",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kien an hai phong"
	},
	{
		"id": "vn-school-321",
		"name": "THPT Bạch Đằng",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bach dang hai phong"
	},
	{
		"id": "vn-school-322",
		"name": "THPT Thủy Sơn",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuy son hai phong"
	},
	{
		"id": "vn-school-323",
		"name": "THPT Tiên Lãng",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tien lang hai phong"
	},
	{
		"id": "vn-school-324",
		"name": "THPT Vĩnh Bảo",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh bao hai phong"
	},
	{
		"id": "vn-school-325",
		"name": "THPT Nguyễn Bỉnh Khiêm - Hải Phòng",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen binh khiem - hai phong hai phong"
	},
	{
		"id": "vn-school-326",
		"name": "THPT Lê Hồng Phong - Hải Phòng",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt le hong phong - hai phong hai phong"
	},
	{
		"id": "vn-school-327",
		"name": "THPT Hồng Bàng",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hong bang hai phong"
	},
	{
		"id": "vn-school-328",
		"name": "THPT An Dương",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt an duong hai phong"
	},
	{
		"id": "vn-school-329",
		"name": "THPT Киến Thụy",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt en thuy hai phong"
	},
	{
		"id": "vn-school-330",
		"name": "THPT Đồ Sơn",
		"province": "Hải Phòng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt do son hai phong"
	},
	{
		"id": "vn-school-331",
		"name": "THCS Trần Phú - Lê Chân",
		"province": "Hải Phòng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - le chan hai phong"
	},
	{
		"id": "vn-school-332",
		"name": "THCS Chu Văn An - Ngô Quyền",
		"province": "Hải Phòng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chu van an - ngo quyen hai phong"
	},
	{
		"id": "vn-school-333",
		"name": "THCS Hồng Bàng - Hải Phòng",
		"province": "Hải Phòng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hong bang - hai phong hai phong"
	},
	{
		"id": "vn-school-334",
		"name": "THCS Ngô Quyền - Hải Phòng",
		"province": "Hải Phòng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ngo quyen - hai phong hai phong"
	},
	{
		"id": "vn-school-335",
		"name": "THCS Tô Hiệu - Lê Chân",
		"province": "Hải Phòng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs to hieu - le chan hai phong"
	},
	{
		"id": "vn-school-336",
		"name": "THCS Đà Nẵng - Ngô Quyền",
		"province": "Hải Phòng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs da nang - ngo quyen hai phong"
	},
	{
		"id": "vn-school-337",
		"name": "THCS Lương Khánh Thiện",
		"province": "Hải Phòng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs luong khanh thien hai phong"
	},
	{
		"id": "vn-school-338",
		"name": "THCS Bạch Đằng - Hồng Bàng",
		"province": "Hải Phòng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bach dang - hong bang hai phong"
	},
	{
		"id": "vn-school-339",
		"name": "Tiểu học Đinh Tiên Hoàng - Hồng Bàng",
		"province": "Hải Phòng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dinh tien hoang - hong bang hai phong"
	},
	{
		"id": "vn-school-340",
		"name": "Tiểu học Nguyễn Thị Minh Khai - Lê Chân",
		"province": "Hải Phòng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen thi minh khai - le chan hai phong"
	},
	{
		"id": "vn-school-341",
		"name": "Tiểu học Chu Văn An - Ngô Quyền",
		"province": "Hải Phòng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chu van an - ngo quyen hai phong"
	},
	{
		"id": "vn-school-342",
		"name": "Tiểu học Lê Hồng Phong - Ngô Quyền",
		"province": "Hải Phòng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le hong phong - ngo quyen hai phong"
	},
	{
		"id": "vn-school-343",
		"name": "Tiểu học Nguyễn Văn Tố - Lê Chân",
		"province": "Hải Phòng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van to - le chan hai phong"
	},
	{
		"id": "vn-school-344",
		"name": "Tiểu học Dư Hàng Kênh",
		"province": "Hải Phòng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc du hang kenh hai phong"
	},
	{
		"id": "vn-school-345",
		"name": "Phổ thông Liên cấp FPT Cần Thơ",
		"province": "Cần Thơ",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap fpt can tho can tho lien cap k12"
	},
	{
		"id": "vn-school-346",
		"name": "Phổ thông Liên cấp Thái Bình Dương (Pacific College)",
		"province": "Cần Thơ",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap thai binh duong pacific college can tho lien cap k12"
	},
	{
		"id": "vn-school-347",
		"name": "THCS & THPT Trần Ngọc Hoằng",
		"province": "Cần Thơ",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt tran ngoc hoang can tho lien cap k12"
	},
	{
		"id": "vn-school-348",
		"name": "THPT Chuyên Lý Tự Trọng",
		"province": "Cần Thơ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen ly tu trong can tho"
	},
	{
		"id": "vn-school-349",
		"name": "THPT Châu Văn Liêm",
		"province": "Cần Thơ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau van liem can tho"
	},
	{
		"id": "vn-school-350",
		"name": "THPT Nguyễn Việt Hồng",
		"province": "Cần Thơ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen viet hong can tho"
	},
	{
		"id": "vn-school-351",
		"name": "THPT Thực hành Sư phạm - ĐH Cần Thơ",
		"province": "Cần Thơ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuc hanh su pham - dh can tho can tho"
	},
	{
		"id": "vn-school-352",
		"name": "THPT Bùi Hữu Nghĩa",
		"province": "Cần Thơ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bui huu nghia can tho"
	},
	{
		"id": "vn-school-353",
		"name": "THPT Phan Ngọc Hiển",
		"province": "Cần Thơ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phan ngoc hien can tho"
	},
	{
		"id": "vn-school-354",
		"name": "THPT Trần Đại Nghĩa - Cần Thơ",
		"province": "Cần Thơ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran dai nghia - can tho can tho"
	},
	{
		"id": "vn-school-355",
		"name": "THPT Nguyễn Việt Dũng",
		"province": "Cần Thơ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen viet dung can tho"
	},
	{
		"id": "vn-school-356",
		"name": "THPT Thốt Nốt",
		"province": "Cần Thơ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thot not can tho"
	},
	{
		"id": "vn-school-357",
		"name": "THPT Lương Định Của",
		"province": "Cần Thơ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt luong dinh cua can tho"
	},
	{
		"id": "vn-school-358",
		"name": "THCS Đoàn Thị Điểm - Ninh Kiều",
		"province": "Cần Thơ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs doan thi diem - ninh kieu can tho"
	},
	{
		"id": "vn-school-359",
		"name": "THCS Lương Thế Vinh - Ninh Kiều",
		"province": "Cần Thơ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs luong the vinh - ninh kieu can tho"
	},
	{
		"id": "vn-school-360",
		"name": "THCS Chu Văn An - Ninh Kiều",
		"province": "Cần Thơ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chu van an - ninh kieu can tho"
	},
	{
		"id": "vn-school-361",
		"name": "THCS An Hòa 1",
		"province": "Cần Thơ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs an hoa 1 can tho"
	},
	{
		"id": "vn-school-362",
		"name": "THCS Trần Hưng Đạo - Ninh Kiều",
		"province": "Cần Thơ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran hung dao - ninh kieu can tho"
	},
	{
		"id": "vn-school-363",
		"name": "THCS Lê Bình - Cái Răng",
		"province": "Cần Thơ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le binh - cai rang can tho"
	},
	{
		"id": "vn-school-364",
		"name": "Tiểu học Ngô Quyền - Ninh Kiều",
		"province": "Cần Thơ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ngo quyen - ninh kieu can tho"
	},
	{
		"id": "vn-school-365",
		"name": "Tiểu học Mạc Đĩnh Chi - Ninh Kiều",
		"province": "Cần Thơ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc mac dinh chi - ninh kieu can tho"
	},
	{
		"id": "vn-school-366",
		"name": "Tiểu học Lê Quý Đôn - Ninh Kiều",
		"province": "Cần Thơ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le quy don - ninh kieu can tho"
	},
	{
		"id": "vn-school-367",
		"name": "Tiểu học Võ Trường Toản - Ninh Kiều",
		"province": "Cần Thơ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vo truong toan - ninh kieu can tho"
	},
	{
		"id": "vn-school-368",
		"name": "Tiểu học Cái Khế 1",
		"province": "Cần Thơ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cai khe 1 can tho"
	},
	{
		"id": "vn-school-369",
		"name": "Phổ thông Liên cấp Cố Đô Huế",
		"province": "Thừa Thiên Huế",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap co do hue thua thien hue lien cap k12"
	},
	{
		"id": "vn-school-370",
		"name": "THPT Chuyên Quốc Học Huế",
		"province": "Thừa Thiên Huế",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen quoc hoc hue thua thien hue"
	},
	{
		"id": "vn-school-371",
		"name": "THPT Chuyên Khoa học Huế",
		"province": "Thừa Thiên Huế",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen khoa hoc hue thua thien hue"
	},
	{
		"id": "vn-school-372",
		"name": "THPT Hai Bà Trưng - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hai ba trung - hue thua thien hue"
	},
	{
		"id": "vn-school-373",
		"name": "THPT Nguyễn Huệ - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen hue - hue thua thien hue"
	},
	{
		"id": "vn-school-374",
		"name": "THPT Gia Hội",
		"province": "Thừa Thiên Huế",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt gia hoi thua thien hue"
	},
	{
		"id": "vn-school-375",
		"name": "THPT Cao Thắng",
		"province": "Thừa Thiên Huế",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cao thang thua thien hue"
	},
	{
		"id": "vn-school-376",
		"name": "THPT Đặng Huy Trứ",
		"province": "Thừa Thiên Huế",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dang huy tru thua thien hue"
	},
	{
		"id": "vn-school-377",
		"name": "THPT Thuận An",
		"province": "Thừa Thiên Huế",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuan an thua thien hue"
	},
	{
		"id": "vn-school-378",
		"name": "THPT Bùi Thị Xuân - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bui thi xuan - hue thua thien hue"
	},
	{
		"id": "vn-school-379",
		"name": "THPT Phan Đăng Lưu - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phan dang luu - hue thua thien hue"
	},
	{
		"id": "vn-school-380",
		"name": "THPT Hương Thủy",
		"province": "Thừa Thiên Huế",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt huong thuy thua thien hue"
	},
	{
		"id": "vn-school-381",
		"name": "THPT Phú Bài",
		"province": "Thừa Thiên Huế",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu bai thua thien hue"
	},
	{
		"id": "vn-school-382",
		"name": "THCS Nguyễn Tri Phương - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen tri phuong - hue thua thien hue"
	},
	{
		"id": "vn-school-383",
		"name": "THCS Thống Nhất - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thong nhat - hue thua thien hue"
	},
	{
		"id": "vn-school-384",
		"name": "THCS Duy Tân - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs duy tan - hue thua thien hue"
	},
	{
		"id": "vn-school-385",
		"name": "THCS Chu Văn An - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chu van an - hue thua thien hue"
	},
	{
		"id": "vn-school-386",
		"name": "THCS Trần Cao Vân - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran cao van - hue thua thien hue"
	},
	{
		"id": "vn-school-387",
		"name": "THCS Tố Hữu - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs to huu - hue thua thien hue"
	},
	{
		"id": "vn-school-388",
		"name": "Tiểu học Vĩnh Ninh",
		"province": "Thừa Thiên Huế",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vinh ninh thua thien hue"
	},
	{
		"id": "vn-school-389",
		"name": "Tiểu học Lê Lợi - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le loi - hue thua thien hue"
	},
	{
		"id": "vn-school-390",
		"name": "Tiểu học Phú Hòa",
		"province": "Thừa Thiên Huế",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu hoa thua thien hue"
	},
	{
		"id": "vn-school-391",
		"name": "Tiểu học Quang Trung - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc quang trung - hue thua thien hue"
	},
	{
		"id": "vn-school-392",
		"name": "Tiểu học Trần Quốc Toản - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - hue thua thien hue"
	},
	{
		"id": "vn-school-393",
		"name": "Tiểu học Thuận Thành - Huế",
		"province": "Thừa Thiên Huế",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thuan thanh - hue thua thien hue"
	},
	{
		"id": "vn-school-394",
		"name": "Phổ thông Liên cấp Phượng Hoàng - Vinh",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap phuong hoang - vinh nghe an lien cap k12"
	},
	{
		"id": "vn-school-395",
		"name": "Phổ thông Liên cấp Blue Sky Academy",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap blue sky academy nghe an lien cap k12"
	},
	{
		"id": "vn-school-396",
		"name": "Phổ thông Liên cấp Thực hành Sư phạm Đại học Vinh",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap thuc hanh su pham dai hoc vinh nghe an lien cap k12"
	},
	{
		"id": "vn-school-397",
		"name": "THPT Chuyên Phan Bội Châu",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen phan boi chau nghe an"
	},
	{
		"id": "vn-school-398",
		"name": "THPT Chuyên Đại học Vinh",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen dai hoc vinh nghe an"
	},
	{
		"id": "vn-school-399",
		"name": "THPT Huỳnh Thúc Kháng",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt huynh thuc khang nghe an"
	},
	{
		"id": "vn-school-400",
		"name": "THPT Hà Huy Tập - Vinh",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ha huy tap - vinh nghe an"
	},
	{
		"id": "vn-school-401",
		"name": "THPT Lê Viết Thuật",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt le viet thuat nghe an"
	},
	{
		"id": "vn-school-402",
		"name": "THPT Đô Lương 1",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt do luong 1 nghe an"
	},
	{
		"id": "vn-school-403",
		"name": "THPT Đô Lương 2",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt do luong 2 nghe an"
	},
	{
		"id": "vn-school-404",
		"name": "THPT Quỳnh Lưu 1",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quynh luu 1 nghe an"
	},
	{
		"id": "vn-school-405",
		"name": "THPT Quỳnh Lưu 2",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quynh luu 2 nghe an"
	},
	{
		"id": "vn-school-406",
		"name": "THPT Diễn Châu 2",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dien chau 2 nghe an"
	},
	{
		"id": "vn-school-407",
		"name": "THPT Diễn Châu 3",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dien chau 3 nghe an"
	},
	{
		"id": "vn-school-408",
		"name": "THPT Thanh Chương 1",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh chuong 1 nghe an"
	},
	{
		"id": "vn-school-409",
		"name": "THPT Nam Đàn 1",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nam dan 1 nghe an"
	},
	{
		"id": "vn-school-410",
		"name": "THPT Nghi Lộc 1",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nghi loc 1 nghe an"
	},
	{
		"id": "vn-school-411",
		"name": "THPT Cửa Lò",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cua lo nghe an"
	},
	{
		"id": "vn-school-412",
		"name": "THPT Thái Hòa",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thai hoa nghe an"
	},
	{
		"id": "vn-school-413",
		"name": "THPT Hoàng Mai - Nghệ An",
		"province": "Nghệ An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoang mai - nghe an nghe an"
	},
	{
		"id": "vn-school-414",
		"name": "THCS Đặng Thai Mai - Vinh",
		"province": "Nghệ An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dang thai mai - vinh nghe an"
	},
	{
		"id": "vn-school-415",
		"name": "THCS Lê Mao - Vinh",
		"province": "Nghệ An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le mao - vinh nghe an"
	},
	{
		"id": "vn-school-416",
		"name": "THCS Hưng Bình - Vinh",
		"province": "Nghệ An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hung binh - vinh nghe an"
	},
	{
		"id": "vn-school-417",
		"name": "THCS Quang Trung - Vinh",
		"province": "Nghệ An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs quang trung - vinh nghe an"
	},
	{
		"id": "vn-school-418",
		"name": "THCS Hà Huy Tập - Vinh",
		"province": "Nghệ An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ha huy tap - vinh nghe an"
	},
	{
		"id": "vn-school-419",
		"name": "THCS Trường Thi - Vinh",
		"province": "Nghệ An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs truong thi - vinh nghe an"
	},
	{
		"id": "vn-school-420",
		"name": "THCS Tôn Quang Phiệt - Thanh Chương",
		"province": "Nghệ An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ton quang phiet - thanh chuong nghe an"
	},
	{
		"id": "vn-school-421",
		"name": "THCS Lý Nhật Quang - Đô Lương",
		"province": "Nghệ An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ly nhat quang - do luong nghe an"
	},
	{
		"id": "vn-school-422",
		"name": "THCS Hồ Xuân Hương - Quỳnh Lưu",
		"province": "Nghệ An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ho xuan huong - quynh luu nghe an"
	},
	{
		"id": "vn-school-423",
		"name": "THCS Cao Xuân Huy - Diễn Châu",
		"province": "Nghệ An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cao xuan huy - dien chau nghe an"
	},
	{
		"id": "vn-school-424",
		"name": "Tiểu học Lê Mao - Vinh",
		"province": "Nghệ An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le mao - vinh nghe an"
	},
	{
		"id": "vn-school-425",
		"name": "Tiểu học Hưng Bình - Vinh",
		"province": "Nghệ An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hung binh - vinh nghe an"
	},
	{
		"id": "vn-school-426",
		"name": "Tiểu học Trường Thi - Vinh",
		"province": "Nghệ An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc truong thi - vinh nghe an"
	},
	{
		"id": "vn-school-427",
		"name": "Tiểu học Hà Huy Tập 1 - Vinh",
		"province": "Nghệ An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ha huy tap 1 - vinh nghe an"
	},
	{
		"id": "vn-school-428",
		"name": "Tiểu học Hà Huy Tập 2 - Vinh",
		"province": "Nghệ An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ha huy tap 2 - vinh nghe an"
	},
	{
		"id": "vn-school-429",
		"name": "Tiểu học Quang Trung - Vinh",
		"province": "Nghệ An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc quang trung - vinh nghe an"
	},
	{
		"id": "vn-school-430",
		"name": "Tiểu học Nguyễn Trãi - Vinh",
		"province": "Nghệ An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen trai - vinh nghe an"
	},
	{
		"id": "vn-school-431",
		"name": "Phổ thông Liên cấp Vinschool Star City Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vinschool star city thanh hoa thanh hoa lien cap k12"
	},
	{
		"id": "vn-school-432",
		"name": "Phổ thông Liên cấp FPT Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap fpt thanh hoa thanh hoa lien cap k12"
	},
	{
		"id": "vn-school-433",
		"name": "Phổ thông Liên cấp Nobel School Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap nobel school thanh hoa thanh hoa lien cap k12"
	},
	{
		"id": "vn-school-434",
		"name": "Phổ thông Liên cấp Fansipan",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap fansipan thanh hoa lien cap k12"
	},
	{
		"id": "vn-school-435",
		"name": "THPT Chuyên Lam Sơn",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen lam son thanh hoa"
	},
	{
		"id": "vn-school-436",
		"name": "THPT Hàm Rồng",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ham rong thanh hoa"
	},
	{
		"id": "vn-school-437",
		"name": "THPT Đào Duy Từ - Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dao duy tu - thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-438",
		"name": "THPT Nguyễn Trãi - Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-439",
		"name": "THPT Tô Hiệu - Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt to hieu - thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-440",
		"name": "THPT Bỉm Sơn",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bim son thanh hoa"
	},
	{
		"id": "vn-school-441",
		"name": "THPT Sầm Sơn",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt sam son thanh hoa"
	},
	{
		"id": "vn-school-442",
		"name": "THPT Quảng Xương 1",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quang xuong 1 thanh hoa"
	},
	{
		"id": "vn-school-443",
		"name": "THPT Lương Đắc Bằng - Hoằng Hóa",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt luong dac bang - hoang hoa thanh hoa"
	},
	{
		"id": "vn-school-444",
		"name": "THPT Lê Lợi - Thọ Xuân",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt le loi - tho xuan thanh hoa"
	},
	{
		"id": "vn-school-445",
		"name": "THPT Lam Kinh - Thọ Xuân",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lam kinh - tho xuan thanh hoa"
	},
	{
		"id": "vn-school-446",
		"name": "THPT Tĩnh Gia 1",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tinh gia 1 thanh hoa"
	},
	{
		"id": "vn-school-447",
		"name": "THPT Nông Cống 1",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nong cong 1 thanh hoa"
	},
	{
		"id": "vn-school-448",
		"name": "THPT Hà Trung",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ha trung thanh hoa"
	},
	{
		"id": "vn-school-449",
		"name": "THPT Hậu Lộc 1",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hau loc 1 thanh hoa"
	},
	{
		"id": "vn-school-450",
		"name": "THPT Yên Định 1",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen dinh 1 thanh hoa"
	},
	{
		"id": "vn-school-451",
		"name": "THPT Cẩm Thủy 1",
		"province": "Thanh Hóa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam thuy 1 thanh hoa"
	},
	{
		"id": "vn-school-452",
		"name": "THCS Trần Mai Ninh - TP. Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran mai ninh - tp thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-453",
		"name": "THCS Quang Trung - TP. Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs quang trung - tp thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-454",
		"name": "THCS Điện Biên - TP. Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dien bien - tp thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-455",
		"name": "THCS Minh Khai - TP. Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs minh khai - tp thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-456",
		"name": "THCS Cù Chính Lan - TP. Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cu chinh lan - tp thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-457",
		"name": "THCS Lê Lợi - Bỉm Sơn",
		"province": "Thanh Hóa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le loi - bim son thanh hoa"
	},
	{
		"id": "vn-school-458",
		"name": "THCS Nhữ Bá Sỹ - Hoằng Hóa",
		"province": "Thanh Hóa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nhu ba sy - hoang hoa thanh hoa"
	},
	{
		"id": "vn-school-459",
		"name": "THCS Nguyễn Hồng Lễ - Quảng Xương",
		"province": "Thanh Hóa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen hong le - quang xuong thanh hoa"
	},
	{
		"id": "vn-school-460",
		"name": "Tiểu học Ba Đình - TP. Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ba dinh - tp thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-461",
		"name": "Tiểu học Điện Biên 1 - TP. Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dien bien 1 - tp thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-462",
		"name": "Tiểu học Điện Biên 2 - TP. Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dien bien 2 - tp thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-463",
		"name": "Tiểu học Minh Khai 1 - TP. Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc minh khai 1 - tp thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-464",
		"name": "Tiểu học Trần Phú - TP. Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran phu - tp thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-465",
		"name": "Tiểu học Hoàng Hoa Thám - TP. Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hoang hoa tham - tp thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-466",
		"name": "Tiểu học Quang Trung - TP. Thanh Hóa",
		"province": "Thanh Hóa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc quang trung - tp thanh hoa thanh hoa"
	},
	{
		"id": "vn-school-467",
		"name": "Phổ thông Liên cấp Nguyễn Khuyến - Nam Định",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap nguyen khuyen - nam dinh nam dinh lien cap k12"
	},
	{
		"id": "vn-school-468",
		"name": "THPT Chuyên Lê Hồng Phong - Nam Định",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen le hong phong - nam dinh nam dinh"
	},
	{
		"id": "vn-school-469",
		"name": "THPT Trần Hưng Đạo - Nam Định",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - nam dinh nam dinh"
	},
	{
		"id": "vn-school-470",
		"name": "THPT Nguyễn Khuyến - Nam Định",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen khuyen - nam dinh nam dinh"
	},
	{
		"id": "vn-school-471",
		"name": "THPT Lê Quý Đôn - Nam Định",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt le quy don - nam dinh nam dinh"
	},
	{
		"id": "vn-school-472",
		"name": "THPT Ngô Quyền - Nam Định",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ngo quyen - nam dinh nam dinh"
	},
	{
		"id": "vn-school-473",
		"name": "THPT Giao Thủy A",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt giao thuy a nam dinh"
	},
	{
		"id": "vn-school-474",
		"name": "THPT Giao Thủy B",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt giao thuy b nam dinh"
	},
	{
		"id": "vn-school-475",
		"name": "THPT Hải Hậu A",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hai hau a nam dinh"
	},
	{
		"id": "vn-school-476",
		"name": "THPT Hải Hậu B",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hai hau b nam dinh"
	},
	{
		"id": "vn-school-477",
		"name": "THPT Xuân Trường",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt xuan truong nam dinh"
	},
	{
		"id": "vn-school-478",
		"name": "THPT Xuân Trường B",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt xuan truong b nam dinh"
	},
	{
		"id": "vn-school-479",
		"name": "THPT Nam Trực",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nam truc nam dinh"
	},
	{
		"id": "vn-school-480",
		"name": "THPT Nghĩa Hưng A",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nghia hung a nam dinh"
	},
	{
		"id": "vn-school-481",
		"name": "THPT Trực Ninh",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt truc ninh nam dinh"
	},
	{
		"id": "vn-school-482",
		"name": "THPT Ý Yên",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt y yen nam dinh"
	},
	{
		"id": "vn-school-483",
		"name": "THPT Mỹ Lộc",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt my loc nam dinh"
	},
	{
		"id": "vn-school-484",
		"name": "THPT Vụ Bản B",
		"province": "Nam Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vu ban b nam dinh"
	},
	{
		"id": "vn-school-485",
		"name": "THCS Trần Đăng Ninh - TP. Nam Định",
		"province": "Nam Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran dang ninh - tp nam dinh nam dinh"
	},
	{
		"id": "vn-school-486",
		"name": "THCS Phùng Chí Kiên - TP. Nam Định",
		"province": "Nam Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phung chi kien - tp nam dinh nam dinh"
	},
	{
		"id": "vn-school-487",
		"name": "THCS Hàn Thuyên - TP. Nam Định",
		"province": "Nam Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs han thuyen - tp nam dinh nam dinh"
	},
	{
		"id": "vn-school-488",
		"name": "THCS Hoàng Văn Thụ - TP. Nam Định",
		"province": "Nam Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hoang van thu - tp nam dinh nam dinh"
	},
	{
		"id": "vn-school-489",
		"name": "THCS Lý Tự Trọng - TP. Nam Định",
		"province": "Nam Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ly tu trong - tp nam dinh nam dinh"
	},
	{
		"id": "vn-school-490",
		"name": "THCS Đào Sư Tích - Trực Ninh",
		"province": "Nam Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dao su tich - truc ninh nam dinh"
	},
	{
		"id": "vn-school-491",
		"name": "THCS Vũ Hữu Lợi - Ý Yên",
		"province": "Nam Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vu huu loi - y yen nam dinh"
	},
	{
		"id": "vn-school-492",
		"name": "Tiểu học Trần Nhân Tông - TP. Nam Định",
		"province": "Nam Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran nhan tong - tp nam dinh nam dinh"
	},
	{
		"id": "vn-school-493",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Nam Định",
		"province": "Nam Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp nam dinh nam dinh"
	},
	{
		"id": "vn-school-494",
		"name": "Tiểu học Hùng Vương - TP. Nam Định",
		"province": "Nam Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hung vuong - tp nam dinh nam dinh"
	},
	{
		"id": "vn-school-495",
		"name": "Tiểu học Phạm Hồng Thái - TP. Nam Định",
		"province": "Nam Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc pham hong thai - tp nam dinh nam dinh"
	},
	{
		"id": "vn-school-496",
		"name": "Tiểu học Trần Quốc Toản - TP. Nam Định",
		"province": "Nam Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp nam dinh nam dinh"
	},
	{
		"id": "vn-school-497",
		"name": "Tiểu học Lê Quý Đôn - TP. Nam Định",
		"province": "Nam Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le quy don - tp nam dinh nam dinh"
	},
	{
		"id": "vn-school-498",
		"name": "Phổ thông Liên cấp Quốc tế GIS An Giang",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te gis an giang an giang lien cap k12"
	},
	{
		"id": "vn-school-499",
		"name": "Phổ thông Liên cấp Thực hành Sư phạm ĐH An Giang",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap thuc hanh su pham dh an giang an giang lien cap k12"
	},
	{
		"id": "vn-school-500",
		"name": "THCS & THPT Chu Văn An - Long Xuyên",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - long xuyen an giang lien cap k12"
	},
	{
		"id": "vn-school-501",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Long Xuyên",
		"province": "An Giang",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - long xuyen an giang lien cap k12"
	},
	{
		"id": "vn-school-502",
		"name": "THPT Chuyên Thoại Ngọc Hầu",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen thoai ngoc hau an giang"
	},
	{
		"id": "vn-school-503",
		"name": "THPT Chuyên Thủ Khoa Nghĩa",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen thu khoa nghia an giang"
	},
	{
		"id": "vn-school-504",
		"name": "THPT Long Xuyên",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt long xuyen an giang"
	},
	{
		"id": "vn-school-505",
		"name": "THPT Dân tộc Nội trú An Giang",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru an giang an giang"
	},
	{
		"id": "vn-school-506",
		"name": "THPT Nguyễn Trãi - Long Xuyên",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - long xuyen an giang"
	},
	{
		"id": "vn-school-507",
		"name": "THPT Trần Hưng Đạo - Long Xuyên",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - long xuyen an giang"
	},
	{
		"id": "vn-school-508",
		"name": "THPT Châu Đốc số 1",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau doc so 1 an giang"
	},
	{
		"id": "vn-school-509",
		"name": "THPT Châu Đốc số 2",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau doc so 2 an giang"
	},
	{
		"id": "vn-school-510",
		"name": "THCS Châu Đốc",
		"province": "An Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chau doc an giang"
	},
	{
		"id": "vn-school-511",
		"name": "Tiểu học Châu Đốc 1",
		"province": "An Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chau doc 1 an giang"
	},
	{
		"id": "vn-school-512",
		"name": "THPT Tân Châu số 1",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan chau so 1 an giang"
	},
	{
		"id": "vn-school-513",
		"name": "THPT Tân Châu số 2",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan chau so 2 an giang"
	},
	{
		"id": "vn-school-514",
		"name": "THCS Tân Châu",
		"province": "An Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan chau an giang"
	},
	{
		"id": "vn-school-515",
		"name": "Tiểu học Tân Châu 1",
		"province": "An Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan chau 1 an giang"
	},
	{
		"id": "vn-school-516",
		"name": "THPT Chợ Mới số 1",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cho moi so 1 an giang"
	},
	{
		"id": "vn-school-517",
		"name": "THPT Chợ Mới số 2",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cho moi so 2 an giang"
	},
	{
		"id": "vn-school-518",
		"name": "THCS Chợ Mới",
		"province": "An Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cho moi an giang"
	},
	{
		"id": "vn-school-519",
		"name": "Tiểu học Chợ Mới 1",
		"province": "An Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cho moi 1 an giang"
	},
	{
		"id": "vn-school-520",
		"name": "THPT Châu Phú số 1",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau phu so 1 an giang"
	},
	{
		"id": "vn-school-521",
		"name": "THPT Châu Phú số 2",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau phu so 2 an giang"
	},
	{
		"id": "vn-school-522",
		"name": "THCS Châu Phú",
		"province": "An Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chau phu an giang"
	},
	{
		"id": "vn-school-523",
		"name": "Tiểu học Châu Phú 1",
		"province": "An Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chau phu 1 an giang"
	},
	{
		"id": "vn-school-524",
		"name": "THPT Phú Tân số 1",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu tan so 1 an giang"
	},
	{
		"id": "vn-school-525",
		"name": "THPT Phú Tân số 2",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu tan so 2 an giang"
	},
	{
		"id": "vn-school-526",
		"name": "THCS Phú Tân",
		"province": "An Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu tan an giang"
	},
	{
		"id": "vn-school-527",
		"name": "Tiểu học Phú Tân 1",
		"province": "An Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu tan 1 an giang"
	},
	{
		"id": "vn-school-528",
		"name": "THPT Thoại Sơn số 1",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thoai son so 1 an giang"
	},
	{
		"id": "vn-school-529",
		"name": "THPT Thoại Sơn số 2",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thoai son so 2 an giang"
	},
	{
		"id": "vn-school-530",
		"name": "THCS Thoại Sơn",
		"province": "An Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thoai son an giang"
	},
	{
		"id": "vn-school-531",
		"name": "Tiểu học Thoại Sơn 1",
		"province": "An Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thoai son 1 an giang"
	},
	{
		"id": "vn-school-532",
		"name": "THPT Tri Tôn số 1",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tri ton so 1 an giang"
	},
	{
		"id": "vn-school-533",
		"name": "THPT Tri Tôn số 2",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tri ton so 2 an giang"
	},
	{
		"id": "vn-school-534",
		"name": "THCS Tri Tôn",
		"province": "An Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tri ton an giang"
	},
	{
		"id": "vn-school-535",
		"name": "Tiểu học Tri Tôn 1",
		"province": "An Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tri ton 1 an giang"
	},
	{
		"id": "vn-school-536",
		"name": "THPT Tịnh Biên số 1",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tinh bien so 1 an giang"
	},
	{
		"id": "vn-school-537",
		"name": "THPT Tịnh Biên số 2",
		"province": "An Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tinh bien so 2 an giang"
	},
	{
		"id": "vn-school-538",
		"name": "THCS Tịnh Biên",
		"province": "An Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tinh bien an giang"
	},
	{
		"id": "vn-school-539",
		"name": "Tiểu học Tịnh Biên 1",
		"province": "An Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tinh bien 1 an giang"
	},
	{
		"id": "vn-school-540",
		"name": "THCS Trọng điểm Long Xuyên",
		"province": "An Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem long xuyen an giang"
	},
	{
		"id": "vn-school-541",
		"name": "THCS Lê Quý Đôn - Long Xuyên",
		"province": "An Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - long xuyen an giang"
	},
	{
		"id": "vn-school-542",
		"name": "THCS Nguyễn Du - Long Xuyên",
		"province": "An Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - long xuyen an giang"
	},
	{
		"id": "vn-school-543",
		"name": "THCS Trần Phú - Long Xuyên",
		"province": "An Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - long xuyen an giang"
	},
	{
		"id": "vn-school-544",
		"name": "Tiểu học Kim Đồng - Long Xuyên",
		"province": "An Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - long xuyen an giang"
	},
	{
		"id": "vn-school-545",
		"name": "Tiểu học Lê Văn Tám - Long Xuyên",
		"province": "An Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - long xuyen an giang"
	},
	{
		"id": "vn-school-546",
		"name": "Tiểu học Nguyễn Văn Trỗi - Long Xuyên",
		"province": "An Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - long xuyen an giang"
	},
	{
		"id": "vn-school-547",
		"name": "Tiểu học Trần Quốc Toản - Long Xuyên",
		"province": "An Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - long xuyen an giang"
	},
	{
		"id": "vn-school-548",
		"name": "Phổ thông Liên cấp Quốc tế UK Academy Bà Rịa",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te uk academy ba ria ba ria - vung tau lien cap k12"
	},
	{
		"id": "vn-school-549",
		"name": "Phổ thông Liên cấp Song ngữ Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap song ngu vung tau ba ria - vung tau lien cap k12"
	},
	{
		"id": "vn-school-550",
		"name": "THCS & THPT Chu Văn An - Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - vung tau ba ria - vung tau lien cap k12"
	},
	{
		"id": "vn-school-551",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - vung tau ba ria - vung tau lien cap k12"
	},
	{
		"id": "vn-school-552",
		"name": "THPT Chuyên Lê Quý Đôn - Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen le quy don - vung tau ba ria - vung tau"
	},
	{
		"id": "vn-school-553",
		"name": "THPT Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vung tau ba ria - vung tau"
	},
	{
		"id": "vn-school-554",
		"name": "THPT Dân tộc Nội trú Bà Rịa - Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru ba ria - vung tau ba ria - vung tau"
	},
	{
		"id": "vn-school-555",
		"name": "THPT Nguyễn Trãi - Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - vung tau ba ria - vung tau"
	},
	{
		"id": "vn-school-556",
		"name": "THPT Trần Hưng Đạo - Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - vung tau ba ria - vung tau"
	},
	{
		"id": "vn-school-557",
		"name": "THPT Bà Rịa số 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ba ria so 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-558",
		"name": "THPT Bà Rịa số 2",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ba ria so 2 ba ria - vung tau"
	},
	{
		"id": "vn-school-559",
		"name": "THCS Bà Rịa",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ba ria ba ria - vung tau"
	},
	{
		"id": "vn-school-560",
		"name": "Tiểu học Bà Rịa 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ba ria 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-561",
		"name": "THPT Phú Mỹ số 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu my so 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-562",
		"name": "THPT Phú Mỹ số 2",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu my so 2 ba ria - vung tau"
	},
	{
		"id": "vn-school-563",
		"name": "THCS Phú Mỹ",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu my ba ria - vung tau"
	},
	{
		"id": "vn-school-564",
		"name": "Tiểu học Phú Mỹ 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu my 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-565",
		"name": "THPT Châu Đức số 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau duc so 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-566",
		"name": "THPT Châu Đức số 2",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau duc so 2 ba ria - vung tau"
	},
	{
		"id": "vn-school-567",
		"name": "THCS Châu Đức",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chau duc ba ria - vung tau"
	},
	{
		"id": "vn-school-568",
		"name": "Tiểu học Châu Đức 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chau duc 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-569",
		"name": "THPT Xuyên Mộc số 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt xuyen moc so 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-570",
		"name": "THPT Xuyên Mộc số 2",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt xuyen moc so 2 ba ria - vung tau"
	},
	{
		"id": "vn-school-571",
		"name": "THCS Xuyên Mộc",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs xuyen moc ba ria - vung tau"
	},
	{
		"id": "vn-school-572",
		"name": "Tiểu học Xuyên Mộc 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc xuyen moc 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-573",
		"name": "THPT Long Điền số 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt long dien so 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-574",
		"name": "THPT Long Điền số 2",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt long dien so 2 ba ria - vung tau"
	},
	{
		"id": "vn-school-575",
		"name": "THCS Long Điền",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs long dien ba ria - vung tau"
	},
	{
		"id": "vn-school-576",
		"name": "Tiểu học Long Điền 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc long dien 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-577",
		"name": "THPT Đất Đỏ số 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dat do so 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-578",
		"name": "THPT Đất Đỏ số 2",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dat do so 2 ba ria - vung tau"
	},
	{
		"id": "vn-school-579",
		"name": "THCS Đất Đỏ",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dat do ba ria - vung tau"
	},
	{
		"id": "vn-school-580",
		"name": "Tiểu học Đất Đỏ 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dat do 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-581",
		"name": "THPT Côn Đảo số 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt con dao so 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-582",
		"name": "THPT Côn Đảo số 2",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt con dao so 2 ba ria - vung tau"
	},
	{
		"id": "vn-school-583",
		"name": "THCS Côn Đảo",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs con dao ba ria - vung tau"
	},
	{
		"id": "vn-school-584",
		"name": "Tiểu học Côn Đảo 1",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc con dao 1 ba ria - vung tau"
	},
	{
		"id": "vn-school-585",
		"name": "THCS Trọng điểm Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem vung tau ba ria - vung tau"
	},
	{
		"id": "vn-school-586",
		"name": "THCS Lê Quý Đôn - Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - vung tau ba ria - vung tau"
	},
	{
		"id": "vn-school-587",
		"name": "THCS Nguyễn Du - Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - vung tau ba ria - vung tau"
	},
	{
		"id": "vn-school-588",
		"name": "THCS Trần Phú - Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - vung tau ba ria - vung tau"
	},
	{
		"id": "vn-school-589",
		"name": "Tiểu học Kim Đồng - Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - vung tau ba ria - vung tau"
	},
	{
		"id": "vn-school-590",
		"name": "Tiểu học Lê Văn Tám - Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - vung tau ba ria - vung tau"
	},
	{
		"id": "vn-school-591",
		"name": "Tiểu học Nguyễn Văn Trỗi - Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - vung tau ba ria - vung tau"
	},
	{
		"id": "vn-school-592",
		"name": "Tiểu học Trần Quốc Toản - Vũng Tàu",
		"province": "Bà Rịa - Vũng Tàu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - vung tau ba ria - vung tau"
	},
	{
		"id": "vn-school-593",
		"name": "Phổ thông Liên cấp FPT Bắc Giang",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap fpt bac giang bac giang lien cap k12"
	},
	{
		"id": "vn-school-594",
		"name": "Phổ thông Liên cấp Nguyên Hồng",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap nguyen hong bac giang lien cap k12"
	},
	{
		"id": "vn-school-595",
		"name": "THCS & THPT Chu Văn An - TP. Bắc Giang",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp bac giang bac giang lien cap k12"
	},
	{
		"id": "vn-school-596",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Bắc Giang",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp bac giang bac giang lien cap k12"
	},
	{
		"id": "vn-school-597",
		"name": "THPT Chuyên Bắc Giang",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen bac giang bac giang"
	},
	{
		"id": "vn-school-598",
		"name": "THPT TP. Bắc Giang",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp bac giang bac giang"
	},
	{
		"id": "vn-school-599",
		"name": "THPT Dân tộc Nội trú Bắc Giang",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru bac giang bac giang"
	},
	{
		"id": "vn-school-600",
		"name": "THPT Nguyễn Trãi - TP. Bắc Giang",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp bac giang bac giang"
	},
	{
		"id": "vn-school-601",
		"name": "THPT Trần Hưng Đạo - TP. Bắc Giang",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp bac giang bac giang"
	},
	{
		"id": "vn-school-602",
		"name": "THPT Việt Yên số 1",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt viet yen so 1 bac giang"
	},
	{
		"id": "vn-school-603",
		"name": "THPT Việt Yên số 2",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt viet yen so 2 bac giang"
	},
	{
		"id": "vn-school-604",
		"name": "THCS Việt Yên",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs viet yen bac giang"
	},
	{
		"id": "vn-school-605",
		"name": "Tiểu học Việt Yên 1",
		"province": "Bắc Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc viet yen 1 bac giang"
	},
	{
		"id": "vn-school-606",
		"name": "THPT Hiệp Hòa số 1",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hiep hoa so 1 bac giang"
	},
	{
		"id": "vn-school-607",
		"name": "THPT Hiệp Hòa số 2",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hiep hoa so 2 bac giang"
	},
	{
		"id": "vn-school-608",
		"name": "THCS Hiệp Hòa",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hiep hoa bac giang"
	},
	{
		"id": "vn-school-609",
		"name": "Tiểu học Hiệp Hòa 1",
		"province": "Bắc Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hiep hoa 1 bac giang"
	},
	{
		"id": "vn-school-610",
		"name": "THPT Tân Yên số 1",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan yen so 1 bac giang"
	},
	{
		"id": "vn-school-611",
		"name": "THPT Tân Yên số 2",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan yen so 2 bac giang"
	},
	{
		"id": "vn-school-612",
		"name": "THCS Tân Yên",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan yen bac giang"
	},
	{
		"id": "vn-school-613",
		"name": "Tiểu học Tân Yên 1",
		"province": "Bắc Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan yen 1 bac giang"
	},
	{
		"id": "vn-school-614",
		"name": "THPT Lạng Giang số 1",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lang giang so 1 bac giang"
	},
	{
		"id": "vn-school-615",
		"name": "THPT Lạng Giang số 2",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lang giang so 2 bac giang"
	},
	{
		"id": "vn-school-616",
		"name": "THCS Lạng Giang",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs lang giang bac giang"
	},
	{
		"id": "vn-school-617",
		"name": "Tiểu học Lạng Giang 1",
		"province": "Bắc Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc lang giang 1 bac giang"
	},
	{
		"id": "vn-school-618",
		"name": "THPT Lục Nam số 1",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt luc nam so 1 bac giang"
	},
	{
		"id": "vn-school-619",
		"name": "THPT Lục Nam số 2",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt luc nam so 2 bac giang"
	},
	{
		"id": "vn-school-620",
		"name": "THCS Lục Nam",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs luc nam bac giang"
	},
	{
		"id": "vn-school-621",
		"name": "Tiểu học Lục Nam 1",
		"province": "Bắc Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc luc nam 1 bac giang"
	},
	{
		"id": "vn-school-622",
		"name": "THPT Lục Ngạn số 1",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt luc ngan so 1 bac giang"
	},
	{
		"id": "vn-school-623",
		"name": "THPT Lục Ngạn số 2",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt luc ngan so 2 bac giang"
	},
	{
		"id": "vn-school-624",
		"name": "THCS Lục Ngạn",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs luc ngan bac giang"
	},
	{
		"id": "vn-school-625",
		"name": "Tiểu học Lục Ngạn 1",
		"province": "Bắc Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc luc ngan 1 bac giang"
	},
	{
		"id": "vn-school-626",
		"name": "THPT Yên Dũng số 1",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen dung so 1 bac giang"
	},
	{
		"id": "vn-school-627",
		"name": "THPT Yên Dũng số 2",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen dung so 2 bac giang"
	},
	{
		"id": "vn-school-628",
		"name": "THCS Yên Dũng",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs yen dung bac giang"
	},
	{
		"id": "vn-school-629",
		"name": "Tiểu học Yên Dũng 1",
		"province": "Bắc Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc yen dung 1 bac giang"
	},
	{
		"id": "vn-school-630",
		"name": "THPT Yên Thế số 1",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen the so 1 bac giang"
	},
	{
		"id": "vn-school-631",
		"name": "THPT Yên Thế số 2",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen the so 2 bac giang"
	},
	{
		"id": "vn-school-632",
		"name": "THCS Yên Thế",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs yen the bac giang"
	},
	{
		"id": "vn-school-633",
		"name": "Tiểu học Yên Thế 1",
		"province": "Bắc Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc yen the 1 bac giang"
	},
	{
		"id": "vn-school-634",
		"name": "THPT Sơn Động số 1",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt son dong so 1 bac giang"
	},
	{
		"id": "vn-school-635",
		"name": "THPT Sơn Động số 2",
		"province": "Bắc Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt son dong so 2 bac giang"
	},
	{
		"id": "vn-school-636",
		"name": "THCS Sơn Động",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs son dong bac giang"
	},
	{
		"id": "vn-school-637",
		"name": "Tiểu học Sơn Động 1",
		"province": "Bắc Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc son dong 1 bac giang"
	},
	{
		"id": "vn-school-638",
		"name": "THCS Trọng điểm TP. Bắc Giang",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp bac giang bac giang"
	},
	{
		"id": "vn-school-639",
		"name": "THCS Lê Quý Đôn - TP. Bắc Giang",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp bac giang bac giang"
	},
	{
		"id": "vn-school-640",
		"name": "THCS Nguyễn Du - TP. Bắc Giang",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp bac giang bac giang"
	},
	{
		"id": "vn-school-641",
		"name": "THCS Trần Phú - TP. Bắc Giang",
		"province": "Bắc Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp bac giang bac giang"
	},
	{
		"id": "vn-school-642",
		"name": "Tiểu học Kim Đồng - TP. Bắc Giang",
		"province": "Bắc Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp bac giang bac giang"
	},
	{
		"id": "vn-school-643",
		"name": "Tiểu học Lê Văn Tám - TP. Bắc Giang",
		"province": "Bắc Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp bac giang bac giang"
	},
	{
		"id": "vn-school-644",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Bắc Giang",
		"province": "Bắc Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp bac giang bac giang"
	},
	{
		"id": "vn-school-645",
		"name": "Tiểu học Trần Quốc Toản - TP. Bắc Giang",
		"province": "Bắc Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp bac giang bac giang"
	},
	{
		"id": "vn-school-646",
		"name": "Phổ thông Liên cấp Dân tộc Nội trú Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap dan toc noi tru bac kan bac kan lien cap k12"
	},
	{
		"id": "vn-school-647",
		"name": "THCS & THPT Chu Văn An - TP. Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp bac kan bac kan lien cap k12"
	},
	{
		"id": "vn-school-648",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp bac kan bac kan lien cap k12"
	},
	{
		"id": "vn-school-649",
		"name": "THPT Chuyên Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen bac kan bac kan"
	},
	{
		"id": "vn-school-650",
		"name": "THPT TP. Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp bac kan bac kan"
	},
	{
		"id": "vn-school-651",
		"name": "THPT Dân tộc Nội trú Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru bac kan bac kan"
	},
	{
		"id": "vn-school-652",
		"name": "THPT Nguyễn Trãi - TP. Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp bac kan bac kan"
	},
	{
		"id": "vn-school-653",
		"name": "THPT Trần Hưng Đạo - TP. Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp bac kan bac kan"
	},
	{
		"id": "vn-school-654",
		"name": "THPT Ba Bể số 1",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ba be so 1 bac kan"
	},
	{
		"id": "vn-school-655",
		"name": "THPT Ba Bể số 2",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ba be so 2 bac kan"
	},
	{
		"id": "vn-school-656",
		"name": "THCS Ba Bể",
		"province": "Bắc Kạn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ba be bac kan"
	},
	{
		"id": "vn-school-657",
		"name": "Tiểu học Ba Bể 1",
		"province": "Bắc Kạn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ba be 1 bac kan"
	},
	{
		"id": "vn-school-658",
		"name": "THPT Bạch Thông số 1",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bach thong so 1 bac kan"
	},
	{
		"id": "vn-school-659",
		"name": "THPT Bạch Thông số 2",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bach thong so 2 bac kan"
	},
	{
		"id": "vn-school-660",
		"name": "THCS Bạch Thông",
		"province": "Bắc Kạn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bach thong bac kan"
	},
	{
		"id": "vn-school-661",
		"name": "Tiểu học Bạch Thông 1",
		"province": "Bắc Kạn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bach thong 1 bac kan"
	},
	{
		"id": "vn-school-662",
		"name": "THPT Chợ Đồn số 1",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cho don so 1 bac kan"
	},
	{
		"id": "vn-school-663",
		"name": "THPT Chợ Đồn số 2",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cho don so 2 bac kan"
	},
	{
		"id": "vn-school-664",
		"name": "THCS Chợ Đồn",
		"province": "Bắc Kạn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cho don bac kan"
	},
	{
		"id": "vn-school-665",
		"name": "Tiểu học Chợ Đồn 1",
		"province": "Bắc Kạn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cho don 1 bac kan"
	},
	{
		"id": "vn-school-666",
		"name": "THPT Chợ Mới số 1",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cho moi so 1 bac kan"
	},
	{
		"id": "vn-school-667",
		"name": "THPT Chợ Mới số 2",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cho moi so 2 bac kan"
	},
	{
		"id": "vn-school-668",
		"name": "THCS Chợ Mới",
		"province": "Bắc Kạn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cho moi bac kan"
	},
	{
		"id": "vn-school-669",
		"name": "Tiểu học Chợ Mới 1",
		"province": "Bắc Kạn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cho moi 1 bac kan"
	},
	{
		"id": "vn-school-670",
		"name": "THPT Na Rì số 1",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt na ri so 1 bac kan"
	},
	{
		"id": "vn-school-671",
		"name": "THPT Na Rì số 2",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt na ri so 2 bac kan"
	},
	{
		"id": "vn-school-672",
		"name": "THCS Na Rì",
		"province": "Bắc Kạn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs na ri bac kan"
	},
	{
		"id": "vn-school-673",
		"name": "Tiểu học Na Rì 1",
		"province": "Bắc Kạn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc na ri 1 bac kan"
	},
	{
		"id": "vn-school-674",
		"name": "THPT Ngân Sơn số 1",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ngan son so 1 bac kan"
	},
	{
		"id": "vn-school-675",
		"name": "THPT Ngân Sơn số 2",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ngan son so 2 bac kan"
	},
	{
		"id": "vn-school-676",
		"name": "THCS Ngân Sơn",
		"province": "Bắc Kạn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ngan son bac kan"
	},
	{
		"id": "vn-school-677",
		"name": "Tiểu học Ngân Sơn 1",
		"province": "Bắc Kạn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ngan son 1 bac kan"
	},
	{
		"id": "vn-school-678",
		"name": "THPT Pác Nặm số 1",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt pac nam so 1 bac kan"
	},
	{
		"id": "vn-school-679",
		"name": "THPT Pác Nặm số 2",
		"province": "Bắc Kạn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt pac nam so 2 bac kan"
	},
	{
		"id": "vn-school-680",
		"name": "THCS Pác Nặm",
		"province": "Bắc Kạn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs pac nam bac kan"
	},
	{
		"id": "vn-school-681",
		"name": "Tiểu học Pác Nặm 1",
		"province": "Bắc Kạn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc pac nam 1 bac kan"
	},
	{
		"id": "vn-school-682",
		"name": "THCS Trọng điểm TP. Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp bac kan bac kan"
	},
	{
		"id": "vn-school-683",
		"name": "THCS Lê Quý Đôn - TP. Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp bac kan bac kan"
	},
	{
		"id": "vn-school-684",
		"name": "THCS Nguyễn Du - TP. Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp bac kan bac kan"
	},
	{
		"id": "vn-school-685",
		"name": "THCS Trần Phú - TP. Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp bac kan bac kan"
	},
	{
		"id": "vn-school-686",
		"name": "Tiểu học Kim Đồng - TP. Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp bac kan bac kan"
	},
	{
		"id": "vn-school-687",
		"name": "Tiểu học Lê Văn Tám - TP. Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp bac kan bac kan"
	},
	{
		"id": "vn-school-688",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp bac kan bac kan"
	},
	{
		"id": "vn-school-689",
		"name": "Tiểu học Trần Quốc Toản - TP. Bắc Kạn",
		"province": "Bắc Kạn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp bac kan bac kan"
	},
	{
		"id": "vn-school-690",
		"name": "Phổ thông Liên cấp Quốc tế Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te bac lieu bac lieu lien cap k12"
	},
	{
		"id": "vn-school-691",
		"name": "THCS & THPT Chu Văn An - TP. Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp bac lieu bac lieu lien cap k12"
	},
	{
		"id": "vn-school-692",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp bac lieu bac lieu lien cap k12"
	},
	{
		"id": "vn-school-693",
		"name": "THPT Chuyên Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen bac lieu bac lieu"
	},
	{
		"id": "vn-school-694",
		"name": "THPT TP. Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp bac lieu bac lieu"
	},
	{
		"id": "vn-school-695",
		"name": "THPT Dân tộc Nội trú Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru bac lieu bac lieu"
	},
	{
		"id": "vn-school-696",
		"name": "THPT Nguyễn Trãi - TP. Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp bac lieu bac lieu"
	},
	{
		"id": "vn-school-697",
		"name": "THPT Trần Hưng Đạo - TP. Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp bac lieu bac lieu"
	},
	{
		"id": "vn-school-698",
		"name": "THPT Giá Rai số 1",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt gia rai so 1 bac lieu"
	},
	{
		"id": "vn-school-699",
		"name": "THPT Giá Rai số 2",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt gia rai so 2 bac lieu"
	},
	{
		"id": "vn-school-700",
		"name": "THCS Giá Rai",
		"province": "Bạc Liêu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs gia rai bac lieu"
	},
	{
		"id": "vn-school-701",
		"name": "Tiểu học Giá Rai 1",
		"province": "Bạc Liêu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc gia rai 1 bac lieu"
	},
	{
		"id": "vn-school-702",
		"name": "THPT Hòa Bình số 1",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoa binh so 1 bac lieu"
	},
	{
		"id": "vn-school-703",
		"name": "THPT Hòa Bình số 2",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoa binh so 2 bac lieu"
	},
	{
		"id": "vn-school-704",
		"name": "THCS Hòa Bình",
		"province": "Bạc Liêu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hoa binh bac lieu"
	},
	{
		"id": "vn-school-705",
		"name": "Tiểu học Hòa Bình 1",
		"province": "Bạc Liêu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hoa binh 1 bac lieu"
	},
	{
		"id": "vn-school-706",
		"name": "THPT Vĩnh Lợi số 1",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh loi so 1 bac lieu"
	},
	{
		"id": "vn-school-707",
		"name": "THPT Vĩnh Lợi số 2",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh loi so 2 bac lieu"
	},
	{
		"id": "vn-school-708",
		"name": "THCS Vĩnh Lợi",
		"province": "Bạc Liêu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vinh loi bac lieu"
	},
	{
		"id": "vn-school-709",
		"name": "Tiểu học Vĩnh Lợi 1",
		"province": "Bạc Liêu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vinh loi 1 bac lieu"
	},
	{
		"id": "vn-school-710",
		"name": "THPT Đông Hải số 1",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong hai so 1 bac lieu"
	},
	{
		"id": "vn-school-711",
		"name": "THPT Đông Hải số 2",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong hai so 2 bac lieu"
	},
	{
		"id": "vn-school-712",
		"name": "THCS Đông Hải",
		"province": "Bạc Liêu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dong hai bac lieu"
	},
	{
		"id": "vn-school-713",
		"name": "Tiểu học Đông Hải 1",
		"province": "Bạc Liêu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dong hai 1 bac lieu"
	},
	{
		"id": "vn-school-714",
		"name": "THPT Phước Long số 1",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phuoc long so 1 bac lieu"
	},
	{
		"id": "vn-school-715",
		"name": "THPT Phước Long số 2",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phuoc long so 2 bac lieu"
	},
	{
		"id": "vn-school-716",
		"name": "THCS Phước Long",
		"province": "Bạc Liêu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phuoc long bac lieu"
	},
	{
		"id": "vn-school-717",
		"name": "Tiểu học Phước Long 1",
		"province": "Bạc Liêu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phuoc long 1 bac lieu"
	},
	{
		"id": "vn-school-718",
		"name": "THPT Hồng Dân số 1",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hong dan so 1 bac lieu"
	},
	{
		"id": "vn-school-719",
		"name": "THPT Hồng Dân số 2",
		"province": "Bạc Liêu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hong dan so 2 bac lieu"
	},
	{
		"id": "vn-school-720",
		"name": "THCS Hồng Dân",
		"province": "Bạc Liêu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hong dan bac lieu"
	},
	{
		"id": "vn-school-721",
		"name": "Tiểu học Hồng Dân 1",
		"province": "Bạc Liêu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hong dan 1 bac lieu"
	},
	{
		"id": "vn-school-722",
		"name": "THCS Trọng điểm TP. Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp bac lieu bac lieu"
	},
	{
		"id": "vn-school-723",
		"name": "THCS Lê Quý Đôn - TP. Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp bac lieu bac lieu"
	},
	{
		"id": "vn-school-724",
		"name": "THCS Nguyễn Du - TP. Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp bac lieu bac lieu"
	},
	{
		"id": "vn-school-725",
		"name": "THCS Trần Phú - TP. Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp bac lieu bac lieu"
	},
	{
		"id": "vn-school-726",
		"name": "Tiểu học Kim Đồng - TP. Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp bac lieu bac lieu"
	},
	{
		"id": "vn-school-727",
		"name": "Tiểu học Lê Văn Tám - TP. Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp bac lieu bac lieu"
	},
	{
		"id": "vn-school-728",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp bac lieu bac lieu"
	},
	{
		"id": "vn-school-729",
		"name": "Tiểu học Trần Quốc Toản - TP. Bạc Liêu",
		"province": "Bạc Liêu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp bac lieu bac lieu"
	},
	{
		"id": "vn-school-730",
		"name": "Phổ thông Liên cấp Hermann Gmeiner Bến Tre",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap hermann gmeiner ben tre ben tre lien cap k12"
	},
	{
		"id": "vn-school-731",
		"name": "THCS & THPT Chu Văn An - TP. Bến Tre",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp ben tre ben tre lien cap k12"
	},
	{
		"id": "vn-school-732",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Bến Tre",
		"province": "Bến Tre",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp ben tre ben tre lien cap k12"
	},
	{
		"id": "vn-school-733",
		"name": "THPT Chuyên Bến Tre",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen ben tre ben tre"
	},
	{
		"id": "vn-school-734",
		"name": "THPT TP. Bến Tre",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp ben tre ben tre"
	},
	{
		"id": "vn-school-735",
		"name": "THPT Dân tộc Nội trú Bến Tre",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru ben tre ben tre"
	},
	{
		"id": "vn-school-736",
		"name": "THPT Nguyễn Trãi - TP. Bến Tre",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp ben tre ben tre"
	},
	{
		"id": "vn-school-737",
		"name": "THPT Trần Hưng Đạo - TP. Bến Tre",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp ben tre ben tre"
	},
	{
		"id": "vn-school-738",
		"name": "THPT Châu Thành số 1",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 1 ben tre"
	},
	{
		"id": "vn-school-739",
		"name": "THPT Châu Thành số 2",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 2 ben tre"
	},
	{
		"id": "vn-school-740",
		"name": "THCS Châu Thành",
		"province": "Bến Tre",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chau thanh ben tre"
	},
	{
		"id": "vn-school-741",
		"name": "Tiểu học Châu Thành 1",
		"province": "Bến Tre",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chau thanh 1 ben tre"
	},
	{
		"id": "vn-school-742",
		"name": "THPT Chợ Lách số 1",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cho lach so 1 ben tre"
	},
	{
		"id": "vn-school-743",
		"name": "THPT Chợ Lách số 2",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cho lach so 2 ben tre"
	},
	{
		"id": "vn-school-744",
		"name": "THCS Chợ Lách",
		"province": "Bến Tre",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cho lach ben tre"
	},
	{
		"id": "vn-school-745",
		"name": "Tiểu học Chợ Lách 1",
		"province": "Bến Tre",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cho lach 1 ben tre"
	},
	{
		"id": "vn-school-746",
		"name": "THPT Mỏ Cày Nam số 1",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mo cay nam so 1 ben tre"
	},
	{
		"id": "vn-school-747",
		"name": "THPT Mỏ Cày Nam số 2",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mo cay nam so 2 ben tre"
	},
	{
		"id": "vn-school-748",
		"name": "THCS Mỏ Cày Nam",
		"province": "Bến Tre",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs mo cay nam ben tre"
	},
	{
		"id": "vn-school-749",
		"name": "Tiểu học Mỏ Cày Nam 1",
		"province": "Bến Tre",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc mo cay nam 1 ben tre"
	},
	{
		"id": "vn-school-750",
		"name": "THPT Mỏ Cày Bắc số 1",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mo cay bac so 1 ben tre"
	},
	{
		"id": "vn-school-751",
		"name": "THPT Mỏ Cày Bắc số 2",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mo cay bac so 2 ben tre"
	},
	{
		"id": "vn-school-752",
		"name": "THCS Mỏ Cày Bắc",
		"province": "Bến Tre",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs mo cay bac ben tre"
	},
	{
		"id": "vn-school-753",
		"name": "Tiểu học Mỏ Cày Bắc 1",
		"province": "Bến Tre",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc mo cay bac 1 ben tre"
	},
	{
		"id": "vn-school-754",
		"name": "THPT Giồng Trôm số 1",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt giong trom so 1 ben tre"
	},
	{
		"id": "vn-school-755",
		"name": "THPT Giồng Trôm số 2",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt giong trom so 2 ben tre"
	},
	{
		"id": "vn-school-756",
		"name": "THCS Giồng Trôm",
		"province": "Bến Tre",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs giong trom ben tre"
	},
	{
		"id": "vn-school-757",
		"name": "Tiểu học Giồng Trôm 1",
		"province": "Bến Tre",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc giong trom 1 ben tre"
	},
	{
		"id": "vn-school-758",
		"name": "THPT Bình Đại số 1",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh dai so 1 ben tre"
	},
	{
		"id": "vn-school-759",
		"name": "THPT Bình Đại số 2",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh dai so 2 ben tre"
	},
	{
		"id": "vn-school-760",
		"name": "THCS Bình Đại",
		"province": "Bến Tre",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs binh dai ben tre"
	},
	{
		"id": "vn-school-761",
		"name": "Tiểu học Bình Đại 1",
		"province": "Bến Tre",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc binh dai 1 ben tre"
	},
	{
		"id": "vn-school-762",
		"name": "THPT Ba Tri số 1",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ba tri so 1 ben tre"
	},
	{
		"id": "vn-school-763",
		"name": "THPT Ba Tri số 2",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ba tri so 2 ben tre"
	},
	{
		"id": "vn-school-764",
		"name": "THCS Ba Tri",
		"province": "Bến Tre",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ba tri ben tre"
	},
	{
		"id": "vn-school-765",
		"name": "Tiểu học Ba Tri 1",
		"province": "Bến Tre",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ba tri 1 ben tre"
	},
	{
		"id": "vn-school-766",
		"name": "THPT Thạnh Phú số 1",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh phu so 1 ben tre"
	},
	{
		"id": "vn-school-767",
		"name": "THPT Thạnh Phú số 2",
		"province": "Bến Tre",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh phu so 2 ben tre"
	},
	{
		"id": "vn-school-768",
		"name": "THCS Thạnh Phú",
		"province": "Bến Tre",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thanh phu ben tre"
	},
	{
		"id": "vn-school-769",
		"name": "Tiểu học Thạnh Phú 1",
		"province": "Bến Tre",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thanh phu 1 ben tre"
	},
	{
		"id": "vn-school-770",
		"name": "THCS Trọng điểm TP. Bến Tre",
		"province": "Bến Tre",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp ben tre ben tre"
	},
	{
		"id": "vn-school-771",
		"name": "THCS Lê Quý Đôn - TP. Bến Tre",
		"province": "Bến Tre",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp ben tre ben tre"
	},
	{
		"id": "vn-school-772",
		"name": "THCS Nguyễn Du - TP. Bến Tre",
		"province": "Bến Tre",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp ben tre ben tre"
	},
	{
		"id": "vn-school-773",
		"name": "THCS Trần Phú - TP. Bến Tre",
		"province": "Bến Tre",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp ben tre ben tre"
	},
	{
		"id": "vn-school-774",
		"name": "Tiểu học Kim Đồng - TP. Bến Tre",
		"province": "Bến Tre",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp ben tre ben tre"
	},
	{
		"id": "vn-school-775",
		"name": "Tiểu học Lê Văn Tám - TP. Bến Tre",
		"province": "Bến Tre",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp ben tre ben tre"
	},
	{
		"id": "vn-school-776",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Bến Tre",
		"province": "Bến Tre",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp ben tre ben tre"
	},
	{
		"id": "vn-school-777",
		"name": "Tiểu học Trần Quốc Toản - TP. Bến Tre",
		"province": "Bến Tre",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp ben tre ben tre"
	},
	{
		"id": "vn-school-778",
		"name": "Phổ thông Liên cấp FPT Quy Nhơn",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap fpt quy nhon binh dinh lien cap k12"
	},
	{
		"id": "vn-school-779",
		"name": "Phổ thông Liên cấp iSchool Quy Nhơn",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap ischool quy nhon binh dinh lien cap k12"
	},
	{
		"id": "vn-school-780",
		"name": "THCS & THPT Chu Văn An - Quy Nhơn",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - quy nhon binh dinh lien cap k12"
	},
	{
		"id": "vn-school-781",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Quy Nhơn",
		"province": "Bình Định",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - quy nhon binh dinh lien cap k12"
	},
	{
		"id": "vn-school-782",
		"name": "THPT Chuyên Lê Quý Đôn - Bình Định",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen le quy don - binh dinh binh dinh"
	},
	{
		"id": "vn-school-783",
		"name": "THPT Chuyên Chu Văn An - Bình Định",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen chu van an - binh dinh binh dinh"
	},
	{
		"id": "vn-school-784",
		"name": "THPT Quy Nhơn",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quy nhon binh dinh"
	},
	{
		"id": "vn-school-785",
		"name": "THPT Dân tộc Nội trú Bình Định",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru binh dinh binh dinh"
	},
	{
		"id": "vn-school-786",
		"name": "THPT Nguyễn Trãi - Quy Nhơn",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - quy nhon binh dinh"
	},
	{
		"id": "vn-school-787",
		"name": "THPT Trần Hưng Đạo - Quy Nhơn",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - quy nhon binh dinh"
	},
	{
		"id": "vn-school-788",
		"name": "THPT An Nhơn số 1",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt an nhon so 1 binh dinh"
	},
	{
		"id": "vn-school-789",
		"name": "THPT An Nhơn số 2",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt an nhon so 2 binh dinh"
	},
	{
		"id": "vn-school-790",
		"name": "THCS An Nhơn",
		"province": "Bình Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs an nhon binh dinh"
	},
	{
		"id": "vn-school-791",
		"name": "Tiểu học An Nhơn 1",
		"province": "Bình Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc an nhon 1 binh dinh"
	},
	{
		"id": "vn-school-792",
		"name": "THPT Hoài Nhơn số 1",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoai nhon so 1 binh dinh"
	},
	{
		"id": "vn-school-793",
		"name": "THPT Hoài Nhơn số 2",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoai nhon so 2 binh dinh"
	},
	{
		"id": "vn-school-794",
		"name": "THCS Hoài Nhơn",
		"province": "Bình Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hoai nhon binh dinh"
	},
	{
		"id": "vn-school-795",
		"name": "Tiểu học Hoài Nhơn 1",
		"province": "Bình Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hoai nhon 1 binh dinh"
	},
	{
		"id": "vn-school-796",
		"name": "THPT Tây Sơn số 1",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tay son so 1 binh dinh"
	},
	{
		"id": "vn-school-797",
		"name": "THPT Tây Sơn số 2",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tay son so 2 binh dinh"
	},
	{
		"id": "vn-school-798",
		"name": "THCS Tây Sơn",
		"province": "Bình Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tay son binh dinh"
	},
	{
		"id": "vn-school-799",
		"name": "Tiểu học Tây Sơn 1",
		"province": "Bình Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tay son 1 binh dinh"
	},
	{
		"id": "vn-school-800",
		"name": "THPT Phù Cát số 1",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu cat so 1 binh dinh"
	},
	{
		"id": "vn-school-801",
		"name": "THPT Phù Cát số 2",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu cat so 2 binh dinh"
	},
	{
		"id": "vn-school-802",
		"name": "THCS Phù Cát",
		"province": "Bình Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu cat binh dinh"
	},
	{
		"id": "vn-school-803",
		"name": "Tiểu học Phù Cát 1",
		"province": "Bình Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu cat 1 binh dinh"
	},
	{
		"id": "vn-school-804",
		"name": "THPT Phù Mỹ số 1",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu my so 1 binh dinh"
	},
	{
		"id": "vn-school-805",
		"name": "THPT Phù Mỹ số 2",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu my so 2 binh dinh"
	},
	{
		"id": "vn-school-806",
		"name": "THCS Phù Mỹ",
		"province": "Bình Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu my binh dinh"
	},
	{
		"id": "vn-school-807",
		"name": "Tiểu học Phù Mỹ 1",
		"province": "Bình Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu my 1 binh dinh"
	},
	{
		"id": "vn-school-808",
		"name": "THPT Tuy Phước số 1",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tuy phuoc so 1 binh dinh"
	},
	{
		"id": "vn-school-809",
		"name": "THPT Tuy Phước số 2",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tuy phuoc so 2 binh dinh"
	},
	{
		"id": "vn-school-810",
		"name": "THCS Tuy Phước",
		"province": "Bình Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tuy phuoc binh dinh"
	},
	{
		"id": "vn-school-811",
		"name": "Tiểu học Tuy Phước 1",
		"province": "Bình Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tuy phuoc 1 binh dinh"
	},
	{
		"id": "vn-school-812",
		"name": "THPT Vĩnh Thạnh số 1",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh thanh so 1 binh dinh"
	},
	{
		"id": "vn-school-813",
		"name": "THPT Vĩnh Thạnh số 2",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh thanh so 2 binh dinh"
	},
	{
		"id": "vn-school-814",
		"name": "THCS Vĩnh Thạnh",
		"province": "Bình Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vinh thanh binh dinh"
	},
	{
		"id": "vn-school-815",
		"name": "Tiểu học Vĩnh Thạnh 1",
		"province": "Bình Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vinh thanh 1 binh dinh"
	},
	{
		"id": "vn-school-816",
		"name": "THPT Hoài Ân số 1",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoai an so 1 binh dinh"
	},
	{
		"id": "vn-school-817",
		"name": "THPT Hoài Ân số 2",
		"province": "Bình Định",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoai an so 2 binh dinh"
	},
	{
		"id": "vn-school-818",
		"name": "THCS Hoài Ân",
		"province": "Bình Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hoai an binh dinh"
	},
	{
		"id": "vn-school-819",
		"name": "Tiểu học Hoài Ân 1",
		"province": "Bình Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hoai an 1 binh dinh"
	},
	{
		"id": "vn-school-820",
		"name": "THCS Trọng điểm Quy Nhơn",
		"province": "Bình Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem quy nhon binh dinh"
	},
	{
		"id": "vn-school-821",
		"name": "THCS Lê Quý Đôn - Quy Nhơn",
		"province": "Bình Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - quy nhon binh dinh"
	},
	{
		"id": "vn-school-822",
		"name": "THCS Nguyễn Du - Quy Nhơn",
		"province": "Bình Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - quy nhon binh dinh"
	},
	{
		"id": "vn-school-823",
		"name": "THCS Trần Phú - Quy Nhơn",
		"province": "Bình Định",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - quy nhon binh dinh"
	},
	{
		"id": "vn-school-824",
		"name": "Tiểu học Kim Đồng - Quy Nhơn",
		"province": "Bình Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - quy nhon binh dinh"
	},
	{
		"id": "vn-school-825",
		"name": "Tiểu học Lê Văn Tám - Quy Nhơn",
		"province": "Bình Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - quy nhon binh dinh"
	},
	{
		"id": "vn-school-826",
		"name": "Tiểu học Nguyễn Văn Trỗi - Quy Nhơn",
		"province": "Bình Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - quy nhon binh dinh"
	},
	{
		"id": "vn-school-827",
		"name": "Tiểu học Trần Quốc Toản - Quy Nhơn",
		"province": "Bình Định",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - quy nhon binh dinh"
	},
	{
		"id": "vn-school-828",
		"name": "Phổ thông Liên cấp Ngô Thời Nhiệm Bình Dương",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap ngo thoi nhiem binh duong binh duong lien cap k12"
	},
	{
		"id": "vn-school-829",
		"name": "Phổ thông Liên cấp Nguyễn Khuyến Bình Dương",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap nguyen khuyen binh duong binh duong lien cap k12"
	},
	{
		"id": "vn-school-830",
		"name": "Phổ thông Liên cấp Pétrus Ký",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap petrus ky binh duong lien cap k12"
	},
	{
		"id": "vn-school-831",
		"name": "THCS & THPT Chu Văn An - Thủ Dầu Một",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - thu dau mot binh duong lien cap k12"
	},
	{
		"id": "vn-school-832",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Thủ Dầu Một",
		"province": "Bình Dương",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - thu dau mot binh duong lien cap k12"
	},
	{
		"id": "vn-school-833",
		"name": "THPT Chuyên Hùng Vương - Bình Dương",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen hung vuong - binh duong binh duong"
	},
	{
		"id": "vn-school-834",
		"name": "THPT Thủ Dầu Một",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thu dau mot binh duong"
	},
	{
		"id": "vn-school-835",
		"name": "THPT Dân tộc Nội trú Bình Dương",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru binh duong binh duong"
	},
	{
		"id": "vn-school-836",
		"name": "THPT Nguyễn Trãi - Thủ Dầu Một",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - thu dau mot binh duong"
	},
	{
		"id": "vn-school-837",
		"name": "THPT Trần Hưng Đạo - Thủ Dầu Một",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - thu dau mot binh duong"
	},
	{
		"id": "vn-school-838",
		"name": "THPT Dĩ An số 1",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt di an so 1 binh duong"
	},
	{
		"id": "vn-school-839",
		"name": "THPT Dĩ An số 2",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt di an so 2 binh duong"
	},
	{
		"id": "vn-school-840",
		"name": "THCS Dĩ An",
		"province": "Bình Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs di an binh duong"
	},
	{
		"id": "vn-school-841",
		"name": "Tiểu học Dĩ An 1",
		"province": "Bình Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc di an 1 binh duong"
	},
	{
		"id": "vn-school-842",
		"name": "THPT Thuận An số 1",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuan an so 1 binh duong"
	},
	{
		"id": "vn-school-843",
		"name": "THPT Thuận An số 2",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuan an so 2 binh duong"
	},
	{
		"id": "vn-school-844",
		"name": "THCS Thuận An",
		"province": "Bình Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thuan an binh duong"
	},
	{
		"id": "vn-school-845",
		"name": "Tiểu học Thuận An 1",
		"province": "Bình Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thuan an 1 binh duong"
	},
	{
		"id": "vn-school-846",
		"name": "THPT Tân Uyên số 1",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan uyen so 1 binh duong"
	},
	{
		"id": "vn-school-847",
		"name": "THPT Tân Uyên số 2",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan uyen so 2 binh duong"
	},
	{
		"id": "vn-school-848",
		"name": "THCS Tân Uyên",
		"province": "Bình Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan uyen binh duong"
	},
	{
		"id": "vn-school-849",
		"name": "Tiểu học Tân Uyên 1",
		"province": "Bình Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan uyen 1 binh duong"
	},
	{
		"id": "vn-school-850",
		"name": "THPT Bến Cát số 1",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ben cat so 1 binh duong"
	},
	{
		"id": "vn-school-851",
		"name": "THPT Bến Cát số 2",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ben cat so 2 binh duong"
	},
	{
		"id": "vn-school-852",
		"name": "THCS Bến Cát",
		"province": "Bình Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ben cat binh duong"
	},
	{
		"id": "vn-school-853",
		"name": "Tiểu học Bến Cát 1",
		"province": "Bình Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ben cat 1 binh duong"
	},
	{
		"id": "vn-school-854",
		"name": "THPT Bàu Bàng số 1",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bau bang so 1 binh duong"
	},
	{
		"id": "vn-school-855",
		"name": "THPT Bàu Bàng số 2",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bau bang so 2 binh duong"
	},
	{
		"id": "vn-school-856",
		"name": "THCS Bàu Bàng",
		"province": "Bình Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bau bang binh duong"
	},
	{
		"id": "vn-school-857",
		"name": "Tiểu học Bàu Bàng 1",
		"province": "Bình Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bau bang 1 binh duong"
	},
	{
		"id": "vn-school-858",
		"name": "THPT Bắc Tân Uyên số 1",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac tan uyen so 1 binh duong"
	},
	{
		"id": "vn-school-859",
		"name": "THPT Bắc Tân Uyên số 2",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac tan uyen so 2 binh duong"
	},
	{
		"id": "vn-school-860",
		"name": "THCS Bắc Tân Uyên",
		"province": "Bình Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bac tan uyen binh duong"
	},
	{
		"id": "vn-school-861",
		"name": "Tiểu học Bắc Tân Uyên 1",
		"province": "Bình Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bac tan uyen 1 binh duong"
	},
	{
		"id": "vn-school-862",
		"name": "THPT Phú Giáo số 1",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu giao so 1 binh duong"
	},
	{
		"id": "vn-school-863",
		"name": "THPT Phú Giáo số 2",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu giao so 2 binh duong"
	},
	{
		"id": "vn-school-864",
		"name": "THCS Phú Giáo",
		"province": "Bình Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu giao binh duong"
	},
	{
		"id": "vn-school-865",
		"name": "Tiểu học Phú Giáo 1",
		"province": "Bình Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu giao 1 binh duong"
	},
	{
		"id": "vn-school-866",
		"name": "THPT Dầu Tiếng số 1",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dau tieng so 1 binh duong"
	},
	{
		"id": "vn-school-867",
		"name": "THPT Dầu Tiếng số 2",
		"province": "Bình Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dau tieng so 2 binh duong"
	},
	{
		"id": "vn-school-868",
		"name": "THCS Dầu Tiếng",
		"province": "Bình Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dau tieng binh duong"
	},
	{
		"id": "vn-school-869",
		"name": "Tiểu học Dầu Tiếng 1",
		"province": "Bình Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dau tieng 1 binh duong"
	},
	{
		"id": "vn-school-870",
		"name": "THCS Trọng điểm Thủ Dầu Một",
		"province": "Bình Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem thu dau mot binh duong"
	},
	{
		"id": "vn-school-871",
		"name": "THCS Lê Quý Đôn - Thủ Dầu Một",
		"province": "Bình Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - thu dau mot binh duong"
	},
	{
		"id": "vn-school-872",
		"name": "THCS Nguyễn Du - Thủ Dầu Một",
		"province": "Bình Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - thu dau mot binh duong"
	},
	{
		"id": "vn-school-873",
		"name": "THCS Trần Phú - Thủ Dầu Một",
		"province": "Bình Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - thu dau mot binh duong"
	},
	{
		"id": "vn-school-874",
		"name": "Tiểu học Kim Đồng - Thủ Dầu Một",
		"province": "Bình Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - thu dau mot binh duong"
	},
	{
		"id": "vn-school-875",
		"name": "Tiểu học Lê Văn Tám - Thủ Dầu Một",
		"province": "Bình Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - thu dau mot binh duong"
	},
	{
		"id": "vn-school-876",
		"name": "Tiểu học Nguyễn Văn Trỗi - Thủ Dầu Một",
		"province": "Bình Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - thu dau mot binh duong"
	},
	{
		"id": "vn-school-877",
		"name": "Tiểu học Trần Quốc Toản - Thủ Dầu Một",
		"province": "Bình Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - thu dau mot binh duong"
	},
	{
		"id": "vn-school-878",
		"name": "Phổ thông Liên cấp Quang Trung - Bình Phước",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quang trung - binh phuoc binh phuoc lien cap k12"
	},
	{
		"id": "vn-school-879",
		"name": "THCS & THPT Chu Văn An - Đồng Xoài",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - dong xoai binh phuoc lien cap k12"
	},
	{
		"id": "vn-school-880",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Đồng Xoài",
		"province": "Bình Phước",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - dong xoai binh phuoc lien cap k12"
	},
	{
		"id": "vn-school-881",
		"name": "THPT Chuyên Quang Trung",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen quang trung binh phuoc"
	},
	{
		"id": "vn-school-882",
		"name": "THPT Chuyên Bình Long",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen binh long binh phuoc"
	},
	{
		"id": "vn-school-883",
		"name": "THPT Đồng Xoài",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong xoai binh phuoc"
	},
	{
		"id": "vn-school-884",
		"name": "THPT Dân tộc Nội trú Bình Phước",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru binh phuoc binh phuoc"
	},
	{
		"id": "vn-school-885",
		"name": "THPT Nguyễn Trãi - Đồng Xoài",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - dong xoai binh phuoc"
	},
	{
		"id": "vn-school-886",
		"name": "THPT Trần Hưng Đạo - Đồng Xoài",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - dong xoai binh phuoc"
	},
	{
		"id": "vn-school-887",
		"name": "THPT Phước Long số 1",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phuoc long so 1 binh phuoc"
	},
	{
		"id": "vn-school-888",
		"name": "THPT Phước Long số 2",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phuoc long so 2 binh phuoc"
	},
	{
		"id": "vn-school-889",
		"name": "THCS Phước Long",
		"province": "Bình Phước",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phuoc long binh phuoc"
	},
	{
		"id": "vn-school-890",
		"name": "Tiểu học Phước Long 1",
		"province": "Bình Phước",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phuoc long 1 binh phuoc"
	},
	{
		"id": "vn-school-891",
		"name": "THPT Bình Long số 1",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh long so 1 binh phuoc"
	},
	{
		"id": "vn-school-892",
		"name": "THPT Bình Long số 2",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh long so 2 binh phuoc"
	},
	{
		"id": "vn-school-893",
		"name": "THCS Bình Long",
		"province": "Bình Phước",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs binh long binh phuoc"
	},
	{
		"id": "vn-school-894",
		"name": "Tiểu học Bình Long 1",
		"province": "Bình Phước",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc binh long 1 binh phuoc"
	},
	{
		"id": "vn-school-895",
		"name": "THPT Chơn Thành số 1",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chon thanh so 1 binh phuoc"
	},
	{
		"id": "vn-school-896",
		"name": "THPT Chơn Thành số 2",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chon thanh so 2 binh phuoc"
	},
	{
		"id": "vn-school-897",
		"name": "THCS Chơn Thành",
		"province": "Bình Phước",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chon thanh binh phuoc"
	},
	{
		"id": "vn-school-898",
		"name": "Tiểu học Chơn Thành 1",
		"province": "Bình Phước",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chon thanh 1 binh phuoc"
	},
	{
		"id": "vn-school-899",
		"name": "THPT Đồng Phú số 1",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong phu so 1 binh phuoc"
	},
	{
		"id": "vn-school-900",
		"name": "THPT Đồng Phú số 2",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong phu so 2 binh phuoc"
	},
	{
		"id": "vn-school-901",
		"name": "THCS Đồng Phú",
		"province": "Bình Phước",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dong phu binh phuoc"
	},
	{
		"id": "vn-school-902",
		"name": "Tiểu học Đồng Phú 1",
		"province": "Bình Phước",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dong phu 1 binh phuoc"
	},
	{
		"id": "vn-school-903",
		"name": "THPT Hớn Quản số 1",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hon quan so 1 binh phuoc"
	},
	{
		"id": "vn-school-904",
		"name": "THPT Hớn Quản số 2",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hon quan so 2 binh phuoc"
	},
	{
		"id": "vn-school-905",
		"name": "THCS Hớn Quản",
		"province": "Bình Phước",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hon quan binh phuoc"
	},
	{
		"id": "vn-school-906",
		"name": "Tiểu học Hớn Quản 1",
		"province": "Bình Phước",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hon quan 1 binh phuoc"
	},
	{
		"id": "vn-school-907",
		"name": "THPT Lộc Ninh số 1",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt loc ninh so 1 binh phuoc"
	},
	{
		"id": "vn-school-908",
		"name": "THPT Lộc Ninh số 2",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt loc ninh so 2 binh phuoc"
	},
	{
		"id": "vn-school-909",
		"name": "THCS Lộc Ninh",
		"province": "Bình Phước",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs loc ninh binh phuoc"
	},
	{
		"id": "vn-school-910",
		"name": "Tiểu học Lộc Ninh 1",
		"province": "Bình Phước",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc loc ninh 1 binh phuoc"
	},
	{
		"id": "vn-school-911",
		"name": "THPT Bù Đăng số 1",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bu dang so 1 binh phuoc"
	},
	{
		"id": "vn-school-912",
		"name": "THPT Bù Đăng số 2",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bu dang so 2 binh phuoc"
	},
	{
		"id": "vn-school-913",
		"name": "THCS Bù Đăng",
		"province": "Bình Phước",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bu dang binh phuoc"
	},
	{
		"id": "vn-school-914",
		"name": "Tiểu học Bù Đăng 1",
		"province": "Bình Phước",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bu dang 1 binh phuoc"
	},
	{
		"id": "vn-school-915",
		"name": "THPT Bù Đốp số 1",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bu dop so 1 binh phuoc"
	},
	{
		"id": "vn-school-916",
		"name": "THPT Bù Đốp số 2",
		"province": "Bình Phước",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bu dop so 2 binh phuoc"
	},
	{
		"id": "vn-school-917",
		"name": "THCS Bù Đốp",
		"province": "Bình Phước",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bu dop binh phuoc"
	},
	{
		"id": "vn-school-918",
		"name": "Tiểu học Bù Đốp 1",
		"province": "Bình Phước",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bu dop 1 binh phuoc"
	},
	{
		"id": "vn-school-919",
		"name": "THCS Trọng điểm Đồng Xoài",
		"province": "Bình Phước",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem dong xoai binh phuoc"
	},
	{
		"id": "vn-school-920",
		"name": "THCS Lê Quý Đôn - Đồng Xoài",
		"province": "Bình Phước",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - dong xoai binh phuoc"
	},
	{
		"id": "vn-school-921",
		"name": "THCS Nguyễn Du - Đồng Xoài",
		"province": "Bình Phước",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - dong xoai binh phuoc"
	},
	{
		"id": "vn-school-922",
		"name": "THCS Trần Phú - Đồng Xoài",
		"province": "Bình Phước",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - dong xoai binh phuoc"
	},
	{
		"id": "vn-school-923",
		"name": "Tiểu học Kim Đồng - Đồng Xoài",
		"province": "Bình Phước",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - dong xoai binh phuoc"
	},
	{
		"id": "vn-school-924",
		"name": "Tiểu học Lê Văn Tám - Đồng Xoài",
		"province": "Bình Phước",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - dong xoai binh phuoc"
	},
	{
		"id": "vn-school-925",
		"name": "Tiểu học Nguyễn Văn Trỗi - Đồng Xoài",
		"province": "Bình Phước",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - dong xoai binh phuoc"
	},
	{
		"id": "vn-school-926",
		"name": "Tiểu học Trần Quốc Toản - Đồng Xoài",
		"province": "Bình Phước",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - dong xoai binh phuoc"
	},
	{
		"id": "vn-school-927",
		"name": "Phổ thông Liên cấp Lê Quý Đôn - Phan Thiết",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap le quy don - phan thiet binh thuan lien cap k12"
	},
	{
		"id": "vn-school-928",
		"name": "THCS & THPT Chu Văn An - Phan Thiết",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - phan thiet binh thuan lien cap k12"
	},
	{
		"id": "vn-school-929",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Phan Thiết",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - phan thiet binh thuan lien cap k12"
	},
	{
		"id": "vn-school-930",
		"name": "THPT Chuyên Trần Hưng Đạo",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen tran hung dao binh thuan"
	},
	{
		"id": "vn-school-931",
		"name": "THPT Phan Thiết",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phan thiet binh thuan"
	},
	{
		"id": "vn-school-932",
		"name": "THPT Dân tộc Nội trú Bình Thuận",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru binh thuan binh thuan"
	},
	{
		"id": "vn-school-933",
		"name": "THPT Nguyễn Trãi - Phan Thiết",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - phan thiet binh thuan"
	},
	{
		"id": "vn-school-934",
		"name": "THPT Trần Hưng Đạo - Phan Thiết",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - phan thiet binh thuan"
	},
	{
		"id": "vn-school-935",
		"name": "THPT La Gi số 1",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt la gi so 1 binh thuan"
	},
	{
		"id": "vn-school-936",
		"name": "THPT La Gi số 2",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt la gi so 2 binh thuan"
	},
	{
		"id": "vn-school-937",
		"name": "THCS La Gi",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs la gi binh thuan"
	},
	{
		"id": "vn-school-938",
		"name": "Tiểu học La Gi 1",
		"province": "Bình Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc la gi 1 binh thuan"
	},
	{
		"id": "vn-school-939",
		"name": "THPT Tuy Phong số 1",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tuy phong so 1 binh thuan"
	},
	{
		"id": "vn-school-940",
		"name": "THPT Tuy Phong số 2",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tuy phong so 2 binh thuan"
	},
	{
		"id": "vn-school-941",
		"name": "THCS Tuy Phong",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tuy phong binh thuan"
	},
	{
		"id": "vn-school-942",
		"name": "Tiểu học Tuy Phong 1",
		"province": "Bình Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tuy phong 1 binh thuan"
	},
	{
		"id": "vn-school-943",
		"name": "THPT Bắc Bình số 1",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac binh so 1 binh thuan"
	},
	{
		"id": "vn-school-944",
		"name": "THPT Bắc Bình số 2",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac binh so 2 binh thuan"
	},
	{
		"id": "vn-school-945",
		"name": "THCS Bắc Bình",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bac binh binh thuan"
	},
	{
		"id": "vn-school-946",
		"name": "Tiểu học Bắc Bình 1",
		"province": "Bình Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bac binh 1 binh thuan"
	},
	{
		"id": "vn-school-947",
		"name": "THPT Hàm Thuận Bắc số 1",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ham thuan bac so 1 binh thuan"
	},
	{
		"id": "vn-school-948",
		"name": "THPT Hàm Thuận Bắc số 2",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ham thuan bac so 2 binh thuan"
	},
	{
		"id": "vn-school-949",
		"name": "THCS Hàm Thuận Bắc",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ham thuan bac binh thuan"
	},
	{
		"id": "vn-school-950",
		"name": "Tiểu học Hàm Thuận Bắc 1",
		"province": "Bình Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ham thuan bac 1 binh thuan"
	},
	{
		"id": "vn-school-951",
		"name": "THPT Hàm Thuận Nam số 1",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ham thuan nam so 1 binh thuan"
	},
	{
		"id": "vn-school-952",
		"name": "THPT Hàm Thuận Nam số 2",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ham thuan nam so 2 binh thuan"
	},
	{
		"id": "vn-school-953",
		"name": "THCS Hàm Thuận Nam",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ham thuan nam binh thuan"
	},
	{
		"id": "vn-school-954",
		"name": "Tiểu học Hàm Thuận Nam 1",
		"province": "Bình Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ham thuan nam 1 binh thuan"
	},
	{
		"id": "vn-school-955",
		"name": "THPT Tánh Linh số 1",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tanh linh so 1 binh thuan"
	},
	{
		"id": "vn-school-956",
		"name": "THPT Tánh Linh số 2",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tanh linh so 2 binh thuan"
	},
	{
		"id": "vn-school-957",
		"name": "THCS Tánh Linh",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tanh linh binh thuan"
	},
	{
		"id": "vn-school-958",
		"name": "Tiểu học Tánh Linh 1",
		"province": "Bình Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tanh linh 1 binh thuan"
	},
	{
		"id": "vn-school-959",
		"name": "THPT Đức Linh số 1",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc linh so 1 binh thuan"
	},
	{
		"id": "vn-school-960",
		"name": "THPT Đức Linh số 2",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc linh so 2 binh thuan"
	},
	{
		"id": "vn-school-961",
		"name": "THCS Đức Linh",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs duc linh binh thuan"
	},
	{
		"id": "vn-school-962",
		"name": "Tiểu học Đức Linh 1",
		"province": "Bình Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc duc linh 1 binh thuan"
	},
	{
		"id": "vn-school-963",
		"name": "THPT Hàm Tân số 1",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ham tan so 1 binh thuan"
	},
	{
		"id": "vn-school-964",
		"name": "THPT Hàm Tân số 2",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ham tan so 2 binh thuan"
	},
	{
		"id": "vn-school-965",
		"name": "THCS Hàm Tân",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ham tan binh thuan"
	},
	{
		"id": "vn-school-966",
		"name": "Tiểu học Hàm Tân 1",
		"province": "Bình Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ham tan 1 binh thuan"
	},
	{
		"id": "vn-school-967",
		"name": "THPT Phú Quý số 1",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu quy so 1 binh thuan"
	},
	{
		"id": "vn-school-968",
		"name": "THPT Phú Quý số 2",
		"province": "Bình Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu quy so 2 binh thuan"
	},
	{
		"id": "vn-school-969",
		"name": "THCS Phú Quý",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu quy binh thuan"
	},
	{
		"id": "vn-school-970",
		"name": "Tiểu học Phú Quý 1",
		"province": "Bình Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu quy 1 binh thuan"
	},
	{
		"id": "vn-school-971",
		"name": "THCS Trọng điểm Phan Thiết",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem phan thiet binh thuan"
	},
	{
		"id": "vn-school-972",
		"name": "THCS Lê Quý Đôn - Phan Thiết",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - phan thiet binh thuan"
	},
	{
		"id": "vn-school-973",
		"name": "THCS Nguyễn Du - Phan Thiết",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - phan thiet binh thuan"
	},
	{
		"id": "vn-school-974",
		"name": "THCS Trần Phú - Phan Thiết",
		"province": "Bình Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - phan thiet binh thuan"
	},
	{
		"id": "vn-school-975",
		"name": "Tiểu học Kim Đồng - Phan Thiết",
		"province": "Bình Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - phan thiet binh thuan"
	},
	{
		"id": "vn-school-976",
		"name": "Tiểu học Lê Văn Tám - Phan Thiết",
		"province": "Bình Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - phan thiet binh thuan"
	},
	{
		"id": "vn-school-977",
		"name": "Tiểu học Nguyễn Văn Trỗi - Phan Thiết",
		"province": "Bình Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - phan thiet binh thuan"
	},
	{
		"id": "vn-school-978",
		"name": "Tiểu học Trần Quốc Toản - Phan Thiết",
		"province": "Bình Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - phan thiet binh thuan"
	},
	{
		"id": "vn-school-979",
		"name": "Phổ thông Liên cấp Hermann Gmeiner Cà Mau",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap hermann gmeiner ca mau ca mau lien cap k12"
	},
	{
		"id": "vn-school-980",
		"name": "THCS & THPT Chu Văn An - TP. Cà Mau",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp ca mau ca mau lien cap k12"
	},
	{
		"id": "vn-school-981",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Cà Mau",
		"province": "Cà Mau",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp ca mau ca mau lien cap k12"
	},
	{
		"id": "vn-school-982",
		"name": "THPT Chuyên Phan Ngọc Hiển",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen phan ngoc hien ca mau"
	},
	{
		"id": "vn-school-983",
		"name": "THPT TP. Cà Mau",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp ca mau ca mau"
	},
	{
		"id": "vn-school-984",
		"name": "THPT Dân tộc Nội trú Cà Mau",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru ca mau ca mau"
	},
	{
		"id": "vn-school-985",
		"name": "THPT Nguyễn Trãi - TP. Cà Mau",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp ca mau ca mau"
	},
	{
		"id": "vn-school-986",
		"name": "THPT Trần Hưng Đạo - TP. Cà Mau",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp ca mau ca mau"
	},
	{
		"id": "vn-school-987",
		"name": "THPT Năm Căn số 1",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nam can so 1 ca mau"
	},
	{
		"id": "vn-school-988",
		"name": "THPT Năm Căn số 2",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nam can so 2 ca mau"
	},
	{
		"id": "vn-school-989",
		"name": "THCS Năm Căn",
		"province": "Cà Mau",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nam can ca mau"
	},
	{
		"id": "vn-school-990",
		"name": "Tiểu học Năm Căn 1",
		"province": "Cà Mau",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nam can 1 ca mau"
	},
	{
		"id": "vn-school-991",
		"name": "THPT Cái Nước số 1",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cai nuoc so 1 ca mau"
	},
	{
		"id": "vn-school-992",
		"name": "THPT Cái Nước số 2",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cai nuoc so 2 ca mau"
	},
	{
		"id": "vn-school-993",
		"name": "THCS Cái Nước",
		"province": "Cà Mau",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cai nuoc ca mau"
	},
	{
		"id": "vn-school-994",
		"name": "Tiểu học Cái Nước 1",
		"province": "Cà Mau",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cai nuoc 1 ca mau"
	},
	{
		"id": "vn-school-995",
		"name": "THPT Đầm Dơi số 1",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dam doi so 1 ca mau"
	},
	{
		"id": "vn-school-996",
		"name": "THPT Đầm Dơi số 2",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dam doi so 2 ca mau"
	},
	{
		"id": "vn-school-997",
		"name": "THCS Đầm Dơi",
		"province": "Cà Mau",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dam doi ca mau"
	},
	{
		"id": "vn-school-998",
		"name": "Tiểu học Đầm Dơi 1",
		"province": "Cà Mau",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dam doi 1 ca mau"
	},
	{
		"id": "vn-school-999",
		"name": "THPT Ngọc Hiển số 1",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ngoc hien so 1 ca mau"
	},
	{
		"id": "vn-school-1000",
		"name": "THPT Ngọc Hiển số 2",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ngoc hien so 2 ca mau"
	},
	{
		"id": "vn-school-1001",
		"name": "THCS Ngọc Hiển",
		"province": "Cà Mau",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ngoc hien ca mau"
	},
	{
		"id": "vn-school-1002",
		"name": "Tiểu học Ngọc Hiển 1",
		"province": "Cà Mau",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ngoc hien 1 ca mau"
	},
	{
		"id": "vn-school-1003",
		"name": "THPT Phú Tân số 1",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu tan so 1 ca mau"
	},
	{
		"id": "vn-school-1004",
		"name": "THPT Phú Tân số 2",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu tan so 2 ca mau"
	},
	{
		"id": "vn-school-1005",
		"name": "THCS Phú Tân",
		"province": "Cà Mau",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu tan ca mau"
	},
	{
		"id": "vn-school-1006",
		"name": "Tiểu học Phú Tân 1",
		"province": "Cà Mau",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu tan 1 ca mau"
	},
	{
		"id": "vn-school-1007",
		"name": "THPT Thới Bình số 1",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thoi binh so 1 ca mau"
	},
	{
		"id": "vn-school-1008",
		"name": "THPT Thới Bình số 2",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thoi binh so 2 ca mau"
	},
	{
		"id": "vn-school-1009",
		"name": "THCS Thới Bình",
		"province": "Cà Mau",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thoi binh ca mau"
	},
	{
		"id": "vn-school-1010",
		"name": "Tiểu học Thới Bình 1",
		"province": "Cà Mau",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thoi binh 1 ca mau"
	},
	{
		"id": "vn-school-1011",
		"name": "THPT Trần Văn Thời số 1",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran van thoi so 1 ca mau"
	},
	{
		"id": "vn-school-1012",
		"name": "THPT Trần Văn Thời số 2",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran van thoi so 2 ca mau"
	},
	{
		"id": "vn-school-1013",
		"name": "THCS Trần Văn Thời",
		"province": "Cà Mau",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran van thoi ca mau"
	},
	{
		"id": "vn-school-1014",
		"name": "Tiểu học Trần Văn Thời 1",
		"province": "Cà Mau",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran van thoi 1 ca mau"
	},
	{
		"id": "vn-school-1015",
		"name": "THPT U Minh số 1",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt u minh so 1 ca mau"
	},
	{
		"id": "vn-school-1016",
		"name": "THPT U Minh số 2",
		"province": "Cà Mau",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt u minh so 2 ca mau"
	},
	{
		"id": "vn-school-1017",
		"name": "THCS U Minh",
		"province": "Cà Mau",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs u minh ca mau"
	},
	{
		"id": "vn-school-1018",
		"name": "Tiểu học U Minh 1",
		"province": "Cà Mau",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc u minh 1 ca mau"
	},
	{
		"id": "vn-school-1019",
		"name": "THCS Trọng điểm TP. Cà Mau",
		"province": "Cà Mau",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp ca mau ca mau"
	},
	{
		"id": "vn-school-1020",
		"name": "THCS Lê Quý Đôn - TP. Cà Mau",
		"province": "Cà Mau",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp ca mau ca mau"
	},
	{
		"id": "vn-school-1021",
		"name": "THCS Nguyễn Du - TP. Cà Mau",
		"province": "Cà Mau",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp ca mau ca mau"
	},
	{
		"id": "vn-school-1022",
		"name": "THCS Trần Phú - TP. Cà Mau",
		"province": "Cà Mau",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp ca mau ca mau"
	},
	{
		"id": "vn-school-1023",
		"name": "Tiểu học Kim Đồng - TP. Cà Mau",
		"province": "Cà Mau",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp ca mau ca mau"
	},
	{
		"id": "vn-school-1024",
		"name": "Tiểu học Lê Văn Tám - TP. Cà Mau",
		"province": "Cà Mau",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp ca mau ca mau"
	},
	{
		"id": "vn-school-1025",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Cà Mau",
		"province": "Cà Mau",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp ca mau ca mau"
	},
	{
		"id": "vn-school-1026",
		"name": "Tiểu học Trần Quốc Toản - TP. Cà Mau",
		"province": "Cà Mau",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp ca mau ca mau"
	},
	{
		"id": "vn-school-1027",
		"name": "Phổ thông Liên cấp Dân tộc Nội trú Cao Bằng",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap dan toc noi tru cao bang cao bang lien cap k12"
	},
	{
		"id": "vn-school-1028",
		"name": "THCS & THPT Chu Văn An - TP. Cao Bằng",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp cao bang cao bang lien cap k12"
	},
	{
		"id": "vn-school-1029",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Cao Bằng",
		"province": "Cao Bằng",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp cao bang cao bang lien cap k12"
	},
	{
		"id": "vn-school-1030",
		"name": "THPT Chuyên Cao Bằng",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen cao bang cao bang"
	},
	{
		"id": "vn-school-1031",
		"name": "THPT TP. Cao Bằng",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp cao bang cao bang"
	},
	{
		"id": "vn-school-1032",
		"name": "THPT Dân tộc Nội trú Cao Bằng",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru cao bang cao bang"
	},
	{
		"id": "vn-school-1033",
		"name": "THPT Nguyễn Trãi - TP. Cao Bằng",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp cao bang cao bang"
	},
	{
		"id": "vn-school-1034",
		"name": "THPT Trần Hưng Đạo - TP. Cao Bằng",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp cao bang cao bang"
	},
	{
		"id": "vn-school-1035",
		"name": "THPT Hòa An số 1",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoa an so 1 cao bang"
	},
	{
		"id": "vn-school-1036",
		"name": "THPT Hòa An số 2",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoa an so 2 cao bang"
	},
	{
		"id": "vn-school-1037",
		"name": "THCS Hòa An",
		"province": "Cao Bằng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hoa an cao bang"
	},
	{
		"id": "vn-school-1038",
		"name": "Tiểu học Hòa An 1",
		"province": "Cao Bằng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hoa an 1 cao bang"
	},
	{
		"id": "vn-school-1039",
		"name": "THPT Quảng Hòa số 1",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quang hoa so 1 cao bang"
	},
	{
		"id": "vn-school-1040",
		"name": "THPT Quảng Hòa số 2",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quang hoa so 2 cao bang"
	},
	{
		"id": "vn-school-1041",
		"name": "THCS Quảng Hòa",
		"province": "Cao Bằng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs quang hoa cao bang"
	},
	{
		"id": "vn-school-1042",
		"name": "Tiểu học Quảng Hòa 1",
		"province": "Cao Bằng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc quang hoa 1 cao bang"
	},
	{
		"id": "vn-school-1043",
		"name": "THPT Trùng Khánh số 1",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trung khanh so 1 cao bang"
	},
	{
		"id": "vn-school-1044",
		"name": "THPT Trùng Khánh số 2",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trung khanh so 2 cao bang"
	},
	{
		"id": "vn-school-1045",
		"name": "THCS Trùng Khánh",
		"province": "Cao Bằng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trung khanh cao bang"
	},
	{
		"id": "vn-school-1046",
		"name": "Tiểu học Trùng Khánh 1",
		"province": "Cao Bằng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc trung khanh 1 cao bang"
	},
	{
		"id": "vn-school-1047",
		"name": "THPT Hà Quảng số 1",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ha quang so 1 cao bang"
	},
	{
		"id": "vn-school-1048",
		"name": "THPT Hà Quảng số 2",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ha quang so 2 cao bang"
	},
	{
		"id": "vn-school-1049",
		"name": "THCS Hà Quảng",
		"province": "Cao Bằng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ha quang cao bang"
	},
	{
		"id": "vn-school-1050",
		"name": "Tiểu học Hà Quảng 1",
		"province": "Cao Bằng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ha quang 1 cao bang"
	},
	{
		"id": "vn-school-1051",
		"name": "THPT Nguyên Bình số 1",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen binh so 1 cao bang"
	},
	{
		"id": "vn-school-1052",
		"name": "THPT Nguyên Bình số 2",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen binh so 2 cao bang"
	},
	{
		"id": "vn-school-1053",
		"name": "THCS Nguyên Bình",
		"province": "Cao Bằng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen binh cao bang"
	},
	{
		"id": "vn-school-1054",
		"name": "Tiểu học Nguyên Bình 1",
		"province": "Cao Bằng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen binh 1 cao bang"
	},
	{
		"id": "vn-school-1055",
		"name": "THPT Bảo Lạc số 1",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bao lac so 1 cao bang"
	},
	{
		"id": "vn-school-1056",
		"name": "THPT Bảo Lạc số 2",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bao lac so 2 cao bang"
	},
	{
		"id": "vn-school-1057",
		"name": "THCS Bảo Lạc",
		"province": "Cao Bằng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bao lac cao bang"
	},
	{
		"id": "vn-school-1058",
		"name": "Tiểu học Bảo Lạc 1",
		"province": "Cao Bằng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bao lac 1 cao bang"
	},
	{
		"id": "vn-school-1059",
		"name": "THPT Bảo Lâm số 1",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bao lam so 1 cao bang"
	},
	{
		"id": "vn-school-1060",
		"name": "THPT Bảo Lâm số 2",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bao lam so 2 cao bang"
	},
	{
		"id": "vn-school-1061",
		"name": "THCS Bảo Lâm",
		"province": "Cao Bằng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bao lam cao bang"
	},
	{
		"id": "vn-school-1062",
		"name": "Tiểu học Bảo Lâm 1",
		"province": "Cao Bằng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bao lam 1 cao bang"
	},
	{
		"id": "vn-school-1063",
		"name": "THPT Thạch An số 1",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thach an so 1 cao bang"
	},
	{
		"id": "vn-school-1064",
		"name": "THPT Thạch An số 2",
		"province": "Cao Bằng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thach an so 2 cao bang"
	},
	{
		"id": "vn-school-1065",
		"name": "THCS Thạch An",
		"province": "Cao Bằng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thach an cao bang"
	},
	{
		"id": "vn-school-1066",
		"name": "Tiểu học Thạch An 1",
		"province": "Cao Bằng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thach an 1 cao bang"
	},
	{
		"id": "vn-school-1067",
		"name": "THCS Trọng điểm TP. Cao Bằng",
		"province": "Cao Bằng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp cao bang cao bang"
	},
	{
		"id": "vn-school-1068",
		"name": "THCS Lê Quý Đôn - TP. Cao Bằng",
		"province": "Cao Bằng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp cao bang cao bang"
	},
	{
		"id": "vn-school-1069",
		"name": "THCS Nguyễn Du - TP. Cao Bằng",
		"province": "Cao Bằng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp cao bang cao bang"
	},
	{
		"id": "vn-school-1070",
		"name": "THCS Trần Phú - TP. Cao Bằng",
		"province": "Cao Bằng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp cao bang cao bang"
	},
	{
		"id": "vn-school-1071",
		"name": "Tiểu học Kim Đồng - TP. Cao Bằng",
		"province": "Cao Bằng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp cao bang cao bang"
	},
	{
		"id": "vn-school-1072",
		"name": "Tiểu học Lê Văn Tám - TP. Cao Bằng",
		"province": "Cao Bằng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp cao bang cao bang"
	},
	{
		"id": "vn-school-1073",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Cao Bằng",
		"province": "Cao Bằng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp cao bang cao bang"
	},
	{
		"id": "vn-school-1074",
		"name": "Tiểu học Trần Quốc Toản - TP. Cao Bằng",
		"province": "Cao Bằng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp cao bang cao bang"
	},
	{
		"id": "vn-school-1075",
		"name": "Phổ thông Liên cấp Hoàng Việt",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap hoang viet dak lak lien cap k12"
	},
	{
		"id": "vn-school-1076",
		"name": "Phổ thông Liên cấp Đông Du",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap dong du dak lak lien cap k12"
	},
	{
		"id": "vn-school-1077",
		"name": "Phổ thông Liên cấp Victory Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap victory buon ma thuot dak lak lien cap k12"
	},
	{
		"id": "vn-school-1078",
		"name": "THCS & THPT Chu Văn An - Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - buon ma thuot dak lak lien cap k12"
	},
	{
		"id": "vn-school-1079",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - buon ma thuot dak lak lien cap k12"
	},
	{
		"id": "vn-school-1080",
		"name": "THPT Chuyên Nguyễn Du",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen nguyen du dak lak"
	},
	{
		"id": "vn-school-1081",
		"name": "THPT Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt buon ma thuot dak lak"
	},
	{
		"id": "vn-school-1082",
		"name": "THPT Dân tộc Nội trú Đắk Lắk",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru dak lak dak lak"
	},
	{
		"id": "vn-school-1083",
		"name": "THPT Nguyễn Trãi - Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - buon ma thuot dak lak"
	},
	{
		"id": "vn-school-1084",
		"name": "THPT Trần Hưng Đạo - Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - buon ma thuot dak lak"
	},
	{
		"id": "vn-school-1085",
		"name": "THPT Buôn Hồ số 1",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt buon ho so 1 dak lak"
	},
	{
		"id": "vn-school-1086",
		"name": "THPT Buôn Hồ số 2",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt buon ho so 2 dak lak"
	},
	{
		"id": "vn-school-1087",
		"name": "THCS Buôn Hồ",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs buon ho dak lak"
	},
	{
		"id": "vn-school-1088",
		"name": "Tiểu học Buôn Hồ 1",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc buon ho 1 dak lak"
	},
	{
		"id": "vn-school-1089",
		"name": "THPT Cư M'gar số 1",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cu m gar so 1 dak lak"
	},
	{
		"id": "vn-school-1090",
		"name": "THPT Cư M'gar số 2",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cu m gar so 2 dak lak"
	},
	{
		"id": "vn-school-1091",
		"name": "THCS Cư M'gar",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cu m gar dak lak"
	},
	{
		"id": "vn-school-1092",
		"name": "Tiểu học Cư M'gar 1",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cu m gar 1 dak lak"
	},
	{
		"id": "vn-school-1093",
		"name": "THPT Ea H'leo số 1",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ea h leo so 1 dak lak"
	},
	{
		"id": "vn-school-1094",
		"name": "THPT Ea H'leo số 2",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ea h leo so 2 dak lak"
	},
	{
		"id": "vn-school-1095",
		"name": "THCS Ea H'leo",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ea h leo dak lak"
	},
	{
		"id": "vn-school-1096",
		"name": "Tiểu học Ea H'leo 1",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ea h leo 1 dak lak"
	},
	{
		"id": "vn-school-1097",
		"name": "THPT Ea Kar số 1",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ea kar so 1 dak lak"
	},
	{
		"id": "vn-school-1098",
		"name": "THPT Ea Kar số 2",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ea kar so 2 dak lak"
	},
	{
		"id": "vn-school-1099",
		"name": "THCS Ea Kar",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ea kar dak lak"
	},
	{
		"id": "vn-school-1100",
		"name": "Tiểu học Ea Kar 1",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ea kar 1 dak lak"
	},
	{
		"id": "vn-school-1101",
		"name": "THPT Krông Ana số 1",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt krong ana so 1 dak lak"
	},
	{
		"id": "vn-school-1102",
		"name": "THPT Krông Ana số 2",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt krong ana so 2 dak lak"
	},
	{
		"id": "vn-school-1103",
		"name": "THCS Krông Ana",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs krong ana dak lak"
	},
	{
		"id": "vn-school-1104",
		"name": "Tiểu học Krông Ana 1",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc krong ana 1 dak lak"
	},
	{
		"id": "vn-school-1105",
		"name": "THPT Krông Bông số 1",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt krong bong so 1 dak lak"
	},
	{
		"id": "vn-school-1106",
		"name": "THPT Krông Bông số 2",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt krong bong so 2 dak lak"
	},
	{
		"id": "vn-school-1107",
		"name": "THCS Krông Bông",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs krong bong dak lak"
	},
	{
		"id": "vn-school-1108",
		"name": "Tiểu học Krông Bông 1",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc krong bong 1 dak lak"
	},
	{
		"id": "vn-school-1109",
		"name": "THPT Krông Búk số 1",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt krong buk so 1 dak lak"
	},
	{
		"id": "vn-school-1110",
		"name": "THPT Krông Búk số 2",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt krong buk so 2 dak lak"
	},
	{
		"id": "vn-school-1111",
		"name": "THCS Krông Búk",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs krong buk dak lak"
	},
	{
		"id": "vn-school-1112",
		"name": "Tiểu học Krông Búk 1",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc krong buk 1 dak lak"
	},
	{
		"id": "vn-school-1113",
		"name": "THPT Krông Năng số 1",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt krong nang so 1 dak lak"
	},
	{
		"id": "vn-school-1114",
		"name": "THPT Krông Năng số 2",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt krong nang so 2 dak lak"
	},
	{
		"id": "vn-school-1115",
		"name": "THCS Krông Năng",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs krong nang dak lak"
	},
	{
		"id": "vn-school-1116",
		"name": "Tiểu học Krông Năng 1",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc krong nang 1 dak lak"
	},
	{
		"id": "vn-school-1117",
		"name": "THPT Krông Pắc số 1",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt krong pac so 1 dak lak"
	},
	{
		"id": "vn-school-1118",
		"name": "THPT Krông Pắc số 2",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt krong pac so 2 dak lak"
	},
	{
		"id": "vn-school-1119",
		"name": "THCS Krông Pắc",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs krong pac dak lak"
	},
	{
		"id": "vn-school-1120",
		"name": "Tiểu học Krông Pắc 1",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc krong pac 1 dak lak"
	},
	{
		"id": "vn-school-1121",
		"name": "THPT Lắk số 1",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lak so 1 dak lak"
	},
	{
		"id": "vn-school-1122",
		"name": "THPT Lắk số 2",
		"province": "Đắk Lắk",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lak so 2 dak lak"
	},
	{
		"id": "vn-school-1123",
		"name": "THCS Lắk",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs lak dak lak"
	},
	{
		"id": "vn-school-1124",
		"name": "Tiểu học Lắk 1",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc lak 1 dak lak"
	},
	{
		"id": "vn-school-1125",
		"name": "THCS Trọng điểm Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem buon ma thuot dak lak"
	},
	{
		"id": "vn-school-1126",
		"name": "THCS Lê Quý Đôn - Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - buon ma thuot dak lak"
	},
	{
		"id": "vn-school-1127",
		"name": "THCS Nguyễn Du - Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - buon ma thuot dak lak"
	},
	{
		"id": "vn-school-1128",
		"name": "THCS Trần Phú - Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - buon ma thuot dak lak"
	},
	{
		"id": "vn-school-1129",
		"name": "Tiểu học Kim Đồng - Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - buon ma thuot dak lak"
	},
	{
		"id": "vn-school-1130",
		"name": "Tiểu học Lê Văn Tám - Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - buon ma thuot dak lak"
	},
	{
		"id": "vn-school-1131",
		"name": "Tiểu học Nguyễn Văn Trỗi - Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - buon ma thuot dak lak"
	},
	{
		"id": "vn-school-1132",
		"name": "Tiểu học Trần Quốc Toản - Buôn Ma Thuột",
		"province": "Đắk Lắk",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - buon ma thuot dak lak"
	},
	{
		"id": "vn-school-1133",
		"name": "Phổ thông Liên cấp Dân tộc Nội trú Đắk Nông",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap dan toc noi tru dak nong dak nong lien cap k12"
	},
	{
		"id": "vn-school-1134",
		"name": "THCS & THPT Chu Văn An - Gia Nghĩa",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - gia nghia dak nong lien cap k12"
	},
	{
		"id": "vn-school-1135",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Gia Nghĩa",
		"province": "Đắk Nông",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - gia nghia dak nong lien cap k12"
	},
	{
		"id": "vn-school-1136",
		"name": "THPT Chuyên Nguyễn Chí Thanh",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen nguyen chi thanh dak nong"
	},
	{
		"id": "vn-school-1137",
		"name": "THPT Gia Nghĩa",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt gia nghia dak nong"
	},
	{
		"id": "vn-school-1138",
		"name": "THPT Dân tộc Nội trú Đắk Nông",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru dak nong dak nong"
	},
	{
		"id": "vn-school-1139",
		"name": "THPT Nguyễn Trãi - Gia Nghĩa",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - gia nghia dak nong"
	},
	{
		"id": "vn-school-1140",
		"name": "THPT Trần Hưng Đạo - Gia Nghĩa",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - gia nghia dak nong"
	},
	{
		"id": "vn-school-1141",
		"name": "THPT Cư Jút số 1",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cu jut so 1 dak nong"
	},
	{
		"id": "vn-school-1142",
		"name": "THPT Cư Jút số 2",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cu jut so 2 dak nong"
	},
	{
		"id": "vn-school-1143",
		"name": "THCS Cư Jút",
		"province": "Đắk Nông",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cu jut dak nong"
	},
	{
		"id": "vn-school-1144",
		"name": "Tiểu học Cư Jút 1",
		"province": "Đắk Nông",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cu jut 1 dak nong"
	},
	{
		"id": "vn-school-1145",
		"name": "THPT Đắk Mil số 1",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak mil so 1 dak nong"
	},
	{
		"id": "vn-school-1146",
		"name": "THPT Đắk Mil số 2",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak mil so 2 dak nong"
	},
	{
		"id": "vn-school-1147",
		"name": "THCS Đắk Mil",
		"province": "Đắk Nông",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dak mil dak nong"
	},
	{
		"id": "vn-school-1148",
		"name": "Tiểu học Đắk Mil 1",
		"province": "Đắk Nông",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dak mil 1 dak nong"
	},
	{
		"id": "vn-school-1149",
		"name": "THPT Đắk R'lấp số 1",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak r lap so 1 dak nong"
	},
	{
		"id": "vn-school-1150",
		"name": "THPT Đắk R'lấp số 2",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak r lap so 2 dak nong"
	},
	{
		"id": "vn-school-1151",
		"name": "THCS Đắk R'lấp",
		"province": "Đắk Nông",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dak r lap dak nong"
	},
	{
		"id": "vn-school-1152",
		"name": "Tiểu học Đắk R'lấp 1",
		"province": "Đắk Nông",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dak r lap 1 dak nong"
	},
	{
		"id": "vn-school-1153",
		"name": "THPT Đắk Song số 1",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak song so 1 dak nong"
	},
	{
		"id": "vn-school-1154",
		"name": "THPT Đắk Song số 2",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak song so 2 dak nong"
	},
	{
		"id": "vn-school-1155",
		"name": "THCS Đắk Song",
		"province": "Đắk Nông",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dak song dak nong"
	},
	{
		"id": "vn-school-1156",
		"name": "Tiểu học Đắk Song 1",
		"province": "Đắk Nông",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dak song 1 dak nong"
	},
	{
		"id": "vn-school-1157",
		"name": "THPT Đắk Glong số 1",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak glong so 1 dak nong"
	},
	{
		"id": "vn-school-1158",
		"name": "THPT Đắk Glong số 2",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak glong so 2 dak nong"
	},
	{
		"id": "vn-school-1159",
		"name": "THCS Đắk Glong",
		"province": "Đắk Nông",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dak glong dak nong"
	},
	{
		"id": "vn-school-1160",
		"name": "Tiểu học Đắk Glong 1",
		"province": "Đắk Nông",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dak glong 1 dak nong"
	},
	{
		"id": "vn-school-1161",
		"name": "THPT Krông Nô số 1",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt krong no so 1 dak nong"
	},
	{
		"id": "vn-school-1162",
		"name": "THPT Krông Nô số 2",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt krong no so 2 dak nong"
	},
	{
		"id": "vn-school-1163",
		"name": "THCS Krông Nô",
		"province": "Đắk Nông",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs krong no dak nong"
	},
	{
		"id": "vn-school-1164",
		"name": "Tiểu học Krông Nô 1",
		"province": "Đắk Nông",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc krong no 1 dak nong"
	},
	{
		"id": "vn-school-1165",
		"name": "THPT Tuy Đức số 1",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tuy duc so 1 dak nong"
	},
	{
		"id": "vn-school-1166",
		"name": "THPT Tuy Đức số 2",
		"province": "Đắk Nông",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tuy duc so 2 dak nong"
	},
	{
		"id": "vn-school-1167",
		"name": "THCS Tuy Đức",
		"province": "Đắk Nông",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tuy duc dak nong"
	},
	{
		"id": "vn-school-1168",
		"name": "Tiểu học Tuy Đức 1",
		"province": "Đắk Nông",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tuy duc 1 dak nong"
	},
	{
		"id": "vn-school-1169",
		"name": "THCS Trọng điểm Gia Nghĩa",
		"province": "Đắk Nông",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem gia nghia dak nong"
	},
	{
		"id": "vn-school-1170",
		"name": "THCS Lê Quý Đôn - Gia Nghĩa",
		"province": "Đắk Nông",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - gia nghia dak nong"
	},
	{
		"id": "vn-school-1171",
		"name": "THCS Nguyễn Du - Gia Nghĩa",
		"province": "Đắk Nông",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - gia nghia dak nong"
	},
	{
		"id": "vn-school-1172",
		"name": "THCS Trần Phú - Gia Nghĩa",
		"province": "Đắk Nông",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - gia nghia dak nong"
	},
	{
		"id": "vn-school-1173",
		"name": "Tiểu học Kim Đồng - Gia Nghĩa",
		"province": "Đắk Nông",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - gia nghia dak nong"
	},
	{
		"id": "vn-school-1174",
		"name": "Tiểu học Lê Văn Tám - Gia Nghĩa",
		"province": "Đắk Nông",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - gia nghia dak nong"
	},
	{
		"id": "vn-school-1175",
		"name": "Tiểu học Nguyễn Văn Trỗi - Gia Nghĩa",
		"province": "Đắk Nông",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - gia nghia dak nong"
	},
	{
		"id": "vn-school-1176",
		"name": "Tiểu học Trần Quốc Toản - Gia Nghĩa",
		"province": "Đắk Nông",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - gia nghia dak nong"
	},
	{
		"id": "vn-school-1177",
		"name": "Phổ thông Liên cấp Dân tộc Nội trú Điện Biên",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap dan toc noi tru dien bien dien bien lien cap k12"
	},
	{
		"id": "vn-school-1178",
		"name": "THCS & THPT Chu Văn An - TP. Điện Biên Phủ",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp dien bien phu dien bien lien cap k12"
	},
	{
		"id": "vn-school-1179",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Điện Biên Phủ",
		"province": "Điện Biên",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp dien bien phu dien bien lien cap k12"
	},
	{
		"id": "vn-school-1180",
		"name": "THPT Chuyên Lê Quý Đôn - Điện Biên",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen le quy don - dien bien dien bien"
	},
	{
		"id": "vn-school-1181",
		"name": "THPT TP. Điện Biên Phủ",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp dien bien phu dien bien"
	},
	{
		"id": "vn-school-1182",
		"name": "THPT Dân tộc Nội trú Điện Biên",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru dien bien dien bien"
	},
	{
		"id": "vn-school-1183",
		"name": "THPT Nguyễn Trãi - TP. Điện Biên Phủ",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp dien bien phu dien bien"
	},
	{
		"id": "vn-school-1184",
		"name": "THPT Trần Hưng Đạo - TP. Điện Biên Phủ",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp dien bien phu dien bien"
	},
	{
		"id": "vn-school-1185",
		"name": "THPT Mường Lay số 1",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong lay so 1 dien bien"
	},
	{
		"id": "vn-school-1186",
		"name": "THPT Mường Lay số 2",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong lay so 2 dien bien"
	},
	{
		"id": "vn-school-1187",
		"name": "THCS Mường Lay",
		"province": "Điện Biên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs muong lay dien bien"
	},
	{
		"id": "vn-school-1188",
		"name": "Tiểu học Mường Lay 1",
		"province": "Điện Biên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc muong lay 1 dien bien"
	},
	{
		"id": "vn-school-1189",
		"name": "THPT Điện Biên số 1",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dien bien so 1 dien bien"
	},
	{
		"id": "vn-school-1190",
		"name": "THPT Điện Biên số 2",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dien bien so 2 dien bien"
	},
	{
		"id": "vn-school-1191",
		"name": "THCS Điện Biên",
		"province": "Điện Biên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dien bien dien bien"
	},
	{
		"id": "vn-school-1192",
		"name": "Tiểu học Điện Biên 1",
		"province": "Điện Biên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dien bien 1 dien bien"
	},
	{
		"id": "vn-school-1193",
		"name": "THPT Điện Biên Đông số 1",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dien bien dong so 1 dien bien"
	},
	{
		"id": "vn-school-1194",
		"name": "THPT Điện Biên Đông số 2",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dien bien dong so 2 dien bien"
	},
	{
		"id": "vn-school-1195",
		"name": "THCS Điện Biên Đông",
		"province": "Điện Biên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dien bien dong dien bien"
	},
	{
		"id": "vn-school-1196",
		"name": "Tiểu học Điện Biên Đông 1",
		"province": "Điện Biên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dien bien dong 1 dien bien"
	},
	{
		"id": "vn-school-1197",
		"name": "THPT Mường Ảng số 1",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong ang so 1 dien bien"
	},
	{
		"id": "vn-school-1198",
		"name": "THPT Mường Ảng số 2",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong ang so 2 dien bien"
	},
	{
		"id": "vn-school-1199",
		"name": "THCS Mường Ảng",
		"province": "Điện Biên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs muong ang dien bien"
	},
	{
		"id": "vn-school-1200",
		"name": "Tiểu học Mường Ảng 1",
		"province": "Điện Biên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc muong ang 1 dien bien"
	},
	{
		"id": "vn-school-1201",
		"name": "THPT Mường Chà số 1",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong cha so 1 dien bien"
	},
	{
		"id": "vn-school-1202",
		"name": "THPT Mường Chà số 2",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong cha so 2 dien bien"
	},
	{
		"id": "vn-school-1203",
		"name": "THCS Mường Chà",
		"province": "Điện Biên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs muong cha dien bien"
	},
	{
		"id": "vn-school-1204",
		"name": "Tiểu học Mường Chà 1",
		"province": "Điện Biên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc muong cha 1 dien bien"
	},
	{
		"id": "vn-school-1205",
		"name": "THPT Mường Nhé số 1",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong nhe so 1 dien bien"
	},
	{
		"id": "vn-school-1206",
		"name": "THPT Mường Nhé số 2",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong nhe so 2 dien bien"
	},
	{
		"id": "vn-school-1207",
		"name": "THCS Mường Nhé",
		"province": "Điện Biên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs muong nhe dien bien"
	},
	{
		"id": "vn-school-1208",
		"name": "Tiểu học Mường Nhé 1",
		"province": "Điện Biên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc muong nhe 1 dien bien"
	},
	{
		"id": "vn-school-1209",
		"name": "THPT Tủa Chùa số 1",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tua chua so 1 dien bien"
	},
	{
		"id": "vn-school-1210",
		"name": "THPT Tủa Chùa số 2",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tua chua so 2 dien bien"
	},
	{
		"id": "vn-school-1211",
		"name": "THCS Tủa Chùa",
		"province": "Điện Biên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tua chua dien bien"
	},
	{
		"id": "vn-school-1212",
		"name": "Tiểu học Tủa Chùa 1",
		"province": "Điện Biên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tua chua 1 dien bien"
	},
	{
		"id": "vn-school-1213",
		"name": "THPT Tuần Giáo số 1",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tuan giao so 1 dien bien"
	},
	{
		"id": "vn-school-1214",
		"name": "THPT Tuần Giáo số 2",
		"province": "Điện Biên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tuan giao so 2 dien bien"
	},
	{
		"id": "vn-school-1215",
		"name": "THCS Tuần Giáo",
		"province": "Điện Biên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tuan giao dien bien"
	},
	{
		"id": "vn-school-1216",
		"name": "Tiểu học Tuần Giáo 1",
		"province": "Điện Biên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tuan giao 1 dien bien"
	},
	{
		"id": "vn-school-1217",
		"name": "THCS Trọng điểm TP. Điện Biên Phủ",
		"province": "Điện Biên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp dien bien phu dien bien"
	},
	{
		"id": "vn-school-1218",
		"name": "THCS Lê Quý Đôn - TP. Điện Biên Phủ",
		"province": "Điện Biên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp dien bien phu dien bien"
	},
	{
		"id": "vn-school-1219",
		"name": "THCS Nguyễn Du - TP. Điện Biên Phủ",
		"province": "Điện Biên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp dien bien phu dien bien"
	},
	{
		"id": "vn-school-1220",
		"name": "THCS Trần Phú - TP. Điện Biên Phủ",
		"province": "Điện Biên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp dien bien phu dien bien"
	},
	{
		"id": "vn-school-1221",
		"name": "Tiểu học Kim Đồng - TP. Điện Biên Phủ",
		"province": "Điện Biên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp dien bien phu dien bien"
	},
	{
		"id": "vn-school-1222",
		"name": "Tiểu học Lê Văn Tám - TP. Điện Biên Phủ",
		"province": "Điện Biên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp dien bien phu dien bien"
	},
	{
		"id": "vn-school-1223",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Điện Biên Phủ",
		"province": "Điện Biên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp dien bien phu dien bien"
	},
	{
		"id": "vn-school-1224",
		"name": "Tiểu học Trần Quốc Toản - TP. Điện Biên Phủ",
		"province": "Điện Biên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp dien bien phu dien bien"
	},
	{
		"id": "vn-school-1225",
		"name": "Phổ thông Liên cấp IPS Đồng Nai",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap ips dong nai dong nai lien cap k12"
	},
	{
		"id": "vn-school-1226",
		"name": "Phổ thông Liên cấp Song ngữ Lạc Hồng",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap song ngu lac hong dong nai lien cap k12"
	},
	{
		"id": "vn-school-1227",
		"name": "Phổ thông Liên cấp Bùi Thị Xuân - Biên Hòa",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap bui thi xuan - bien hoa dong nai lien cap k12"
	},
	{
		"id": "vn-school-1228",
		"name": "THCS & THPT Chu Văn An - Biên Hòa",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - bien hoa dong nai lien cap k12"
	},
	{
		"id": "vn-school-1229",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Biên Hòa",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - bien hoa dong nai lien cap k12"
	},
	{
		"id": "vn-school-1230",
		"name": "THPT Chuyên Lương Thế Vinh",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen luong the vinh dong nai"
	},
	{
		"id": "vn-school-1231",
		"name": "THPT Biên Hòa",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bien hoa dong nai"
	},
	{
		"id": "vn-school-1232",
		"name": "THPT Dân tộc Nội trú Đồng Nai",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru dong nai dong nai"
	},
	{
		"id": "vn-school-1233",
		"name": "THPT Nguyễn Trãi - Biên Hòa",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - bien hoa dong nai"
	},
	{
		"id": "vn-school-1234",
		"name": "THPT Trần Hưng Đạo - Biên Hòa",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - bien hoa dong nai"
	},
	{
		"id": "vn-school-1235",
		"name": "THPT Long Khánh số 1",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt long khanh so 1 dong nai"
	},
	{
		"id": "vn-school-1236",
		"name": "THPT Long Khánh số 2",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt long khanh so 2 dong nai"
	},
	{
		"id": "vn-school-1237",
		"name": "THCS Long Khánh",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs long khanh dong nai"
	},
	{
		"id": "vn-school-1238",
		"name": "Tiểu học Long Khánh 1",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc long khanh 1 dong nai"
	},
	{
		"id": "vn-school-1239",
		"name": "THPT Long Thành số 1",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt long thanh so 1 dong nai"
	},
	{
		"id": "vn-school-1240",
		"name": "THPT Long Thành số 2",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt long thanh so 2 dong nai"
	},
	{
		"id": "vn-school-1241",
		"name": "THCS Long Thành",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs long thanh dong nai"
	},
	{
		"id": "vn-school-1242",
		"name": "Tiểu học Long Thành 1",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc long thanh 1 dong nai"
	},
	{
		"id": "vn-school-1243",
		"name": "THPT Nhơn Trạch số 1",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nhon trach so 1 dong nai"
	},
	{
		"id": "vn-school-1244",
		"name": "THPT Nhơn Trạch số 2",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nhon trach so 2 dong nai"
	},
	{
		"id": "vn-school-1245",
		"name": "THCS Nhơn Trạch",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nhon trach dong nai"
	},
	{
		"id": "vn-school-1246",
		"name": "Tiểu học Nhơn Trạch 1",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nhon trach 1 dong nai"
	},
	{
		"id": "vn-school-1247",
		"name": "THPT Trảng Bom số 1",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trang bom so 1 dong nai"
	},
	{
		"id": "vn-school-1248",
		"name": "THPT Trảng Bom số 2",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trang bom so 2 dong nai"
	},
	{
		"id": "vn-school-1249",
		"name": "THCS Trảng Bom",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trang bom dong nai"
	},
	{
		"id": "vn-school-1250",
		"name": "Tiểu học Trảng Bom 1",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc trang bom 1 dong nai"
	},
	{
		"id": "vn-school-1251",
		"name": "THPT Vĩnh Cửu số 1",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh cuu so 1 dong nai"
	},
	{
		"id": "vn-school-1252",
		"name": "THPT Vĩnh Cửu số 2",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh cuu so 2 dong nai"
	},
	{
		"id": "vn-school-1253",
		"name": "THCS Vĩnh Cửu",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vinh cuu dong nai"
	},
	{
		"id": "vn-school-1254",
		"name": "Tiểu học Vĩnh Cửu 1",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vinh cuu 1 dong nai"
	},
	{
		"id": "vn-school-1255",
		"name": "THPT Xuân Lộc số 1",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt xuan loc so 1 dong nai"
	},
	{
		"id": "vn-school-1256",
		"name": "THPT Xuân Lộc số 2",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt xuan loc so 2 dong nai"
	},
	{
		"id": "vn-school-1257",
		"name": "THCS Xuân Lộc",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs xuan loc dong nai"
	},
	{
		"id": "vn-school-1258",
		"name": "Tiểu học Xuân Lộc 1",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc xuan loc 1 dong nai"
	},
	{
		"id": "vn-school-1259",
		"name": "THPT Định Quán số 1",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dinh quan so 1 dong nai"
	},
	{
		"id": "vn-school-1260",
		"name": "THPT Định Quán số 2",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dinh quan so 2 dong nai"
	},
	{
		"id": "vn-school-1261",
		"name": "THCS Định Quán",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dinh quan dong nai"
	},
	{
		"id": "vn-school-1262",
		"name": "Tiểu học Định Quán 1",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dinh quan 1 dong nai"
	},
	{
		"id": "vn-school-1263",
		"name": "THPT Tân Phú số 1",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan phu so 1 dong nai"
	},
	{
		"id": "vn-school-1264",
		"name": "THPT Tân Phú số 2",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan phu so 2 dong nai"
	},
	{
		"id": "vn-school-1265",
		"name": "THCS Tân Phú",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan phu dong nai"
	},
	{
		"id": "vn-school-1266",
		"name": "Tiểu học Tân Phú 1",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan phu 1 dong nai"
	},
	{
		"id": "vn-school-1267",
		"name": "THPT Cẩm Mỹ số 1",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam my so 1 dong nai"
	},
	{
		"id": "vn-school-1268",
		"name": "THPT Cẩm Mỹ số 2",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam my so 2 dong nai"
	},
	{
		"id": "vn-school-1269",
		"name": "THCS Cẩm Mỹ",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cam my dong nai"
	},
	{
		"id": "vn-school-1270",
		"name": "Tiểu học Cẩm Mỹ 1",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cam my 1 dong nai"
	},
	{
		"id": "vn-school-1271",
		"name": "THPT Thống Nhất số 1",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thong nhat so 1 dong nai"
	},
	{
		"id": "vn-school-1272",
		"name": "THPT Thống Nhất số 2",
		"province": "Đồng Nai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thong nhat so 2 dong nai"
	},
	{
		"id": "vn-school-1273",
		"name": "THCS Thống Nhất",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thong nhat dong nai"
	},
	{
		"id": "vn-school-1274",
		"name": "Tiểu học Thống Nhất 1",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thong nhat 1 dong nai"
	},
	{
		"id": "vn-school-1275",
		"name": "THCS Trọng điểm Biên Hòa",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem bien hoa dong nai"
	},
	{
		"id": "vn-school-1276",
		"name": "THCS Lê Quý Đôn - Biên Hòa",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - bien hoa dong nai"
	},
	{
		"id": "vn-school-1277",
		"name": "THCS Nguyễn Du - Biên Hòa",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - bien hoa dong nai"
	},
	{
		"id": "vn-school-1278",
		"name": "THCS Trần Phú - Biên Hòa",
		"province": "Đồng Nai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - bien hoa dong nai"
	},
	{
		"id": "vn-school-1279",
		"name": "Tiểu học Kim Đồng - Biên Hòa",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - bien hoa dong nai"
	},
	{
		"id": "vn-school-1280",
		"name": "Tiểu học Lê Văn Tám - Biên Hòa",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - bien hoa dong nai"
	},
	{
		"id": "vn-school-1281",
		"name": "Tiểu học Nguyễn Văn Trỗi - Biên Hòa",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - bien hoa dong nai"
	},
	{
		"id": "vn-school-1282",
		"name": "Tiểu học Trần Quốc Toản - Biên Hòa",
		"province": "Đồng Nai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - bien hoa dong nai"
	},
	{
		"id": "vn-school-1283",
		"name": "Phổ thông Liên cấp Tương Lai - Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap tuong lai - cao lanh dong thap lien cap k12"
	},
	{
		"id": "vn-school-1284",
		"name": "THCS & THPT Chu Văn An - Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - cao lanh dong thap lien cap k12"
	},
	{
		"id": "vn-school-1285",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - cao lanh dong thap lien cap k12"
	},
	{
		"id": "vn-school-1286",
		"name": "THPT Chuyên Nguyễn Quang Diêu",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen nguyen quang dieu dong thap"
	},
	{
		"id": "vn-school-1287",
		"name": "THPT Chuyên Nguyễn Đình Chiểu",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen nguyen dinh chieu dong thap"
	},
	{
		"id": "vn-school-1288",
		"name": "THPT Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cao lanh dong thap"
	},
	{
		"id": "vn-school-1289",
		"name": "THPT Dân tộc Nội trú Đồng Tháp",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru dong thap dong thap"
	},
	{
		"id": "vn-school-1290",
		"name": "THPT Nguyễn Trãi - Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - cao lanh dong thap"
	},
	{
		"id": "vn-school-1291",
		"name": "THPT Trần Hưng Đạo - Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - cao lanh dong thap"
	},
	{
		"id": "vn-school-1292",
		"name": "THPT Sa Đéc số 1",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt sa dec so 1 dong thap"
	},
	{
		"id": "vn-school-1293",
		"name": "THPT Sa Đéc số 2",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt sa dec so 2 dong thap"
	},
	{
		"id": "vn-school-1294",
		"name": "THCS Sa Đéc",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs sa dec dong thap"
	},
	{
		"id": "vn-school-1295",
		"name": "Tiểu học Sa Đéc 1",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc sa dec 1 dong thap"
	},
	{
		"id": "vn-school-1296",
		"name": "THPT Hồng Ngự số 1",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hong ngu so 1 dong thap"
	},
	{
		"id": "vn-school-1297",
		"name": "THPT Hồng Ngự số 2",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hong ngu so 2 dong thap"
	},
	{
		"id": "vn-school-1298",
		"name": "THCS Hồng Ngự",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hong ngu dong thap"
	},
	{
		"id": "vn-school-1299",
		"name": "Tiểu học Hồng Ngự 1",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hong ngu 1 dong thap"
	},
	{
		"id": "vn-school-1300",
		"name": "THPT Cao Lãnh số 1",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cao lanh so 1 dong thap"
	},
	{
		"id": "vn-school-1301",
		"name": "THPT Cao Lãnh số 2",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cao lanh so 2 dong thap"
	},
	{
		"id": "vn-school-1302",
		"name": "THCS Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cao lanh dong thap"
	},
	{
		"id": "vn-school-1303",
		"name": "Tiểu học Cao Lãnh 1",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cao lanh 1 dong thap"
	},
	{
		"id": "vn-school-1304",
		"name": "THPT Châu Thành số 1",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 1 dong thap"
	},
	{
		"id": "vn-school-1305",
		"name": "THPT Châu Thành số 2",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 2 dong thap"
	},
	{
		"id": "vn-school-1306",
		"name": "THCS Châu Thành",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chau thanh dong thap"
	},
	{
		"id": "vn-school-1307",
		"name": "Tiểu học Châu Thành 1",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chau thanh 1 dong thap"
	},
	{
		"id": "vn-school-1308",
		"name": "THPT Lai Vung số 1",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lai vung so 1 dong thap"
	},
	{
		"id": "vn-school-1309",
		"name": "THPT Lai Vung số 2",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lai vung so 2 dong thap"
	},
	{
		"id": "vn-school-1310",
		"name": "THCS Lai Vung",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs lai vung dong thap"
	},
	{
		"id": "vn-school-1311",
		"name": "Tiểu học Lai Vung 1",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc lai vung 1 dong thap"
	},
	{
		"id": "vn-school-1312",
		"name": "THPT Lấp Vò số 1",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lap vo so 1 dong thap"
	},
	{
		"id": "vn-school-1313",
		"name": "THPT Lấp Vò số 2",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lap vo so 2 dong thap"
	},
	{
		"id": "vn-school-1314",
		"name": "THCS Lấp Vò",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs lap vo dong thap"
	},
	{
		"id": "vn-school-1315",
		"name": "Tiểu học Lấp Vò 1",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc lap vo 1 dong thap"
	},
	{
		"id": "vn-school-1316",
		"name": "THPT Tam Nông số 1",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam nong so 1 dong thap"
	},
	{
		"id": "vn-school-1317",
		"name": "THPT Tam Nông số 2",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam nong so 2 dong thap"
	},
	{
		"id": "vn-school-1318",
		"name": "THCS Tam Nông",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tam nong dong thap"
	},
	{
		"id": "vn-school-1319",
		"name": "Tiểu học Tam Nông 1",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tam nong 1 dong thap"
	},
	{
		"id": "vn-school-1320",
		"name": "THPT Tân Hồng số 1",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan hong so 1 dong thap"
	},
	{
		"id": "vn-school-1321",
		"name": "THPT Tân Hồng số 2",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan hong so 2 dong thap"
	},
	{
		"id": "vn-school-1322",
		"name": "THCS Tân Hồng",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan hong dong thap"
	},
	{
		"id": "vn-school-1323",
		"name": "Tiểu học Tân Hồng 1",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan hong 1 dong thap"
	},
	{
		"id": "vn-school-1324",
		"name": "THPT Thanh Bình số 1",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh binh so 1 dong thap"
	},
	{
		"id": "vn-school-1325",
		"name": "THPT Thanh Bình số 2",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh binh so 2 dong thap"
	},
	{
		"id": "vn-school-1326",
		"name": "THCS Thanh Bình",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thanh binh dong thap"
	},
	{
		"id": "vn-school-1327",
		"name": "Tiểu học Thanh Bình 1",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thanh binh 1 dong thap"
	},
	{
		"id": "vn-school-1328",
		"name": "THPT Tháp Mười số 1",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thap muoi so 1 dong thap"
	},
	{
		"id": "vn-school-1329",
		"name": "THPT Tháp Mười số 2",
		"province": "Đồng Tháp",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thap muoi so 2 dong thap"
	},
	{
		"id": "vn-school-1330",
		"name": "THCS Tháp Mười",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thap muoi dong thap"
	},
	{
		"id": "vn-school-1331",
		"name": "Tiểu học Tháp Mười 1",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thap muoi 1 dong thap"
	},
	{
		"id": "vn-school-1332",
		"name": "THCS Trọng điểm Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem cao lanh dong thap"
	},
	{
		"id": "vn-school-1333",
		"name": "THCS Lê Quý Đôn - Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - cao lanh dong thap"
	},
	{
		"id": "vn-school-1334",
		"name": "THCS Nguyễn Du - Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - cao lanh dong thap"
	},
	{
		"id": "vn-school-1335",
		"name": "THCS Trần Phú - Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - cao lanh dong thap"
	},
	{
		"id": "vn-school-1336",
		"name": "Tiểu học Kim Đồng - Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - cao lanh dong thap"
	},
	{
		"id": "vn-school-1337",
		"name": "Tiểu học Lê Văn Tám - Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - cao lanh dong thap"
	},
	{
		"id": "vn-school-1338",
		"name": "Tiểu học Nguyễn Văn Trỗi - Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - cao lanh dong thap"
	},
	{
		"id": "vn-school-1339",
		"name": "Tiểu học Trần Quốc Toản - Cao Lãnh",
		"province": "Đồng Tháp",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - cao lanh dong thap"
	},
	{
		"id": "vn-school-1340",
		"name": "Phổ thông Liên cấp Sao Việt - Pleiku",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap sao viet - pleiku gia lai lien cap k12"
	},
	{
		"id": "vn-school-1341",
		"name": "Phổ thông Liên cấp Quốc tế Châu Á Thái Bình Dương Gia Lai",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te chau a thai binh duong gia lai gia lai lien cap k12"
	},
	{
		"id": "vn-school-1342",
		"name": "THCS & THPT Chu Văn An - Pleiku",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - pleiku gia lai lien cap k12"
	},
	{
		"id": "vn-school-1343",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Pleiku",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - pleiku gia lai lien cap k12"
	},
	{
		"id": "vn-school-1344",
		"name": "THPT Chuyên Hùng Vương - Gia Lai",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen hung vuong - gia lai gia lai"
	},
	{
		"id": "vn-school-1345",
		"name": "THPT Pleiku",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt pleiku gia lai"
	},
	{
		"id": "vn-school-1346",
		"name": "THPT Dân tộc Nội trú Gia Lai",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru gia lai gia lai"
	},
	{
		"id": "vn-school-1347",
		"name": "THPT Nguyễn Trãi - Pleiku",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - pleiku gia lai"
	},
	{
		"id": "vn-school-1348",
		"name": "THPT Trần Hưng Đạo - Pleiku",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - pleiku gia lai"
	},
	{
		"id": "vn-school-1349",
		"name": "THPT An Khê số 1",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt an khe so 1 gia lai"
	},
	{
		"id": "vn-school-1350",
		"name": "THPT An Khê số 2",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt an khe so 2 gia lai"
	},
	{
		"id": "vn-school-1351",
		"name": "THCS An Khê",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs an khe gia lai"
	},
	{
		"id": "vn-school-1352",
		"name": "Tiểu học An Khê 1",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc an khe 1 gia lai"
	},
	{
		"id": "vn-school-1353",
		"name": "THPT Ayun Pa số 1",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ayun pa so 1 gia lai"
	},
	{
		"id": "vn-school-1354",
		"name": "THPT Ayun Pa số 2",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ayun pa so 2 gia lai"
	},
	{
		"id": "vn-school-1355",
		"name": "THCS Ayun Pa",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ayun pa gia lai"
	},
	{
		"id": "vn-school-1356",
		"name": "Tiểu học Ayun Pa 1",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ayun pa 1 gia lai"
	},
	{
		"id": "vn-school-1357",
		"name": "THPT Chư Păh số 1",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chu pah so 1 gia lai"
	},
	{
		"id": "vn-school-1358",
		"name": "THPT Chư Păh số 2",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chu pah so 2 gia lai"
	},
	{
		"id": "vn-school-1359",
		"name": "THCS Chư Păh",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chu pah gia lai"
	},
	{
		"id": "vn-school-1360",
		"name": "Tiểu học Chư Păh 1",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chu pah 1 gia lai"
	},
	{
		"id": "vn-school-1361",
		"name": "THPT Chư Prông số 1",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chu prong so 1 gia lai"
	},
	{
		"id": "vn-school-1362",
		"name": "THPT Chư Prông số 2",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chu prong so 2 gia lai"
	},
	{
		"id": "vn-school-1363",
		"name": "THCS Chư Prông",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chu prong gia lai"
	},
	{
		"id": "vn-school-1364",
		"name": "Tiểu học Chư Prông 1",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chu prong 1 gia lai"
	},
	{
		"id": "vn-school-1365",
		"name": "THPT Chư Sê số 1",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chu se so 1 gia lai"
	},
	{
		"id": "vn-school-1366",
		"name": "THPT Chư Sê số 2",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chu se so 2 gia lai"
	},
	{
		"id": "vn-school-1367",
		"name": "THCS Chư Sê",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chu se gia lai"
	},
	{
		"id": "vn-school-1368",
		"name": "Tiểu học Chư Sê 1",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chu se 1 gia lai"
	},
	{
		"id": "vn-school-1369",
		"name": "THPT Đắk Đoa số 1",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak doa so 1 gia lai"
	},
	{
		"id": "vn-school-1370",
		"name": "THPT Đắk Đoa số 2",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak doa so 2 gia lai"
	},
	{
		"id": "vn-school-1371",
		"name": "THCS Đắk Đoa",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dak doa gia lai"
	},
	{
		"id": "vn-school-1372",
		"name": "Tiểu học Đắk Đoa 1",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dak doa 1 gia lai"
	},
	{
		"id": "vn-school-1373",
		"name": "THPT Đức Cơ số 1",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc co so 1 gia lai"
	},
	{
		"id": "vn-school-1374",
		"name": "THPT Đức Cơ số 2",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc co so 2 gia lai"
	},
	{
		"id": "vn-school-1375",
		"name": "THCS Đức Cơ",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs duc co gia lai"
	},
	{
		"id": "vn-school-1376",
		"name": "Tiểu học Đức Cơ 1",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc duc co 1 gia lai"
	},
	{
		"id": "vn-school-1377",
		"name": "THPT Ia Grai số 1",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ia grai so 1 gia lai"
	},
	{
		"id": "vn-school-1378",
		"name": "THPT Ia Grai số 2",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ia grai so 2 gia lai"
	},
	{
		"id": "vn-school-1379",
		"name": "THCS Ia Grai",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ia grai gia lai"
	},
	{
		"id": "vn-school-1380",
		"name": "Tiểu học Ia Grai 1",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ia grai 1 gia lai"
	},
	{
		"id": "vn-school-1381",
		"name": "THPT Kbang số 1",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kbang so 1 gia lai"
	},
	{
		"id": "vn-school-1382",
		"name": "THPT Kbang số 2",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kbang so 2 gia lai"
	},
	{
		"id": "vn-school-1383",
		"name": "THCS Kbang",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kbang gia lai"
	},
	{
		"id": "vn-school-1384",
		"name": "Tiểu học Kbang 1",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kbang 1 gia lai"
	},
	{
		"id": "vn-school-1385",
		"name": "THPT Mang Yang số 1",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mang yang so 1 gia lai"
	},
	{
		"id": "vn-school-1386",
		"name": "THPT Mang Yang số 2",
		"province": "Gia Lai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mang yang so 2 gia lai"
	},
	{
		"id": "vn-school-1387",
		"name": "THCS Mang Yang",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs mang yang gia lai"
	},
	{
		"id": "vn-school-1388",
		"name": "Tiểu học Mang Yang 1",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc mang yang 1 gia lai"
	},
	{
		"id": "vn-school-1389",
		"name": "THCS Trọng điểm Pleiku",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem pleiku gia lai"
	},
	{
		"id": "vn-school-1390",
		"name": "THCS Lê Quý Đôn - Pleiku",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - pleiku gia lai"
	},
	{
		"id": "vn-school-1391",
		"name": "THCS Nguyễn Du - Pleiku",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - pleiku gia lai"
	},
	{
		"id": "vn-school-1392",
		"name": "THCS Trần Phú - Pleiku",
		"province": "Gia Lai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - pleiku gia lai"
	},
	{
		"id": "vn-school-1393",
		"name": "Tiểu học Kim Đồng - Pleiku",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - pleiku gia lai"
	},
	{
		"id": "vn-school-1394",
		"name": "Tiểu học Lê Văn Tám - Pleiku",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - pleiku gia lai"
	},
	{
		"id": "vn-school-1395",
		"name": "Tiểu học Nguyễn Văn Trỗi - Pleiku",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - pleiku gia lai"
	},
	{
		"id": "vn-school-1396",
		"name": "Tiểu học Trần Quốc Toản - Pleiku",
		"province": "Gia Lai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - pleiku gia lai"
	},
	{
		"id": "vn-school-1397",
		"name": "Phổ thông Liên cấp Dân tộc Nội trú Hà Giang",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap dan toc noi tru ha giang ha giang lien cap k12"
	},
	{
		"id": "vn-school-1398",
		"name": "THCS & THPT Chu Văn An - TP. Hà Giang",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp ha giang ha giang lien cap k12"
	},
	{
		"id": "vn-school-1399",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Hà Giang",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp ha giang ha giang lien cap k12"
	},
	{
		"id": "vn-school-1400",
		"name": "THPT Chuyên Hà Giang",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen ha giang ha giang"
	},
	{
		"id": "vn-school-1401",
		"name": "THPT TP. Hà Giang",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp ha giang ha giang"
	},
	{
		"id": "vn-school-1402",
		"name": "THPT Dân tộc Nội trú Hà Giang",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru ha giang ha giang"
	},
	{
		"id": "vn-school-1403",
		"name": "THPT Nguyễn Trãi - TP. Hà Giang",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp ha giang ha giang"
	},
	{
		"id": "vn-school-1404",
		"name": "THPT Trần Hưng Đạo - TP. Hà Giang",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp ha giang ha giang"
	},
	{
		"id": "vn-school-1405",
		"name": "THPT Bắc Mê số 1",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac me so 1 ha giang"
	},
	{
		"id": "vn-school-1406",
		"name": "THPT Bắc Mê số 2",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac me so 2 ha giang"
	},
	{
		"id": "vn-school-1407",
		"name": "THCS Bắc Mê",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bac me ha giang"
	},
	{
		"id": "vn-school-1408",
		"name": "Tiểu học Bắc Mê 1",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bac me 1 ha giang"
	},
	{
		"id": "vn-school-1409",
		"name": "THPT Bắc Quang số 1",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac quang so 1 ha giang"
	},
	{
		"id": "vn-school-1410",
		"name": "THPT Bắc Quang số 2",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac quang so 2 ha giang"
	},
	{
		"id": "vn-school-1411",
		"name": "THCS Bắc Quang",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bac quang ha giang"
	},
	{
		"id": "vn-school-1412",
		"name": "Tiểu học Bắc Quang 1",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bac quang 1 ha giang"
	},
	{
		"id": "vn-school-1413",
		"name": "THPT Đồng Văn số 1",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong van so 1 ha giang"
	},
	{
		"id": "vn-school-1414",
		"name": "THPT Đồng Văn số 2",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong van so 2 ha giang"
	},
	{
		"id": "vn-school-1415",
		"name": "THCS Đồng Văn",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dong van ha giang"
	},
	{
		"id": "vn-school-1416",
		"name": "Tiểu học Đồng Văn 1",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dong van 1 ha giang"
	},
	{
		"id": "vn-school-1417",
		"name": "THPT Hoàng Su Phì số 1",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoang su phi so 1 ha giang"
	},
	{
		"id": "vn-school-1418",
		"name": "THPT Hoàng Su Phì số 2",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoang su phi so 2 ha giang"
	},
	{
		"id": "vn-school-1419",
		"name": "THCS Hoàng Su Phì",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hoang su phi ha giang"
	},
	{
		"id": "vn-school-1420",
		"name": "Tiểu học Hoàng Su Phì 1",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hoang su phi 1 ha giang"
	},
	{
		"id": "vn-school-1421",
		"name": "THPT Mèo Vạc số 1",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt meo vac so 1 ha giang"
	},
	{
		"id": "vn-school-1422",
		"name": "THPT Mèo Vạc số 2",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt meo vac so 2 ha giang"
	},
	{
		"id": "vn-school-1423",
		"name": "THCS Mèo Vạc",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs meo vac ha giang"
	},
	{
		"id": "vn-school-1424",
		"name": "Tiểu học Mèo Vạc 1",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc meo vac 1 ha giang"
	},
	{
		"id": "vn-school-1425",
		"name": "THPT Quản Bạ số 1",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quan ba so 1 ha giang"
	},
	{
		"id": "vn-school-1426",
		"name": "THPT Quản Bạ số 2",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quan ba so 2 ha giang"
	},
	{
		"id": "vn-school-1427",
		"name": "THCS Quản Bạ",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs quan ba ha giang"
	},
	{
		"id": "vn-school-1428",
		"name": "Tiểu học Quản Bạ 1",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc quan ba 1 ha giang"
	},
	{
		"id": "vn-school-1429",
		"name": "THPT Quang Bình số 1",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quang binh so 1 ha giang"
	},
	{
		"id": "vn-school-1430",
		"name": "THPT Quang Bình số 2",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quang binh so 2 ha giang"
	},
	{
		"id": "vn-school-1431",
		"name": "THCS Quang Bình",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs quang binh ha giang"
	},
	{
		"id": "vn-school-1432",
		"name": "Tiểu học Quang Bình 1",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc quang binh 1 ha giang"
	},
	{
		"id": "vn-school-1433",
		"name": "THPT Vị Xuyên số 1",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vi xuyen so 1 ha giang"
	},
	{
		"id": "vn-school-1434",
		"name": "THPT Vị Xuyên số 2",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vi xuyen so 2 ha giang"
	},
	{
		"id": "vn-school-1435",
		"name": "THCS Vị Xuyên",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vi xuyen ha giang"
	},
	{
		"id": "vn-school-1436",
		"name": "Tiểu học Vị Xuyên 1",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vi xuyen 1 ha giang"
	},
	{
		"id": "vn-school-1437",
		"name": "THPT Xín Mần số 1",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt xin man so 1 ha giang"
	},
	{
		"id": "vn-school-1438",
		"name": "THPT Xín Mần số 2",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt xin man so 2 ha giang"
	},
	{
		"id": "vn-school-1439",
		"name": "THCS Xín Mần",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs xin man ha giang"
	},
	{
		"id": "vn-school-1440",
		"name": "Tiểu học Xín Mần 1",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc xin man 1 ha giang"
	},
	{
		"id": "vn-school-1441",
		"name": "THPT Yên Minh số 1",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen minh so 1 ha giang"
	},
	{
		"id": "vn-school-1442",
		"name": "THPT Yên Minh số 2",
		"province": "Hà Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen minh so 2 ha giang"
	},
	{
		"id": "vn-school-1443",
		"name": "THCS Yên Minh",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs yen minh ha giang"
	},
	{
		"id": "vn-school-1444",
		"name": "Tiểu học Yên Minh 1",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc yen minh 1 ha giang"
	},
	{
		"id": "vn-school-1445",
		"name": "THCS Trọng điểm TP. Hà Giang",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp ha giang ha giang"
	},
	{
		"id": "vn-school-1446",
		"name": "THCS Lê Quý Đôn - TP. Hà Giang",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp ha giang ha giang"
	},
	{
		"id": "vn-school-1447",
		"name": "THCS Nguyễn Du - TP. Hà Giang",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp ha giang ha giang"
	},
	{
		"id": "vn-school-1448",
		"name": "THCS Trần Phú - TP. Hà Giang",
		"province": "Hà Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp ha giang ha giang"
	},
	{
		"id": "vn-school-1449",
		"name": "Tiểu học Kim Đồng - TP. Hà Giang",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp ha giang ha giang"
	},
	{
		"id": "vn-school-1450",
		"name": "Tiểu học Lê Văn Tám - TP. Hà Giang",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp ha giang ha giang"
	},
	{
		"id": "vn-school-1451",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Hà Giang",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp ha giang ha giang"
	},
	{
		"id": "vn-school-1452",
		"name": "Tiểu học Trần Quốc Toản - TP. Hà Giang",
		"province": "Hà Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp ha giang ha giang"
	},
	{
		"id": "vn-school-1453",
		"name": "Phổ thông Liên cấp FPT Hà Nam",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap fpt ha nam ha nam lien cap k12"
	},
	{
		"id": "vn-school-1454",
		"name": "THCS & THPT Chu Văn An - Phủ Lý",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - phu ly ha nam lien cap k12"
	},
	{
		"id": "vn-school-1455",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Phủ Lý",
		"province": "Hà Nam",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - phu ly ha nam lien cap k12"
	},
	{
		"id": "vn-school-1456",
		"name": "THPT Chuyên Biên Hòa",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen bien hoa ha nam"
	},
	{
		"id": "vn-school-1457",
		"name": "THPT Phủ Lý",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu ly ha nam"
	},
	{
		"id": "vn-school-1458",
		"name": "THPT Dân tộc Nội trú Hà Nam",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru ha nam ha nam"
	},
	{
		"id": "vn-school-1459",
		"name": "THPT Nguyễn Trãi - Phủ Lý",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - phu ly ha nam"
	},
	{
		"id": "vn-school-1460",
		"name": "THPT Trần Hưng Đạo - Phủ Lý",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - phu ly ha nam"
	},
	{
		"id": "vn-school-1461",
		"name": "THPT Duy Tiên số 1",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duy tien so 1 ha nam"
	},
	{
		"id": "vn-school-1462",
		"name": "THPT Duy Tiên số 2",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duy tien so 2 ha nam"
	},
	{
		"id": "vn-school-1463",
		"name": "THCS Duy Tiên",
		"province": "Hà Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs duy tien ha nam"
	},
	{
		"id": "vn-school-1464",
		"name": "Tiểu học Duy Tiên 1",
		"province": "Hà Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc duy tien 1 ha nam"
	},
	{
		"id": "vn-school-1465",
		"name": "THPT Kim Bảng số 1",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kim bang so 1 ha nam"
	},
	{
		"id": "vn-school-1466",
		"name": "THPT Kim Bảng số 2",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kim bang so 2 ha nam"
	},
	{
		"id": "vn-school-1467",
		"name": "THCS Kim Bảng",
		"province": "Hà Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kim bang ha nam"
	},
	{
		"id": "vn-school-1468",
		"name": "Tiểu học Kim Bảng 1",
		"province": "Hà Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim bang 1 ha nam"
	},
	{
		"id": "vn-school-1469",
		"name": "THPT Bình Lục số 1",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh luc so 1 ha nam"
	},
	{
		"id": "vn-school-1470",
		"name": "THPT Bình Lục số 2",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh luc so 2 ha nam"
	},
	{
		"id": "vn-school-1471",
		"name": "THCS Bình Lục",
		"province": "Hà Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs binh luc ha nam"
	},
	{
		"id": "vn-school-1472",
		"name": "Tiểu học Bình Lục 1",
		"province": "Hà Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc binh luc 1 ha nam"
	},
	{
		"id": "vn-school-1473",
		"name": "THPT Lý Nhân số 1",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ly nhan so 1 ha nam"
	},
	{
		"id": "vn-school-1474",
		"name": "THPT Lý Nhân số 2",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ly nhan so 2 ha nam"
	},
	{
		"id": "vn-school-1475",
		"name": "THCS Lý Nhân",
		"province": "Hà Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ly nhan ha nam"
	},
	{
		"id": "vn-school-1476",
		"name": "Tiểu học Lý Nhân 1",
		"province": "Hà Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ly nhan 1 ha nam"
	},
	{
		"id": "vn-school-1477",
		"name": "THPT Thanh Liêm số 1",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh liem so 1 ha nam"
	},
	{
		"id": "vn-school-1478",
		"name": "THPT Thanh Liêm số 2",
		"province": "Hà Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh liem so 2 ha nam"
	},
	{
		"id": "vn-school-1479",
		"name": "THCS Thanh Liêm",
		"province": "Hà Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thanh liem ha nam"
	},
	{
		"id": "vn-school-1480",
		"name": "Tiểu học Thanh Liêm 1",
		"province": "Hà Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thanh liem 1 ha nam"
	},
	{
		"id": "vn-school-1481",
		"name": "THCS Trọng điểm Phủ Lý",
		"province": "Hà Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem phu ly ha nam"
	},
	{
		"id": "vn-school-1482",
		"name": "THCS Lê Quý Đôn - Phủ Lý",
		"province": "Hà Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - phu ly ha nam"
	},
	{
		"id": "vn-school-1483",
		"name": "THCS Nguyễn Du - Phủ Lý",
		"province": "Hà Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - phu ly ha nam"
	},
	{
		"id": "vn-school-1484",
		"name": "THCS Trần Phú - Phủ Lý",
		"province": "Hà Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - phu ly ha nam"
	},
	{
		"id": "vn-school-1485",
		"name": "Tiểu học Kim Đồng - Phủ Lý",
		"province": "Hà Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - phu ly ha nam"
	},
	{
		"id": "vn-school-1486",
		"name": "Tiểu học Lê Văn Tám - Phủ Lý",
		"province": "Hà Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - phu ly ha nam"
	},
	{
		"id": "vn-school-1487",
		"name": "Tiểu học Nguyễn Văn Trỗi - Phủ Lý",
		"province": "Hà Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - phu ly ha nam"
	},
	{
		"id": "vn-school-1488",
		"name": "Tiểu học Trần Quốc Toản - Phủ Lý",
		"province": "Hà Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - phu ly ha nam"
	},
	{
		"id": "vn-school-1489",
		"name": "Phổ thông Liên cấp Albert Einstein Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap albert einstein ha tinh ha tinh lien cap k12"
	},
	{
		"id": "vn-school-1490",
		"name": "Phổ thông Liên cấp iSchool Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap ischool ha tinh ha tinh lien cap k12"
	},
	{
		"id": "vn-school-1491",
		"name": "THCS & THPT Chu Văn An - TP. Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp ha tinh ha tinh lien cap k12"
	},
	{
		"id": "vn-school-1492",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp ha tinh ha tinh lien cap k12"
	},
	{
		"id": "vn-school-1493",
		"name": "THPT Chuyên Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen ha tinh ha tinh"
	},
	{
		"id": "vn-school-1494",
		"name": "THPT TP. Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp ha tinh ha tinh"
	},
	{
		"id": "vn-school-1495",
		"name": "THPT Dân tộc Nội trú Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru ha tinh ha tinh"
	},
	{
		"id": "vn-school-1496",
		"name": "THPT Nguyễn Trãi - TP. Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp ha tinh ha tinh"
	},
	{
		"id": "vn-school-1497",
		"name": "THPT Trần Hưng Đạo - TP. Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp ha tinh ha tinh"
	},
	{
		"id": "vn-school-1498",
		"name": "THPT Hồng Lĩnh số 1",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hong linh so 1 ha tinh"
	},
	{
		"id": "vn-school-1499",
		"name": "THPT Hồng Lĩnh số 2",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hong linh so 2 ha tinh"
	},
	{
		"id": "vn-school-1500",
		"name": "THCS Hồng Lĩnh",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hong linh ha tinh"
	},
	{
		"id": "vn-school-1501",
		"name": "Tiểu học Hồng Lĩnh 1",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hong linh 1 ha tinh"
	},
	{
		"id": "vn-school-1502",
		"name": "THPT Kỳ Anh số 1",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ky anh so 1 ha tinh"
	},
	{
		"id": "vn-school-1503",
		"name": "THPT Kỳ Anh số 2",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ky anh so 2 ha tinh"
	},
	{
		"id": "vn-school-1504",
		"name": "THCS Kỳ Anh",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ky anh ha tinh"
	},
	{
		"id": "vn-school-1505",
		"name": "Tiểu học Kỳ Anh 1",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ky anh 1 ha tinh"
	},
	{
		"id": "vn-school-1506",
		"name": "THPT Cẩm Xuyên số 1",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam xuyen so 1 ha tinh"
	},
	{
		"id": "vn-school-1507",
		"name": "THPT Cẩm Xuyên số 2",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam xuyen so 2 ha tinh"
	},
	{
		"id": "vn-school-1508",
		"name": "THCS Cẩm Xuyên",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cam xuyen ha tinh"
	},
	{
		"id": "vn-school-1509",
		"name": "Tiểu học Cẩm Xuyên 1",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cam xuyen 1 ha tinh"
	},
	{
		"id": "vn-school-1510",
		"name": "THPT Can Lộc số 1",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt can loc so 1 ha tinh"
	},
	{
		"id": "vn-school-1511",
		"name": "THPT Can Lộc số 2",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt can loc so 2 ha tinh"
	},
	{
		"id": "vn-school-1512",
		"name": "THCS Can Lộc",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs can loc ha tinh"
	},
	{
		"id": "vn-school-1513",
		"name": "Tiểu học Can Lộc 1",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc can loc 1 ha tinh"
	},
	{
		"id": "vn-school-1514",
		"name": "THPT Đức Thọ số 1",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc tho so 1 ha tinh"
	},
	{
		"id": "vn-school-1515",
		"name": "THPT Đức Thọ số 2",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc tho so 2 ha tinh"
	},
	{
		"id": "vn-school-1516",
		"name": "THCS Đức Thọ",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs duc tho ha tinh"
	},
	{
		"id": "vn-school-1517",
		"name": "Tiểu học Đức Thọ 1",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc duc tho 1 ha tinh"
	},
	{
		"id": "vn-school-1518",
		"name": "THPT Hương Khê số 1",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt huong khe so 1 ha tinh"
	},
	{
		"id": "vn-school-1519",
		"name": "THPT Hương Khê số 2",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt huong khe so 2 ha tinh"
	},
	{
		"id": "vn-school-1520",
		"name": "THCS Hương Khê",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs huong khe ha tinh"
	},
	{
		"id": "vn-school-1521",
		"name": "Tiểu học Hương Khê 1",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc huong khe 1 ha tinh"
	},
	{
		"id": "vn-school-1522",
		"name": "THPT Hương Sơn số 1",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt huong son so 1 ha tinh"
	},
	{
		"id": "vn-school-1523",
		"name": "THPT Hương Sơn số 2",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt huong son so 2 ha tinh"
	},
	{
		"id": "vn-school-1524",
		"name": "THCS Hương Sơn",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs huong son ha tinh"
	},
	{
		"id": "vn-school-1525",
		"name": "Tiểu học Hương Sơn 1",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc huong son 1 ha tinh"
	},
	{
		"id": "vn-school-1526",
		"name": "THPT Lộc Hà số 1",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt loc ha so 1 ha tinh"
	},
	{
		"id": "vn-school-1527",
		"name": "THPT Lộc Hà số 2",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt loc ha so 2 ha tinh"
	},
	{
		"id": "vn-school-1528",
		"name": "THCS Lộc Hà",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs loc ha ha tinh"
	},
	{
		"id": "vn-school-1529",
		"name": "Tiểu học Lộc Hà 1",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc loc ha 1 ha tinh"
	},
	{
		"id": "vn-school-1530",
		"name": "THPT Nghi Xuân số 1",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nghi xuan so 1 ha tinh"
	},
	{
		"id": "vn-school-1531",
		"name": "THPT Nghi Xuân số 2",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nghi xuan so 2 ha tinh"
	},
	{
		"id": "vn-school-1532",
		"name": "THCS Nghi Xuân",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nghi xuan ha tinh"
	},
	{
		"id": "vn-school-1533",
		"name": "Tiểu học Nghi Xuân 1",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nghi xuan 1 ha tinh"
	},
	{
		"id": "vn-school-1534",
		"name": "THPT Thạch Hà số 1",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thach ha so 1 ha tinh"
	},
	{
		"id": "vn-school-1535",
		"name": "THPT Thạch Hà số 2",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thach ha so 2 ha tinh"
	},
	{
		"id": "vn-school-1536",
		"name": "THCS Thạch Hà",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thach ha ha tinh"
	},
	{
		"id": "vn-school-1537",
		"name": "Tiểu học Thạch Hà 1",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thach ha 1 ha tinh"
	},
	{
		"id": "vn-school-1538",
		"name": "THPT Vũ Quang số 1",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vu quang so 1 ha tinh"
	},
	{
		"id": "vn-school-1539",
		"name": "THPT Vũ Quang số 2",
		"province": "Hà Tĩnh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vu quang so 2 ha tinh"
	},
	{
		"id": "vn-school-1540",
		"name": "THCS Vũ Quang",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vu quang ha tinh"
	},
	{
		"id": "vn-school-1541",
		"name": "Tiểu học Vũ Quang 1",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vu quang 1 ha tinh"
	},
	{
		"id": "vn-school-1542",
		"name": "THCS Trọng điểm TP. Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp ha tinh ha tinh"
	},
	{
		"id": "vn-school-1543",
		"name": "THCS Lê Quý Đôn - TP. Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp ha tinh ha tinh"
	},
	{
		"id": "vn-school-1544",
		"name": "THCS Nguyễn Du - TP. Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp ha tinh ha tinh"
	},
	{
		"id": "vn-school-1545",
		"name": "THCS Trần Phú - TP. Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp ha tinh ha tinh"
	},
	{
		"id": "vn-school-1546",
		"name": "Tiểu học Kim Đồng - TP. Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp ha tinh ha tinh"
	},
	{
		"id": "vn-school-1547",
		"name": "Tiểu học Lê Văn Tám - TP. Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp ha tinh ha tinh"
	},
	{
		"id": "vn-school-1548",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp ha tinh ha tinh"
	},
	{
		"id": "vn-school-1549",
		"name": "Tiểu học Trần Quốc Toản - TP. Hà Tĩnh",
		"province": "Hà Tĩnh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp ha tinh ha tinh"
	},
	{
		"id": "vn-school-1550",
		"name": "Phổ thông Liên cấp Marie Curie Hải Dương",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap marie curie hai duong hai duong lien cap k12"
	},
	{
		"id": "vn-school-1551",
		"name": "THCS & THPT Chu Văn An - TP. Hải Dương",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp hai duong hai duong lien cap k12"
	},
	{
		"id": "vn-school-1552",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Hải Dương",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp hai duong hai duong lien cap k12"
	},
	{
		"id": "vn-school-1553",
		"name": "THPT Chuyên Nguyễn Trãi",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen nguyen trai hai duong"
	},
	{
		"id": "vn-school-1554",
		"name": "THPT TP. Hải Dương",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp hai duong hai duong"
	},
	{
		"id": "vn-school-1555",
		"name": "THPT Dân tộc Nội trú Hải Dương",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru hai duong hai duong"
	},
	{
		"id": "vn-school-1556",
		"name": "THPT Nguyễn Trãi - TP. Hải Dương",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp hai duong hai duong"
	},
	{
		"id": "vn-school-1557",
		"name": "THPT Trần Hưng Đạo - TP. Hải Dương",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp hai duong hai duong"
	},
	{
		"id": "vn-school-1558",
		"name": "THPT Chí Linh số 1",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chi linh so 1 hai duong"
	},
	{
		"id": "vn-school-1559",
		"name": "THPT Chí Linh số 2",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chi linh so 2 hai duong"
	},
	{
		"id": "vn-school-1560",
		"name": "THCS Chí Linh",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chi linh hai duong"
	},
	{
		"id": "vn-school-1561",
		"name": "Tiểu học Chí Linh 1",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chi linh 1 hai duong"
	},
	{
		"id": "vn-school-1562",
		"name": "THPT Kinh Môn số 1",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kinh mon so 1 hai duong"
	},
	{
		"id": "vn-school-1563",
		"name": "THPT Kinh Môn số 2",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kinh mon so 2 hai duong"
	},
	{
		"id": "vn-school-1564",
		"name": "THCS Kinh Môn",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kinh mon hai duong"
	},
	{
		"id": "vn-school-1565",
		"name": "Tiểu học Kinh Môn 1",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kinh mon 1 hai duong"
	},
	{
		"id": "vn-school-1566",
		"name": "THPT Bình Giang số 1",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh giang so 1 hai duong"
	},
	{
		"id": "vn-school-1567",
		"name": "THPT Bình Giang số 2",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh giang so 2 hai duong"
	},
	{
		"id": "vn-school-1568",
		"name": "THCS Bình Giang",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs binh giang hai duong"
	},
	{
		"id": "vn-school-1569",
		"name": "Tiểu học Bình Giang 1",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc binh giang 1 hai duong"
	},
	{
		"id": "vn-school-1570",
		"name": "THPT Cẩm Giàng số 1",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam giang so 1 hai duong"
	},
	{
		"id": "vn-school-1571",
		"name": "THPT Cẩm Giàng số 2",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam giang so 2 hai duong"
	},
	{
		"id": "vn-school-1572",
		"name": "THCS Cẩm Giàng",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cam giang hai duong"
	},
	{
		"id": "vn-school-1573",
		"name": "Tiểu học Cẩm Giàng 1",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cam giang 1 hai duong"
	},
	{
		"id": "vn-school-1574",
		"name": "THPT Gia Lộc số 1",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt gia loc so 1 hai duong"
	},
	{
		"id": "vn-school-1575",
		"name": "THPT Gia Lộc số 2",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt gia loc so 2 hai duong"
	},
	{
		"id": "vn-school-1576",
		"name": "THCS Gia Lộc",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs gia loc hai duong"
	},
	{
		"id": "vn-school-1577",
		"name": "Tiểu học Gia Lộc 1",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc gia loc 1 hai duong"
	},
	{
		"id": "vn-school-1578",
		"name": "THPT Kim Thành số 1",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kim thanh so 1 hai duong"
	},
	{
		"id": "vn-school-1579",
		"name": "THPT Kim Thành số 2",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kim thanh so 2 hai duong"
	},
	{
		"id": "vn-school-1580",
		"name": "THCS Kim Thành",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kim thanh hai duong"
	},
	{
		"id": "vn-school-1581",
		"name": "Tiểu học Kim Thành 1",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim thanh 1 hai duong"
	},
	{
		"id": "vn-school-1582",
		"name": "THPT Nam Sách số 1",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nam sach so 1 hai duong"
	},
	{
		"id": "vn-school-1583",
		"name": "THPT Nam Sách số 2",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nam sach so 2 hai duong"
	},
	{
		"id": "vn-school-1584",
		"name": "THCS Nam Sách",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nam sach hai duong"
	},
	{
		"id": "vn-school-1585",
		"name": "Tiểu học Nam Sách 1",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nam sach 1 hai duong"
	},
	{
		"id": "vn-school-1586",
		"name": "THPT Ninh Giang số 1",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ninh giang so 1 hai duong"
	},
	{
		"id": "vn-school-1587",
		"name": "THPT Ninh Giang số 2",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ninh giang so 2 hai duong"
	},
	{
		"id": "vn-school-1588",
		"name": "THCS Ninh Giang",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ninh giang hai duong"
	},
	{
		"id": "vn-school-1589",
		"name": "Tiểu học Ninh Giang 1",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ninh giang 1 hai duong"
	},
	{
		"id": "vn-school-1590",
		"name": "THPT Thanh Hà số 1",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh ha so 1 hai duong"
	},
	{
		"id": "vn-school-1591",
		"name": "THPT Thanh Hà số 2",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh ha so 2 hai duong"
	},
	{
		"id": "vn-school-1592",
		"name": "THCS Thanh Hà",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thanh ha hai duong"
	},
	{
		"id": "vn-school-1593",
		"name": "Tiểu học Thanh Hà 1",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thanh ha 1 hai duong"
	},
	{
		"id": "vn-school-1594",
		"name": "THPT Thanh Miện số 1",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh mien so 1 hai duong"
	},
	{
		"id": "vn-school-1595",
		"name": "THPT Thanh Miện số 2",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh mien so 2 hai duong"
	},
	{
		"id": "vn-school-1596",
		"name": "THCS Thanh Miện",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thanh mien hai duong"
	},
	{
		"id": "vn-school-1597",
		"name": "Tiểu học Thanh Miện 1",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thanh mien 1 hai duong"
	},
	{
		"id": "vn-school-1598",
		"name": "THPT Tứ Kỳ số 1",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tu ky so 1 hai duong"
	},
	{
		"id": "vn-school-1599",
		"name": "THPT Tứ Kỳ số 2",
		"province": "Hải Dương",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tu ky so 2 hai duong"
	},
	{
		"id": "vn-school-1600",
		"name": "THCS Tứ Kỳ",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tu ky hai duong"
	},
	{
		"id": "vn-school-1601",
		"name": "Tiểu học Tứ Kỳ 1",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tu ky 1 hai duong"
	},
	{
		"id": "vn-school-1602",
		"name": "THCS Trọng điểm TP. Hải Dương",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp hai duong hai duong"
	},
	{
		"id": "vn-school-1603",
		"name": "THCS Lê Quý Đôn - TP. Hải Dương",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp hai duong hai duong"
	},
	{
		"id": "vn-school-1604",
		"name": "THCS Nguyễn Du - TP. Hải Dương",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp hai duong hai duong"
	},
	{
		"id": "vn-school-1605",
		"name": "THCS Trần Phú - TP. Hải Dương",
		"province": "Hải Dương",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp hai duong hai duong"
	},
	{
		"id": "vn-school-1606",
		"name": "Tiểu học Kim Đồng - TP. Hải Dương",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp hai duong hai duong"
	},
	{
		"id": "vn-school-1607",
		"name": "Tiểu học Lê Văn Tám - TP. Hải Dương",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp hai duong hai duong"
	},
	{
		"id": "vn-school-1608",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Hải Dương",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp hai duong hai duong"
	},
	{
		"id": "vn-school-1609",
		"name": "Tiểu học Trần Quốc Toản - TP. Hải Dương",
		"province": "Hải Dương",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp hai duong hai duong"
	},
	{
		"id": "vn-school-1610",
		"name": "Phổ thông Liên cấp FPT Hậu Giang",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap fpt hau giang hau giang lien cap k12"
	},
	{
		"id": "vn-school-1611",
		"name": "THCS & THPT Chu Văn An - Vị Thanh",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - vi thanh hau giang lien cap k12"
	},
	{
		"id": "vn-school-1612",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Vị Thanh",
		"province": "Hậu Giang",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - vi thanh hau giang lien cap k12"
	},
	{
		"id": "vn-school-1613",
		"name": "THPT Chuyên Vị Thanh",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen vi thanh hau giang"
	},
	{
		"id": "vn-school-1614",
		"name": "THPT Vị Thanh",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vi thanh hau giang"
	},
	{
		"id": "vn-school-1615",
		"name": "THPT Dân tộc Nội trú Hậu Giang",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru hau giang hau giang"
	},
	{
		"id": "vn-school-1616",
		"name": "THPT Nguyễn Trãi - Vị Thanh",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - vi thanh hau giang"
	},
	{
		"id": "vn-school-1617",
		"name": "THPT Trần Hưng Đạo - Vị Thanh",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - vi thanh hau giang"
	},
	{
		"id": "vn-school-1618",
		"name": "THPT Ngã Bảy số 1",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nga bay so 1 hau giang"
	},
	{
		"id": "vn-school-1619",
		"name": "THPT Ngã Bảy số 2",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nga bay so 2 hau giang"
	},
	{
		"id": "vn-school-1620",
		"name": "THCS Ngã Bảy",
		"province": "Hậu Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nga bay hau giang"
	},
	{
		"id": "vn-school-1621",
		"name": "Tiểu học Ngã Bảy 1",
		"province": "Hậu Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nga bay 1 hau giang"
	},
	{
		"id": "vn-school-1622",
		"name": "THPT Long Mỹ số 1",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt long my so 1 hau giang"
	},
	{
		"id": "vn-school-1623",
		"name": "THPT Long Mỹ số 2",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt long my so 2 hau giang"
	},
	{
		"id": "vn-school-1624",
		"name": "THCS Long Mỹ",
		"province": "Hậu Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs long my hau giang"
	},
	{
		"id": "vn-school-1625",
		"name": "Tiểu học Long Mỹ 1",
		"province": "Hậu Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc long my 1 hau giang"
	},
	{
		"id": "vn-school-1626",
		"name": "THPT Châu Thành số 1",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 1 hau giang"
	},
	{
		"id": "vn-school-1627",
		"name": "THPT Châu Thành số 2",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 2 hau giang"
	},
	{
		"id": "vn-school-1628",
		"name": "THCS Châu Thành",
		"province": "Hậu Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chau thanh hau giang"
	},
	{
		"id": "vn-school-1629",
		"name": "Tiểu học Châu Thành 1",
		"province": "Hậu Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chau thanh 1 hau giang"
	},
	{
		"id": "vn-school-1630",
		"name": "THPT Châu Thành A số 1",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh a so 1 hau giang"
	},
	{
		"id": "vn-school-1631",
		"name": "THPT Châu Thành A số 2",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh a so 2 hau giang"
	},
	{
		"id": "vn-school-1632",
		"name": "THCS Châu Thành A",
		"province": "Hậu Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chau thanh a hau giang"
	},
	{
		"id": "vn-school-1633",
		"name": "Tiểu học Châu Thành A 1",
		"province": "Hậu Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chau thanh a 1 hau giang"
	},
	{
		"id": "vn-school-1634",
		"name": "THPT Phụng Hiệp số 1",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phung hiep so 1 hau giang"
	},
	{
		"id": "vn-school-1635",
		"name": "THPT Phụng Hiệp số 2",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phung hiep so 2 hau giang"
	},
	{
		"id": "vn-school-1636",
		"name": "THCS Phụng Hiệp",
		"province": "Hậu Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phung hiep hau giang"
	},
	{
		"id": "vn-school-1637",
		"name": "Tiểu học Phụng Hiệp 1",
		"province": "Hậu Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phung hiep 1 hau giang"
	},
	{
		"id": "vn-school-1638",
		"name": "THPT Vị Thủy số 1",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vi thuy so 1 hau giang"
	},
	{
		"id": "vn-school-1639",
		"name": "THPT Vị Thủy số 2",
		"province": "Hậu Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vi thuy so 2 hau giang"
	},
	{
		"id": "vn-school-1640",
		"name": "THCS Vị Thủy",
		"province": "Hậu Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vi thuy hau giang"
	},
	{
		"id": "vn-school-1641",
		"name": "Tiểu học Vị Thủy 1",
		"province": "Hậu Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vi thuy 1 hau giang"
	},
	{
		"id": "vn-school-1642",
		"name": "THCS Trọng điểm Vị Thanh",
		"province": "Hậu Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem vi thanh hau giang"
	},
	{
		"id": "vn-school-1643",
		"name": "THCS Lê Quý Đôn - Vị Thanh",
		"province": "Hậu Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - vi thanh hau giang"
	},
	{
		"id": "vn-school-1644",
		"name": "THCS Nguyễn Du - Vị Thanh",
		"province": "Hậu Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - vi thanh hau giang"
	},
	{
		"id": "vn-school-1645",
		"name": "THCS Trần Phú - Vị Thanh",
		"province": "Hậu Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - vi thanh hau giang"
	},
	{
		"id": "vn-school-1646",
		"name": "Tiểu học Kim Đồng - Vị Thanh",
		"province": "Hậu Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - vi thanh hau giang"
	},
	{
		"id": "vn-school-1647",
		"name": "Tiểu học Lê Văn Tám - Vị Thanh",
		"province": "Hậu Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - vi thanh hau giang"
	},
	{
		"id": "vn-school-1648",
		"name": "Tiểu học Nguyễn Văn Trỗi - Vị Thanh",
		"province": "Hậu Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - vi thanh hau giang"
	},
	{
		"id": "vn-school-1649",
		"name": "Tiểu học Trần Quốc Toản - Vị Thanh",
		"province": "Hậu Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - vi thanh hau giang"
	},
	{
		"id": "vn-school-1650",
		"name": "Phổ thông Liên cấp Dân tộc Nội trú Hòa Bình",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap dan toc noi tru hoa binh hoa binh lien cap k12"
	},
	{
		"id": "vn-school-1651",
		"name": "THCS & THPT Chu Văn An - TP. Hòa Bình",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp hoa binh hoa binh lien cap k12"
	},
	{
		"id": "vn-school-1652",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Hòa Bình",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp hoa binh hoa binh lien cap k12"
	},
	{
		"id": "vn-school-1653",
		"name": "THPT Chuyên Hoàng Văn Thụ",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen hoang van thu hoa binh"
	},
	{
		"id": "vn-school-1654",
		"name": "THPT TP. Hòa Bình",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp hoa binh hoa binh"
	},
	{
		"id": "vn-school-1655",
		"name": "THPT Dân tộc Nội trú Hòa Bình",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru hoa binh hoa binh"
	},
	{
		"id": "vn-school-1656",
		"name": "THPT Nguyễn Trãi - TP. Hòa Bình",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp hoa binh hoa binh"
	},
	{
		"id": "vn-school-1657",
		"name": "THPT Trần Hưng Đạo - TP. Hòa Bình",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp hoa binh hoa binh"
	},
	{
		"id": "vn-school-1658",
		"name": "THPT Cao Phong số 1",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cao phong so 1 hoa binh"
	},
	{
		"id": "vn-school-1659",
		"name": "THPT Cao Phong số 2",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cao phong so 2 hoa binh"
	},
	{
		"id": "vn-school-1660",
		"name": "THCS Cao Phong",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cao phong hoa binh"
	},
	{
		"id": "vn-school-1661",
		"name": "Tiểu học Cao Phong 1",
		"province": "Hòa Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cao phong 1 hoa binh"
	},
	{
		"id": "vn-school-1662",
		"name": "THPT Đà Bắc số 1",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt da bac so 1 hoa binh"
	},
	{
		"id": "vn-school-1663",
		"name": "THPT Đà Bắc số 2",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt da bac so 2 hoa binh"
	},
	{
		"id": "vn-school-1664",
		"name": "THCS Đà Bắc",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs da bac hoa binh"
	},
	{
		"id": "vn-school-1665",
		"name": "Tiểu học Đà Bắc 1",
		"province": "Hòa Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc da bac 1 hoa binh"
	},
	{
		"id": "vn-school-1666",
		"name": "THPT Kim Bôi số 1",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kim boi so 1 hoa binh"
	},
	{
		"id": "vn-school-1667",
		"name": "THPT Kim Bôi số 2",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kim boi so 2 hoa binh"
	},
	{
		"id": "vn-school-1668",
		"name": "THCS Kim Bôi",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kim boi hoa binh"
	},
	{
		"id": "vn-school-1669",
		"name": "Tiểu học Kim Bôi 1",
		"province": "Hòa Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim boi 1 hoa binh"
	},
	{
		"id": "vn-school-1670",
		"name": "THPT Lạc Sơn số 1",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lac son so 1 hoa binh"
	},
	{
		"id": "vn-school-1671",
		"name": "THPT Lạc Sơn số 2",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lac son so 2 hoa binh"
	},
	{
		"id": "vn-school-1672",
		"name": "THCS Lạc Sơn",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs lac son hoa binh"
	},
	{
		"id": "vn-school-1673",
		"name": "Tiểu học Lạc Sơn 1",
		"province": "Hòa Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc lac son 1 hoa binh"
	},
	{
		"id": "vn-school-1674",
		"name": "THPT Lạc Thủy số 1",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lac thuy so 1 hoa binh"
	},
	{
		"id": "vn-school-1675",
		"name": "THPT Lạc Thủy số 2",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lac thuy so 2 hoa binh"
	},
	{
		"id": "vn-school-1676",
		"name": "THCS Lạc Thủy",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs lac thuy hoa binh"
	},
	{
		"id": "vn-school-1677",
		"name": "Tiểu học Lạc Thủy 1",
		"province": "Hòa Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc lac thuy 1 hoa binh"
	},
	{
		"id": "vn-school-1678",
		"name": "THPT Lương Sơn số 1",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt luong son so 1 hoa binh"
	},
	{
		"id": "vn-school-1679",
		"name": "THPT Lương Sơn số 2",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt luong son so 2 hoa binh"
	},
	{
		"id": "vn-school-1680",
		"name": "THCS Lương Sơn",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs luong son hoa binh"
	},
	{
		"id": "vn-school-1681",
		"name": "Tiểu học Lương Sơn 1",
		"province": "Hòa Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc luong son 1 hoa binh"
	},
	{
		"id": "vn-school-1682",
		"name": "THPT Mai Châu số 1",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mai chau so 1 hoa binh"
	},
	{
		"id": "vn-school-1683",
		"name": "THPT Mai Châu số 2",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mai chau so 2 hoa binh"
	},
	{
		"id": "vn-school-1684",
		"name": "THCS Mai Châu",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs mai chau hoa binh"
	},
	{
		"id": "vn-school-1685",
		"name": "Tiểu học Mai Châu 1",
		"province": "Hòa Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc mai chau 1 hoa binh"
	},
	{
		"id": "vn-school-1686",
		"name": "THPT Tân Lạc số 1",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan lac so 1 hoa binh"
	},
	{
		"id": "vn-school-1687",
		"name": "THPT Tân Lạc số 2",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan lac so 2 hoa binh"
	},
	{
		"id": "vn-school-1688",
		"name": "THCS Tân Lạc",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan lac hoa binh"
	},
	{
		"id": "vn-school-1689",
		"name": "Tiểu học Tân Lạc 1",
		"province": "Hòa Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan lac 1 hoa binh"
	},
	{
		"id": "vn-school-1690",
		"name": "THPT Yên Thủy số 1",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen thuy so 1 hoa binh"
	},
	{
		"id": "vn-school-1691",
		"name": "THPT Yên Thủy số 2",
		"province": "Hòa Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen thuy so 2 hoa binh"
	},
	{
		"id": "vn-school-1692",
		"name": "THCS Yên Thủy",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs yen thuy hoa binh"
	},
	{
		"id": "vn-school-1693",
		"name": "Tiểu học Yên Thủy 1",
		"province": "Hòa Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc yen thuy 1 hoa binh"
	},
	{
		"id": "vn-school-1694",
		"name": "THCS Trọng điểm TP. Hòa Bình",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp hoa binh hoa binh"
	},
	{
		"id": "vn-school-1695",
		"name": "THCS Lê Quý Đôn - TP. Hòa Bình",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp hoa binh hoa binh"
	},
	{
		"id": "vn-school-1696",
		"name": "THCS Nguyễn Du - TP. Hòa Bình",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp hoa binh hoa binh"
	},
	{
		"id": "vn-school-1697",
		"name": "THCS Trần Phú - TP. Hòa Bình",
		"province": "Hòa Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp hoa binh hoa binh"
	},
	{
		"id": "vn-school-1698",
		"name": "Tiểu học Kim Đồng - TP. Hòa Bình",
		"province": "Hòa Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp hoa binh hoa binh"
	},
	{
		"id": "vn-school-1699",
		"name": "Tiểu học Lê Văn Tám - TP. Hòa Bình",
		"province": "Hòa Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp hoa binh hoa binh"
	},
	{
		"id": "vn-school-1700",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Hòa Bình",
		"province": "Hòa Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp hoa binh hoa binh"
	},
	{
		"id": "vn-school-1701",
		"name": "Tiểu học Trần Quốc Toản - TP. Hòa Bình",
		"province": "Hòa Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp hoa binh hoa binh"
	},
	{
		"id": "vn-school-1702",
		"name": "Phổ thông Liên cấp Greenfield Ecopark",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap greenfield ecopark hung yen lien cap k12"
	},
	{
		"id": "vn-school-1703",
		"name": "Phổ thông Liên cấp Edison Ecopark",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap edison ecopark hung yen lien cap k12"
	},
	{
		"id": "vn-school-1704",
		"name": "Phổ thông Liên cấp Đoàn Thị Điểm Ecopark",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap doan thi diem ecopark hung yen lien cap k12"
	},
	{
		"id": "vn-school-1705",
		"name": "THCS & THPT Chu Văn An - TP. Hưng Yên",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp hung yen hung yen lien cap k12"
	},
	{
		"id": "vn-school-1706",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Hưng Yên",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp hung yen hung yen lien cap k12"
	},
	{
		"id": "vn-school-1707",
		"name": "THPT Chuyên Hưng Yên",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen hung yen hung yen"
	},
	{
		"id": "vn-school-1708",
		"name": "THPT TP. Hưng Yên",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp hung yen hung yen"
	},
	{
		"id": "vn-school-1709",
		"name": "THPT Dân tộc Nội trú Hưng Yên",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru hung yen hung yen"
	},
	{
		"id": "vn-school-1710",
		"name": "THPT Nguyễn Trãi - TP. Hưng Yên",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp hung yen hung yen"
	},
	{
		"id": "vn-school-1711",
		"name": "THPT Trần Hưng Đạo - TP. Hưng Yên",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp hung yen hung yen"
	},
	{
		"id": "vn-school-1712",
		"name": "THPT Mỹ Hào số 1",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt my hao so 1 hung yen"
	},
	{
		"id": "vn-school-1713",
		"name": "THPT Mỹ Hào số 2",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt my hao so 2 hung yen"
	},
	{
		"id": "vn-school-1714",
		"name": "THCS Mỹ Hào",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs my hao hung yen"
	},
	{
		"id": "vn-school-1715",
		"name": "Tiểu học Mỹ Hào 1",
		"province": "Hưng Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc my hao 1 hung yen"
	},
	{
		"id": "vn-school-1716",
		"name": "THPT Văn Giang số 1",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van giang so 1 hung yen"
	},
	{
		"id": "vn-school-1717",
		"name": "THPT Văn Giang số 2",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van giang so 2 hung yen"
	},
	{
		"id": "vn-school-1718",
		"name": "THCS Văn Giang",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs van giang hung yen"
	},
	{
		"id": "vn-school-1719",
		"name": "Tiểu học Văn Giang 1",
		"province": "Hưng Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc van giang 1 hung yen"
	},
	{
		"id": "vn-school-1720",
		"name": "THPT Văn Lâm số 1",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van lam so 1 hung yen"
	},
	{
		"id": "vn-school-1721",
		"name": "THPT Văn Lâm số 2",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van lam so 2 hung yen"
	},
	{
		"id": "vn-school-1722",
		"name": "THCS Văn Lâm",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs van lam hung yen"
	},
	{
		"id": "vn-school-1723",
		"name": "Tiểu học Văn Lâm 1",
		"province": "Hưng Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc van lam 1 hung yen"
	},
	{
		"id": "vn-school-1724",
		"name": "THPT Yên Mỹ số 1",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen my so 1 hung yen"
	},
	{
		"id": "vn-school-1725",
		"name": "THPT Yên Mỹ số 2",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen my so 2 hung yen"
	},
	{
		"id": "vn-school-1726",
		"name": "THCS Yên Mỹ",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs yen my hung yen"
	},
	{
		"id": "vn-school-1727",
		"name": "Tiểu học Yên Mỹ 1",
		"province": "Hưng Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc yen my 1 hung yen"
	},
	{
		"id": "vn-school-1728",
		"name": "THPT Khoái Châu số 1",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt khoai chau so 1 hung yen"
	},
	{
		"id": "vn-school-1729",
		"name": "THPT Khoái Châu số 2",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt khoai chau so 2 hung yen"
	},
	{
		"id": "vn-school-1730",
		"name": "THCS Khoái Châu",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs khoai chau hung yen"
	},
	{
		"id": "vn-school-1731",
		"name": "Tiểu học Khoái Châu 1",
		"province": "Hưng Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc khoai chau 1 hung yen"
	},
	{
		"id": "vn-school-1732",
		"name": "THPT Kim Động số 1",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kim dong so 1 hung yen"
	},
	{
		"id": "vn-school-1733",
		"name": "THPT Kim Động số 2",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kim dong so 2 hung yen"
	},
	{
		"id": "vn-school-1734",
		"name": "THCS Kim Động",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kim dong hung yen"
	},
	{
		"id": "vn-school-1735",
		"name": "Tiểu học Kim Động 1",
		"province": "Hưng Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong 1 hung yen"
	},
	{
		"id": "vn-school-1736",
		"name": "THPT Ân Thi số 1",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt an thi so 1 hung yen"
	},
	{
		"id": "vn-school-1737",
		"name": "THPT Ân Thi số 2",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt an thi so 2 hung yen"
	},
	{
		"id": "vn-school-1738",
		"name": "THCS Ân Thi",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs an thi hung yen"
	},
	{
		"id": "vn-school-1739",
		"name": "Tiểu học Ân Thi 1",
		"province": "Hưng Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc an thi 1 hung yen"
	},
	{
		"id": "vn-school-1740",
		"name": "THPT Phù Cừ số 1",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu cu so 1 hung yen"
	},
	{
		"id": "vn-school-1741",
		"name": "THPT Phù Cừ số 2",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu cu so 2 hung yen"
	},
	{
		"id": "vn-school-1742",
		"name": "THCS Phù Cừ",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu cu hung yen"
	},
	{
		"id": "vn-school-1743",
		"name": "Tiểu học Phù Cừ 1",
		"province": "Hưng Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu cu 1 hung yen"
	},
	{
		"id": "vn-school-1744",
		"name": "THPT Tiên Lữ số 1",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tien lu so 1 hung yen"
	},
	{
		"id": "vn-school-1745",
		"name": "THPT Tiên Lữ số 2",
		"province": "Hưng Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tien lu so 2 hung yen"
	},
	{
		"id": "vn-school-1746",
		"name": "THCS Tiên Lữ",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tien lu hung yen"
	},
	{
		"id": "vn-school-1747",
		"name": "Tiểu học Tiên Lữ 1",
		"province": "Hưng Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tien lu 1 hung yen"
	},
	{
		"id": "vn-school-1748",
		"name": "THCS Trọng điểm TP. Hưng Yên",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp hung yen hung yen"
	},
	{
		"id": "vn-school-1749",
		"name": "THCS Lê Quý Đôn - TP. Hưng Yên",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp hung yen hung yen"
	},
	{
		"id": "vn-school-1750",
		"name": "THCS Nguyễn Du - TP. Hưng Yên",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp hung yen hung yen"
	},
	{
		"id": "vn-school-1751",
		"name": "THCS Trần Phú - TP. Hưng Yên",
		"province": "Hưng Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp hung yen hung yen"
	},
	{
		"id": "vn-school-1752",
		"name": "Tiểu học Kim Đồng - TP. Hưng Yên",
		"province": "Hưng Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp hung yen hung yen"
	},
	{
		"id": "vn-school-1753",
		"name": "Tiểu học Lê Văn Tám - TP. Hưng Yên",
		"province": "Hưng Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp hung yen hung yen"
	},
	{
		"id": "vn-school-1754",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Hưng Yên",
		"province": "Hưng Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp hung yen hung yen"
	},
	{
		"id": "vn-school-1755",
		"name": "Tiểu học Trần Quốc Toản - TP. Hưng Yên",
		"province": "Hưng Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp hung yen hung yen"
	},
	{
		"id": "vn-school-1756",
		"name": "Phổ thông Liên cấp iSchool Nha Trang",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap ischool nha trang khanh hoa lien cap k12"
	},
	{
		"id": "vn-school-1757",
		"name": "Phổ thông Liên cấp Quốc tế Việt Mỹ Nha Trang",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te viet my nha trang khanh hoa lien cap k12"
	},
	{
		"id": "vn-school-1758",
		"name": "THCS & THPT Chu Văn An - Nha Trang",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - nha trang khanh hoa lien cap k12"
	},
	{
		"id": "vn-school-1759",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Nha Trang",
		"province": "Khánh Hòa",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - nha trang khanh hoa lien cap k12"
	},
	{
		"id": "vn-school-1760",
		"name": "THPT Chuyên Lê Quý Đôn - Khánh Hòa",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen le quy don - khanh hoa khanh hoa"
	},
	{
		"id": "vn-school-1761",
		"name": "THPT Nha Trang",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nha trang khanh hoa"
	},
	{
		"id": "vn-school-1762",
		"name": "THPT Dân tộc Nội trú Khánh Hòa",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru khanh hoa khanh hoa"
	},
	{
		"id": "vn-school-1763",
		"name": "THPT Nguyễn Trãi - Nha Trang",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - nha trang khanh hoa"
	},
	{
		"id": "vn-school-1764",
		"name": "THPT Trần Hưng Đạo - Nha Trang",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - nha trang khanh hoa"
	},
	{
		"id": "vn-school-1765",
		"name": "THPT Cam Ranh số 1",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam ranh so 1 khanh hoa"
	},
	{
		"id": "vn-school-1766",
		"name": "THPT Cam Ranh số 2",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam ranh so 2 khanh hoa"
	},
	{
		"id": "vn-school-1767",
		"name": "THCS Cam Ranh",
		"province": "Khánh Hòa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cam ranh khanh hoa"
	},
	{
		"id": "vn-school-1768",
		"name": "Tiểu học Cam Ranh 1",
		"province": "Khánh Hòa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cam ranh 1 khanh hoa"
	},
	{
		"id": "vn-school-1769",
		"name": "THPT Ninh Hòa số 1",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ninh hoa so 1 khanh hoa"
	},
	{
		"id": "vn-school-1770",
		"name": "THPT Ninh Hòa số 2",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ninh hoa so 2 khanh hoa"
	},
	{
		"id": "vn-school-1771",
		"name": "THCS Ninh Hòa",
		"province": "Khánh Hòa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ninh hoa khanh hoa"
	},
	{
		"id": "vn-school-1772",
		"name": "Tiểu học Ninh Hòa 1",
		"province": "Khánh Hòa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ninh hoa 1 khanh hoa"
	},
	{
		"id": "vn-school-1773",
		"name": "THPT Vạn Ninh số 1",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van ninh so 1 khanh hoa"
	},
	{
		"id": "vn-school-1774",
		"name": "THPT Vạn Ninh số 2",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van ninh so 2 khanh hoa"
	},
	{
		"id": "vn-school-1775",
		"name": "THCS Vạn Ninh",
		"province": "Khánh Hòa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs van ninh khanh hoa"
	},
	{
		"id": "vn-school-1776",
		"name": "Tiểu học Vạn Ninh 1",
		"province": "Khánh Hòa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc van ninh 1 khanh hoa"
	},
	{
		"id": "vn-school-1777",
		"name": "THPT Diên Khánh số 1",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dien khanh so 1 khanh hoa"
	},
	{
		"id": "vn-school-1778",
		"name": "THPT Diên Khánh số 2",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dien khanh so 2 khanh hoa"
	},
	{
		"id": "vn-school-1779",
		"name": "THCS Diên Khánh",
		"province": "Khánh Hòa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dien khanh khanh hoa"
	},
	{
		"id": "vn-school-1780",
		"name": "Tiểu học Diên Khánh 1",
		"province": "Khánh Hòa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dien khanh 1 khanh hoa"
	},
	{
		"id": "vn-school-1781",
		"name": "THPT Cam Lâm số 1",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam lam so 1 khanh hoa"
	},
	{
		"id": "vn-school-1782",
		"name": "THPT Cam Lâm số 2",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam lam so 2 khanh hoa"
	},
	{
		"id": "vn-school-1783",
		"name": "THCS Cam Lâm",
		"province": "Khánh Hòa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cam lam khanh hoa"
	},
	{
		"id": "vn-school-1784",
		"name": "Tiểu học Cam Lâm 1",
		"province": "Khánh Hòa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cam lam 1 khanh hoa"
	},
	{
		"id": "vn-school-1785",
		"name": "THPT Khánh Sơn số 1",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt khanh son so 1 khanh hoa"
	},
	{
		"id": "vn-school-1786",
		"name": "THPT Khánh Sơn số 2",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt khanh son so 2 khanh hoa"
	},
	{
		"id": "vn-school-1787",
		"name": "THCS Khánh Sơn",
		"province": "Khánh Hòa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs khanh son khanh hoa"
	},
	{
		"id": "vn-school-1788",
		"name": "Tiểu học Khánh Sơn 1",
		"province": "Khánh Hòa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc khanh son 1 khanh hoa"
	},
	{
		"id": "vn-school-1789",
		"name": "THPT Khánh Vĩnh số 1",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt khanh vinh so 1 khanh hoa"
	},
	{
		"id": "vn-school-1790",
		"name": "THPT Khánh Vĩnh số 2",
		"province": "Khánh Hòa",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt khanh vinh so 2 khanh hoa"
	},
	{
		"id": "vn-school-1791",
		"name": "THCS Khánh Vĩnh",
		"province": "Khánh Hòa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs khanh vinh khanh hoa"
	},
	{
		"id": "vn-school-1792",
		"name": "Tiểu học Khánh Vĩnh 1",
		"province": "Khánh Hòa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc khanh vinh 1 khanh hoa"
	},
	{
		"id": "vn-school-1793",
		"name": "THCS Trọng điểm Nha Trang",
		"province": "Khánh Hòa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem nha trang khanh hoa"
	},
	{
		"id": "vn-school-1794",
		"name": "THCS Lê Quý Đôn - Nha Trang",
		"province": "Khánh Hòa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - nha trang khanh hoa"
	},
	{
		"id": "vn-school-1795",
		"name": "THCS Nguyễn Du - Nha Trang",
		"province": "Khánh Hòa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - nha trang khanh hoa"
	},
	{
		"id": "vn-school-1796",
		"name": "THCS Trần Phú - Nha Trang",
		"province": "Khánh Hòa",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - nha trang khanh hoa"
	},
	{
		"id": "vn-school-1797",
		"name": "Tiểu học Kim Đồng - Nha Trang",
		"province": "Khánh Hòa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - nha trang khanh hoa"
	},
	{
		"id": "vn-school-1798",
		"name": "Tiểu học Lê Văn Tám - Nha Trang",
		"province": "Khánh Hòa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - nha trang khanh hoa"
	},
	{
		"id": "vn-school-1799",
		"name": "Tiểu học Nguyễn Văn Trỗi - Nha Trang",
		"province": "Khánh Hòa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - nha trang khanh hoa"
	},
	{
		"id": "vn-school-1800",
		"name": "Tiểu học Trần Quốc Toản - Nha Trang",
		"province": "Khánh Hòa",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - nha trang khanh hoa"
	},
	{
		"id": "vn-school-1801",
		"name": "Phổ thông Liên cấp Vinschool Phú Quốc",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vinschool phu quoc kien giang lien cap k12"
	},
	{
		"id": "vn-school-1802",
		"name": "Phổ thông Liên cấp Võ Văn Kiệt - Rạch Giá",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vo van kiet - rach gia kien giang lien cap k12"
	},
	{
		"id": "vn-school-1803",
		"name": "THCS & THPT Chu Văn An - Rạch Giá",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - rach gia kien giang lien cap k12"
	},
	{
		"id": "vn-school-1804",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Rạch Giá",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - rach gia kien giang lien cap k12"
	},
	{
		"id": "vn-school-1805",
		"name": "THPT Chuyên Huỳnh Mẫn Đạt",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen huynh man dat kien giang"
	},
	{
		"id": "vn-school-1806",
		"name": "THPT Rạch Giá",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt rach gia kien giang"
	},
	{
		"id": "vn-school-1807",
		"name": "THPT Dân tộc Nội trú Kiên Giang",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru kien giang kien giang"
	},
	{
		"id": "vn-school-1808",
		"name": "THPT Nguyễn Trãi - Rạch Giá",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - rach gia kien giang"
	},
	{
		"id": "vn-school-1809",
		"name": "THPT Trần Hưng Đạo - Rạch Giá",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - rach gia kien giang"
	},
	{
		"id": "vn-school-1810",
		"name": "THPT Phú Quốc số 1",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu quoc so 1 kien giang"
	},
	{
		"id": "vn-school-1811",
		"name": "THPT Phú Quốc số 2",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu quoc so 2 kien giang"
	},
	{
		"id": "vn-school-1812",
		"name": "THCS Phú Quốc",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu quoc kien giang"
	},
	{
		"id": "vn-school-1813",
		"name": "Tiểu học Phú Quốc 1",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu quoc 1 kien giang"
	},
	{
		"id": "vn-school-1814",
		"name": "THPT Hà Tiên số 1",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ha tien so 1 kien giang"
	},
	{
		"id": "vn-school-1815",
		"name": "THPT Hà Tiên số 2",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ha tien so 2 kien giang"
	},
	{
		"id": "vn-school-1816",
		"name": "THCS Hà Tiên",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ha tien kien giang"
	},
	{
		"id": "vn-school-1817",
		"name": "Tiểu học Hà Tiên 1",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ha tien 1 kien giang"
	},
	{
		"id": "vn-school-1818",
		"name": "THPT Châu Thành số 1",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 1 kien giang"
	},
	{
		"id": "vn-school-1819",
		"name": "THPT Châu Thành số 2",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 2 kien giang"
	},
	{
		"id": "vn-school-1820",
		"name": "THCS Châu Thành",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chau thanh kien giang"
	},
	{
		"id": "vn-school-1821",
		"name": "Tiểu học Châu Thành 1",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chau thanh 1 kien giang"
	},
	{
		"id": "vn-school-1822",
		"name": "THPT Giồng Riềng số 1",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt giong rieng so 1 kien giang"
	},
	{
		"id": "vn-school-1823",
		"name": "THPT Giồng Riềng số 2",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt giong rieng so 2 kien giang"
	},
	{
		"id": "vn-school-1824",
		"name": "THCS Giồng Riềng",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs giong rieng kien giang"
	},
	{
		"id": "vn-school-1825",
		"name": "Tiểu học Giồng Riềng 1",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc giong rieng 1 kien giang"
	},
	{
		"id": "vn-school-1826",
		"name": "THPT Gò Quao số 1",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt go quao so 1 kien giang"
	},
	{
		"id": "vn-school-1827",
		"name": "THPT Gò Quao số 2",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt go quao so 2 kien giang"
	},
	{
		"id": "vn-school-1828",
		"name": "THCS Gò Quao",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs go quao kien giang"
	},
	{
		"id": "vn-school-1829",
		"name": "Tiểu học Gò Quao 1",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc go quao 1 kien giang"
	},
	{
		"id": "vn-school-1830",
		"name": "THPT Hòn Đất số 1",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hon dat so 1 kien giang"
	},
	{
		"id": "vn-school-1831",
		"name": "THPT Hòn Đất số 2",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hon dat so 2 kien giang"
	},
	{
		"id": "vn-school-1832",
		"name": "THCS Hòn Đất",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hon dat kien giang"
	},
	{
		"id": "vn-school-1833",
		"name": "Tiểu học Hòn Đất 1",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hon dat 1 kien giang"
	},
	{
		"id": "vn-school-1834",
		"name": "THPT Kiên Lương số 1",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kien luong so 1 kien giang"
	},
	{
		"id": "vn-school-1835",
		"name": "THPT Kiên Lương số 2",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kien luong so 2 kien giang"
	},
	{
		"id": "vn-school-1836",
		"name": "THCS Kiên Lương",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kien luong kien giang"
	},
	{
		"id": "vn-school-1837",
		"name": "Tiểu học Kiên Lương 1",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kien luong 1 kien giang"
	},
	{
		"id": "vn-school-1838",
		"name": "THPT Tân Hiệp số 1",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan hiep so 1 kien giang"
	},
	{
		"id": "vn-school-1839",
		"name": "THPT Tân Hiệp số 2",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan hiep so 2 kien giang"
	},
	{
		"id": "vn-school-1840",
		"name": "THCS Tân Hiệp",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan hiep kien giang"
	},
	{
		"id": "vn-school-1841",
		"name": "Tiểu học Tân Hiệp 1",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan hiep 1 kien giang"
	},
	{
		"id": "vn-school-1842",
		"name": "THPT An Biên số 1",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt an bien so 1 kien giang"
	},
	{
		"id": "vn-school-1843",
		"name": "THPT An Biên số 2",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt an bien so 2 kien giang"
	},
	{
		"id": "vn-school-1844",
		"name": "THCS An Biên",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs an bien kien giang"
	},
	{
		"id": "vn-school-1845",
		"name": "Tiểu học An Biên 1",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc an bien 1 kien giang"
	},
	{
		"id": "vn-school-1846",
		"name": "THPT An Minh số 1",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt an minh so 1 kien giang"
	},
	{
		"id": "vn-school-1847",
		"name": "THPT An Minh số 2",
		"province": "Kiên Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt an minh so 2 kien giang"
	},
	{
		"id": "vn-school-1848",
		"name": "THCS An Minh",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs an minh kien giang"
	},
	{
		"id": "vn-school-1849",
		"name": "Tiểu học An Minh 1",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc an minh 1 kien giang"
	},
	{
		"id": "vn-school-1850",
		"name": "THCS Trọng điểm Rạch Giá",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem rach gia kien giang"
	},
	{
		"id": "vn-school-1851",
		"name": "THCS Lê Quý Đôn - Rạch Giá",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - rach gia kien giang"
	},
	{
		"id": "vn-school-1852",
		"name": "THCS Nguyễn Du - Rạch Giá",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - rach gia kien giang"
	},
	{
		"id": "vn-school-1853",
		"name": "THCS Trần Phú - Rạch Giá",
		"province": "Kiên Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - rach gia kien giang"
	},
	{
		"id": "vn-school-1854",
		"name": "Tiểu học Kim Đồng - Rạch Giá",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - rach gia kien giang"
	},
	{
		"id": "vn-school-1855",
		"name": "Tiểu học Lê Văn Tám - Rạch Giá",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - rach gia kien giang"
	},
	{
		"id": "vn-school-1856",
		"name": "Tiểu học Nguyễn Văn Trỗi - Rạch Giá",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - rach gia kien giang"
	},
	{
		"id": "vn-school-1857",
		"name": "Tiểu học Trần Quốc Toản - Rạch Giá",
		"province": "Kiên Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - rach gia kien giang"
	},
	{
		"id": "vn-school-1858",
		"name": "Phổ thông Liên cấp Thực hành Sư phạm Kon Tum",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap thuc hanh su pham kon tum kon tum lien cap k12"
	},
	{
		"id": "vn-school-1859",
		"name": "THCS & THPT Chu Văn An - TP. Kon Tum",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp kon tum kon tum lien cap k12"
	},
	{
		"id": "vn-school-1860",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Kon Tum",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp kon tum kon tum lien cap k12"
	},
	{
		"id": "vn-school-1861",
		"name": "THPT Chuyên Nguyễn Tất Thành - Kon Tum",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen nguyen tat thanh - kon tum kon tum"
	},
	{
		"id": "vn-school-1862",
		"name": "THPT TP. Kon Tum",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp kon tum kon tum"
	},
	{
		"id": "vn-school-1863",
		"name": "THPT Dân tộc Nội trú Kon Tum",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru kon tum kon tum"
	},
	{
		"id": "vn-school-1864",
		"name": "THPT Nguyễn Trãi - TP. Kon Tum",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp kon tum kon tum"
	},
	{
		"id": "vn-school-1865",
		"name": "THPT Trần Hưng Đạo - TP. Kon Tum",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp kon tum kon tum"
	},
	{
		"id": "vn-school-1866",
		"name": "THPT Đăk Glei số 1",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak glei so 1 kon tum"
	},
	{
		"id": "vn-school-1867",
		"name": "THPT Đăk Glei số 2",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak glei so 2 kon tum"
	},
	{
		"id": "vn-school-1868",
		"name": "THCS Đăk Glei",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dak glei kon tum"
	},
	{
		"id": "vn-school-1869",
		"name": "Tiểu học Đăk Glei 1",
		"province": "Kon Tum",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dak glei 1 kon tum"
	},
	{
		"id": "vn-school-1870",
		"name": "THPT Đăk Hà số 1",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak ha so 1 kon tum"
	},
	{
		"id": "vn-school-1871",
		"name": "THPT Đăk Hà số 2",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak ha so 2 kon tum"
	},
	{
		"id": "vn-school-1872",
		"name": "THCS Đăk Hà",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dak ha kon tum"
	},
	{
		"id": "vn-school-1873",
		"name": "Tiểu học Đăk Hà 1",
		"province": "Kon Tum",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dak ha 1 kon tum"
	},
	{
		"id": "vn-school-1874",
		"name": "THPT Đăk Tô số 1",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak to so 1 kon tum"
	},
	{
		"id": "vn-school-1875",
		"name": "THPT Đăk Tô số 2",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dak to so 2 kon tum"
	},
	{
		"id": "vn-school-1876",
		"name": "THCS Đăk Tô",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dak to kon tum"
	},
	{
		"id": "vn-school-1877",
		"name": "Tiểu học Đăk Tô 1",
		"province": "Kon Tum",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dak to 1 kon tum"
	},
	{
		"id": "vn-school-1878",
		"name": "THPT Ia H'Drai số 1",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ia h drai so 1 kon tum"
	},
	{
		"id": "vn-school-1879",
		"name": "THPT Ia H'Drai số 2",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ia h drai so 2 kon tum"
	},
	{
		"id": "vn-school-1880",
		"name": "THCS Ia H'Drai",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ia h drai kon tum"
	},
	{
		"id": "vn-school-1881",
		"name": "Tiểu học Ia H'Drai 1",
		"province": "Kon Tum",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ia h drai 1 kon tum"
	},
	{
		"id": "vn-school-1882",
		"name": "THPT Kon Plông số 1",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kon plong so 1 kon tum"
	},
	{
		"id": "vn-school-1883",
		"name": "THPT Kon Plông số 2",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kon plong so 2 kon tum"
	},
	{
		"id": "vn-school-1884",
		"name": "THCS Kon Plông",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kon plong kon tum"
	},
	{
		"id": "vn-school-1885",
		"name": "Tiểu học Kon Plông 1",
		"province": "Kon Tum",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kon plong 1 kon tum"
	},
	{
		"id": "vn-school-1886",
		"name": "THPT Kon Rẫy số 1",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kon ray so 1 kon tum"
	},
	{
		"id": "vn-school-1887",
		"name": "THPT Kon Rẫy số 2",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kon ray so 2 kon tum"
	},
	{
		"id": "vn-school-1888",
		"name": "THCS Kon Rẫy",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kon ray kon tum"
	},
	{
		"id": "vn-school-1889",
		"name": "Tiểu học Kon Rẫy 1",
		"province": "Kon Tum",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kon ray 1 kon tum"
	},
	{
		"id": "vn-school-1890",
		"name": "THPT Ngọc Hồi số 1",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ngoc hoi so 1 kon tum"
	},
	{
		"id": "vn-school-1891",
		"name": "THPT Ngọc Hồi số 2",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ngoc hoi so 2 kon tum"
	},
	{
		"id": "vn-school-1892",
		"name": "THCS Ngọc Hồi",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ngoc hoi kon tum"
	},
	{
		"id": "vn-school-1893",
		"name": "Tiểu học Ngọc Hồi 1",
		"province": "Kon Tum",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ngoc hoi 1 kon tum"
	},
	{
		"id": "vn-school-1894",
		"name": "THPT Sa Thầy số 1",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt sa thay so 1 kon tum"
	},
	{
		"id": "vn-school-1895",
		"name": "THPT Sa Thầy số 2",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt sa thay so 2 kon tum"
	},
	{
		"id": "vn-school-1896",
		"name": "THCS Sa Thầy",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs sa thay kon tum"
	},
	{
		"id": "vn-school-1897",
		"name": "Tiểu học Sa Thầy 1",
		"province": "Kon Tum",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc sa thay 1 kon tum"
	},
	{
		"id": "vn-school-1898",
		"name": "THPT Tu Mơ Rông số 1",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tu mo rong so 1 kon tum"
	},
	{
		"id": "vn-school-1899",
		"name": "THPT Tu Mơ Rông số 2",
		"province": "Kon Tum",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tu mo rong so 2 kon tum"
	},
	{
		"id": "vn-school-1900",
		"name": "THCS Tu Mơ Rông",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tu mo rong kon tum"
	},
	{
		"id": "vn-school-1901",
		"name": "Tiểu học Tu Mơ Rông 1",
		"province": "Kon Tum",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tu mo rong 1 kon tum"
	},
	{
		"id": "vn-school-1902",
		"name": "THCS Trọng điểm TP. Kon Tum",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp kon tum kon tum"
	},
	{
		"id": "vn-school-1903",
		"name": "THCS Lê Quý Đôn - TP. Kon Tum",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp kon tum kon tum"
	},
	{
		"id": "vn-school-1904",
		"name": "THCS Nguyễn Du - TP. Kon Tum",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp kon tum kon tum"
	},
	{
		"id": "vn-school-1905",
		"name": "THCS Trần Phú - TP. Kon Tum",
		"province": "Kon Tum",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp kon tum kon tum"
	},
	{
		"id": "vn-school-1906",
		"name": "Tiểu học Kim Đồng - TP. Kon Tum",
		"province": "Kon Tum",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp kon tum kon tum"
	},
	{
		"id": "vn-school-1907",
		"name": "Tiểu học Lê Văn Tám - TP. Kon Tum",
		"province": "Kon Tum",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp kon tum kon tum"
	},
	{
		"id": "vn-school-1908",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Kon Tum",
		"province": "Kon Tum",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp kon tum kon tum"
	},
	{
		"id": "vn-school-1909",
		"name": "Tiểu học Trần Quốc Toản - TP. Kon Tum",
		"province": "Kon Tum",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp kon tum kon tum"
	},
	{
		"id": "vn-school-1910",
		"name": "Phổ thông Liên cấp Dân tộc Nội trú Lai Châu",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap dan toc noi tru lai chau lai chau lien cap k12"
	},
	{
		"id": "vn-school-1911",
		"name": "THCS & THPT Chu Văn An - TP. Lai Châu",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp lai chau lai chau lien cap k12"
	},
	{
		"id": "vn-school-1912",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Lai Châu",
		"province": "Lai Châu",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp lai chau lai chau lien cap k12"
	},
	{
		"id": "vn-school-1913",
		"name": "THPT Chuyên Lê Quý Đôn - Lai Châu",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen le quy don - lai chau lai chau"
	},
	{
		"id": "vn-school-1914",
		"name": "THPT TP. Lai Châu",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp lai chau lai chau"
	},
	{
		"id": "vn-school-1915",
		"name": "THPT Dân tộc Nội trú Lai Châu",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru lai chau lai chau"
	},
	{
		"id": "vn-school-1916",
		"name": "THPT Nguyễn Trãi - TP. Lai Châu",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp lai chau lai chau"
	},
	{
		"id": "vn-school-1917",
		"name": "THPT Trần Hưng Đạo - TP. Lai Châu",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp lai chau lai chau"
	},
	{
		"id": "vn-school-1918",
		"name": "THPT Mường Tè số 1",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong te so 1 lai chau"
	},
	{
		"id": "vn-school-1919",
		"name": "THPT Mường Tè số 2",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong te so 2 lai chau"
	},
	{
		"id": "vn-school-1920",
		"name": "THCS Mường Tè",
		"province": "Lai Châu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs muong te lai chau"
	},
	{
		"id": "vn-school-1921",
		"name": "Tiểu học Mường Tè 1",
		"province": "Lai Châu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc muong te 1 lai chau"
	},
	{
		"id": "vn-school-1922",
		"name": "THPT Nậm Nhùn số 1",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nam nhun so 1 lai chau"
	},
	{
		"id": "vn-school-1923",
		"name": "THPT Nậm Nhùn số 2",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nam nhun so 2 lai chau"
	},
	{
		"id": "vn-school-1924",
		"name": "THCS Nậm Nhùn",
		"province": "Lai Châu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nam nhun lai chau"
	},
	{
		"id": "vn-school-1925",
		"name": "Tiểu học Nậm Nhùn 1",
		"province": "Lai Châu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nam nhun 1 lai chau"
	},
	{
		"id": "vn-school-1926",
		"name": "THPT Phong Thổ số 1",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phong tho so 1 lai chau"
	},
	{
		"id": "vn-school-1927",
		"name": "THPT Phong Thổ số 2",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phong tho so 2 lai chau"
	},
	{
		"id": "vn-school-1928",
		"name": "THCS Phong Thổ",
		"province": "Lai Châu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phong tho lai chau"
	},
	{
		"id": "vn-school-1929",
		"name": "Tiểu học Phong Thổ 1",
		"province": "Lai Châu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phong tho 1 lai chau"
	},
	{
		"id": "vn-school-1930",
		"name": "THPT Sìn Hồ số 1",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt sin ho so 1 lai chau"
	},
	{
		"id": "vn-school-1931",
		"name": "THPT Sìn Hồ số 2",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt sin ho so 2 lai chau"
	},
	{
		"id": "vn-school-1932",
		"name": "THCS Sìn Hồ",
		"province": "Lai Châu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs sin ho lai chau"
	},
	{
		"id": "vn-school-1933",
		"name": "Tiểu học Sìn Hồ 1",
		"province": "Lai Châu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc sin ho 1 lai chau"
	},
	{
		"id": "vn-school-1934",
		"name": "THPT Tam Đường số 1",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam duong so 1 lai chau"
	},
	{
		"id": "vn-school-1935",
		"name": "THPT Tam Đường số 2",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam duong so 2 lai chau"
	},
	{
		"id": "vn-school-1936",
		"name": "THCS Tam Đường",
		"province": "Lai Châu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tam duong lai chau"
	},
	{
		"id": "vn-school-1937",
		"name": "Tiểu học Tam Đường 1",
		"province": "Lai Châu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tam duong 1 lai chau"
	},
	{
		"id": "vn-school-1938",
		"name": "THPT Tân Uyên số 1",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan uyen so 1 lai chau"
	},
	{
		"id": "vn-school-1939",
		"name": "THPT Tân Uyên số 2",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan uyen so 2 lai chau"
	},
	{
		"id": "vn-school-1940",
		"name": "THCS Tân Uyên",
		"province": "Lai Châu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan uyen lai chau"
	},
	{
		"id": "vn-school-1941",
		"name": "Tiểu học Tân Uyên 1",
		"province": "Lai Châu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan uyen 1 lai chau"
	},
	{
		"id": "vn-school-1942",
		"name": "THPT Than Uyên số 1",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt than uyen so 1 lai chau"
	},
	{
		"id": "vn-school-1943",
		"name": "THPT Than Uyên số 2",
		"province": "Lai Châu",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt than uyen so 2 lai chau"
	},
	{
		"id": "vn-school-1944",
		"name": "THCS Than Uyên",
		"province": "Lai Châu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs than uyen lai chau"
	},
	{
		"id": "vn-school-1945",
		"name": "Tiểu học Than Uyên 1",
		"province": "Lai Châu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc than uyen 1 lai chau"
	},
	{
		"id": "vn-school-1946",
		"name": "THCS Trọng điểm TP. Lai Châu",
		"province": "Lai Châu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp lai chau lai chau"
	},
	{
		"id": "vn-school-1947",
		"name": "THCS Lê Quý Đôn - TP. Lai Châu",
		"province": "Lai Châu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp lai chau lai chau"
	},
	{
		"id": "vn-school-1948",
		"name": "THCS Nguyễn Du - TP. Lai Châu",
		"province": "Lai Châu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp lai chau lai chau"
	},
	{
		"id": "vn-school-1949",
		"name": "THCS Trần Phú - TP. Lai Châu",
		"province": "Lai Châu",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp lai chau lai chau"
	},
	{
		"id": "vn-school-1950",
		"name": "Tiểu học Kim Đồng - TP. Lai Châu",
		"province": "Lai Châu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp lai chau lai chau"
	},
	{
		"id": "vn-school-1951",
		"name": "Tiểu học Lê Văn Tám - TP. Lai Châu",
		"province": "Lai Châu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp lai chau lai chau"
	},
	{
		"id": "vn-school-1952",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Lai Châu",
		"province": "Lai Châu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp lai chau lai chau"
	},
	{
		"id": "vn-school-1953",
		"name": "Tiểu học Trần Quốc Toản - TP. Lai Châu",
		"province": "Lai Châu",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp lai chau lai chau"
	},
	{
		"id": "vn-school-1954",
		"name": "Phổ thông Liên cấp Tây Sơn - Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap tay son - da lat lam dong lien cap k12"
	},
	{
		"id": "vn-school-1955",
		"name": "Phổ thông Liên cấp Hermann Gmeiner Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap hermann gmeiner da lat lam dong lien cap k12"
	},
	{
		"id": "vn-school-1956",
		"name": "THCS & THPT Chu Văn An - Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - da lat lam dong lien cap k12"
	},
	{
		"id": "vn-school-1957",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - da lat lam dong lien cap k12"
	},
	{
		"id": "vn-school-1958",
		"name": "THPT Chuyên Thăng Long - Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen thang long - da lat lam dong"
	},
	{
		"id": "vn-school-1959",
		"name": "THPT Chuyên Bảo Lộc",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen bao loc lam dong"
	},
	{
		"id": "vn-school-1960",
		"name": "THPT Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt da lat lam dong"
	},
	{
		"id": "vn-school-1961",
		"name": "THPT Dân tộc Nội trú Lâm Đồng",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru lam dong lam dong"
	},
	{
		"id": "vn-school-1962",
		"name": "THPT Nguyễn Trãi - Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - da lat lam dong"
	},
	{
		"id": "vn-school-1963",
		"name": "THPT Trần Hưng Đạo - Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - da lat lam dong"
	},
	{
		"id": "vn-school-1964",
		"name": "THPT Bảo Lộc số 1",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bao loc so 1 lam dong"
	},
	{
		"id": "vn-school-1965",
		"name": "THPT Bảo Lộc số 2",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bao loc so 2 lam dong"
	},
	{
		"id": "vn-school-1966",
		"name": "THCS Bảo Lộc",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bao loc lam dong"
	},
	{
		"id": "vn-school-1967",
		"name": "Tiểu học Bảo Lộc 1",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bao loc 1 lam dong"
	},
	{
		"id": "vn-school-1968",
		"name": "THPT Đức Trọng số 1",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc trong so 1 lam dong"
	},
	{
		"id": "vn-school-1969",
		"name": "THPT Đức Trọng số 2",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc trong so 2 lam dong"
	},
	{
		"id": "vn-school-1970",
		"name": "THCS Đức Trọng",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs duc trong lam dong"
	},
	{
		"id": "vn-school-1971",
		"name": "Tiểu học Đức Trọng 1",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc duc trong 1 lam dong"
	},
	{
		"id": "vn-school-1972",
		"name": "THPT Di Linh số 1",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt di linh so 1 lam dong"
	},
	{
		"id": "vn-school-1973",
		"name": "THPT Di Linh số 2",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt di linh so 2 lam dong"
	},
	{
		"id": "vn-school-1974",
		"name": "THCS Di Linh",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs di linh lam dong"
	},
	{
		"id": "vn-school-1975",
		"name": "Tiểu học Di Linh 1",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc di linh 1 lam dong"
	},
	{
		"id": "vn-school-1976",
		"name": "THPT Đơn Dương số 1",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt don duong so 1 lam dong"
	},
	{
		"id": "vn-school-1977",
		"name": "THPT Đơn Dương số 2",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt don duong so 2 lam dong"
	},
	{
		"id": "vn-school-1978",
		"name": "THCS Đơn Dương",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs don duong lam dong"
	},
	{
		"id": "vn-school-1979",
		"name": "Tiểu học Đơn Dương 1",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc don duong 1 lam dong"
	},
	{
		"id": "vn-school-1980",
		"name": "THPT Lâm Hà số 1",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lam ha so 1 lam dong"
	},
	{
		"id": "vn-school-1981",
		"name": "THPT Lâm Hà số 2",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lam ha so 2 lam dong"
	},
	{
		"id": "vn-school-1982",
		"name": "THCS Lâm Hà",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs lam ha lam dong"
	},
	{
		"id": "vn-school-1983",
		"name": "Tiểu học Lâm Hà 1",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc lam ha 1 lam dong"
	},
	{
		"id": "vn-school-1984",
		"name": "THPT Bảo Lâm số 1",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bao lam so 1 lam dong"
	},
	{
		"id": "vn-school-1985",
		"name": "THPT Bảo Lâm số 2",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bao lam so 2 lam dong"
	},
	{
		"id": "vn-school-1986",
		"name": "THCS Bảo Lâm",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bao lam lam dong"
	},
	{
		"id": "vn-school-1987",
		"name": "Tiểu học Bảo Lâm 1",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bao lam 1 lam dong"
	},
	{
		"id": "vn-school-1988",
		"name": "THPT Đạ Huoai số 1",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt da huoai so 1 lam dong"
	},
	{
		"id": "vn-school-1989",
		"name": "THPT Đạ Huoai số 2",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt da huoai so 2 lam dong"
	},
	{
		"id": "vn-school-1990",
		"name": "THCS Đạ Huoai",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs da huoai lam dong"
	},
	{
		"id": "vn-school-1991",
		"name": "Tiểu học Đạ Huoai 1",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc da huoai 1 lam dong"
	},
	{
		"id": "vn-school-1992",
		"name": "THPT Đạ Tẻh số 1",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt da teh so 1 lam dong"
	},
	{
		"id": "vn-school-1993",
		"name": "THPT Đạ Tẻh số 2",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt da teh so 2 lam dong"
	},
	{
		"id": "vn-school-1994",
		"name": "THCS Đạ Tẻh",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs da teh lam dong"
	},
	{
		"id": "vn-school-1995",
		"name": "Tiểu học Đạ Tẻh 1",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc da teh 1 lam dong"
	},
	{
		"id": "vn-school-1996",
		"name": "THPT Cát Tiên số 1",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cat tien so 1 lam dong"
	},
	{
		"id": "vn-school-1997",
		"name": "THPT Cát Tiên số 2",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cat tien so 2 lam dong"
	},
	{
		"id": "vn-school-1998",
		"name": "THCS Cát Tiên",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cat tien lam dong"
	},
	{
		"id": "vn-school-1999",
		"name": "Tiểu học Cát Tiên 1",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cat tien 1 lam dong"
	},
	{
		"id": "vn-school-2000",
		"name": "THPT Lạc Dương số 1",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lac duong so 1 lam dong"
	},
	{
		"id": "vn-school-2001",
		"name": "THPT Lạc Dương số 2",
		"province": "Lâm Đồng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lac duong so 2 lam dong"
	},
	{
		"id": "vn-school-2002",
		"name": "THCS Lạc Dương",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs lac duong lam dong"
	},
	{
		"id": "vn-school-2003",
		"name": "Tiểu học Lạc Dương 1",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc lac duong 1 lam dong"
	},
	{
		"id": "vn-school-2004",
		"name": "THCS Trọng điểm Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem da lat lam dong"
	},
	{
		"id": "vn-school-2005",
		"name": "THCS Lê Quý Đôn - Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - da lat lam dong"
	},
	{
		"id": "vn-school-2006",
		"name": "THCS Nguyễn Du - Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - da lat lam dong"
	},
	{
		"id": "vn-school-2007",
		"name": "THCS Trần Phú - Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - da lat lam dong"
	},
	{
		"id": "vn-school-2008",
		"name": "Tiểu học Kim Đồng - Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - da lat lam dong"
	},
	{
		"id": "vn-school-2009",
		"name": "Tiểu học Lê Văn Tám - Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - da lat lam dong"
	},
	{
		"id": "vn-school-2010",
		"name": "Tiểu học Nguyễn Văn Trỗi - Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - da lat lam dong"
	},
	{
		"id": "vn-school-2011",
		"name": "Tiểu học Trần Quốc Toản - Đà Lạt",
		"province": "Lâm Đồng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - da lat lam dong"
	},
	{
		"id": "vn-school-2012",
		"name": "Phổ thông Liên cấp Dân tộc Nội trú Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap dan toc noi tru lang son lang son lien cap k12"
	},
	{
		"id": "vn-school-2013",
		"name": "THCS & THPT Chu Văn An - TP. Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp lang son lang son lien cap k12"
	},
	{
		"id": "vn-school-2014",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp lang son lang son lien cap k12"
	},
	{
		"id": "vn-school-2015",
		"name": "THPT Chuyên Chu Văn An - Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen chu van an - lang son lang son"
	},
	{
		"id": "vn-school-2016",
		"name": "THPT TP. Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp lang son lang son"
	},
	{
		"id": "vn-school-2017",
		"name": "THPT Dân tộc Nội trú Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru lang son lang son"
	},
	{
		"id": "vn-school-2018",
		"name": "THPT Nguyễn Trãi - TP. Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp lang son lang son"
	},
	{
		"id": "vn-school-2019",
		"name": "THPT Trần Hưng Đạo - TP. Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp lang son lang son"
	},
	{
		"id": "vn-school-2020",
		"name": "THPT Bắc Sơn số 1",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac son so 1 lang son"
	},
	{
		"id": "vn-school-2021",
		"name": "THPT Bắc Sơn số 2",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac son so 2 lang son"
	},
	{
		"id": "vn-school-2022",
		"name": "THCS Bắc Sơn",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bac son lang son"
	},
	{
		"id": "vn-school-2023",
		"name": "Tiểu học Bắc Sơn 1",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bac son 1 lang son"
	},
	{
		"id": "vn-school-2024",
		"name": "THPT Bình Gia số 1",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh gia so 1 lang son"
	},
	{
		"id": "vn-school-2025",
		"name": "THPT Bình Gia số 2",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh gia so 2 lang son"
	},
	{
		"id": "vn-school-2026",
		"name": "THCS Bình Gia",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs binh gia lang son"
	},
	{
		"id": "vn-school-2027",
		"name": "Tiểu học Bình Gia 1",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc binh gia 1 lang son"
	},
	{
		"id": "vn-school-2028",
		"name": "THPT Cao Lộc số 1",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cao loc so 1 lang son"
	},
	{
		"id": "vn-school-2029",
		"name": "THPT Cao Lộc số 2",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cao loc so 2 lang son"
	},
	{
		"id": "vn-school-2030",
		"name": "THCS Cao Lộc",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cao loc lang son"
	},
	{
		"id": "vn-school-2031",
		"name": "Tiểu học Cao Lộc 1",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cao loc 1 lang son"
	},
	{
		"id": "vn-school-2032",
		"name": "THPT Chi Lăng số 1",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chi lang so 1 lang son"
	},
	{
		"id": "vn-school-2033",
		"name": "THPT Chi Lăng số 2",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chi lang so 2 lang son"
	},
	{
		"id": "vn-school-2034",
		"name": "THCS Chi Lăng",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chi lang lang son"
	},
	{
		"id": "vn-school-2035",
		"name": "Tiểu học Chi Lăng 1",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chi lang 1 lang son"
	},
	{
		"id": "vn-school-2036",
		"name": "THPT Đình Lập số 1",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dinh lap so 1 lang son"
	},
	{
		"id": "vn-school-2037",
		"name": "THPT Đình Lập số 2",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dinh lap so 2 lang son"
	},
	{
		"id": "vn-school-2038",
		"name": "THCS Đình Lập",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dinh lap lang son"
	},
	{
		"id": "vn-school-2039",
		"name": "Tiểu học Đình Lập 1",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dinh lap 1 lang son"
	},
	{
		"id": "vn-school-2040",
		"name": "THPT Hữu Lũng số 1",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt huu lung so 1 lang son"
	},
	{
		"id": "vn-school-2041",
		"name": "THPT Hữu Lũng số 2",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt huu lung so 2 lang son"
	},
	{
		"id": "vn-school-2042",
		"name": "THCS Hữu Lũng",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs huu lung lang son"
	},
	{
		"id": "vn-school-2043",
		"name": "Tiểu học Hữu Lũng 1",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc huu lung 1 lang son"
	},
	{
		"id": "vn-school-2044",
		"name": "THPT Lộc Bình số 1",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt loc binh so 1 lang son"
	},
	{
		"id": "vn-school-2045",
		"name": "THPT Lộc Bình số 2",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt loc binh so 2 lang son"
	},
	{
		"id": "vn-school-2046",
		"name": "THCS Lộc Bình",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs loc binh lang son"
	},
	{
		"id": "vn-school-2047",
		"name": "Tiểu học Lộc Bình 1",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc loc binh 1 lang son"
	},
	{
		"id": "vn-school-2048",
		"name": "THPT Tràng Định số 1",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trang dinh so 1 lang son"
	},
	{
		"id": "vn-school-2049",
		"name": "THPT Tràng Định số 2",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trang dinh so 2 lang son"
	},
	{
		"id": "vn-school-2050",
		"name": "THCS Tràng Định",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trang dinh lang son"
	},
	{
		"id": "vn-school-2051",
		"name": "Tiểu học Tràng Định 1",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc trang dinh 1 lang son"
	},
	{
		"id": "vn-school-2052",
		"name": "THPT Văn Lãng số 1",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van lang so 1 lang son"
	},
	{
		"id": "vn-school-2053",
		"name": "THPT Văn Lãng số 2",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van lang so 2 lang son"
	},
	{
		"id": "vn-school-2054",
		"name": "THCS Văn Lãng",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs van lang lang son"
	},
	{
		"id": "vn-school-2055",
		"name": "Tiểu học Văn Lãng 1",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc van lang 1 lang son"
	},
	{
		"id": "vn-school-2056",
		"name": "THPT Văn Quan số 1",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van quan so 1 lang son"
	},
	{
		"id": "vn-school-2057",
		"name": "THPT Văn Quan số 2",
		"province": "Lạng Sơn",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van quan so 2 lang son"
	},
	{
		"id": "vn-school-2058",
		"name": "THCS Văn Quan",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs van quan lang son"
	},
	{
		"id": "vn-school-2059",
		"name": "Tiểu học Văn Quan 1",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc van quan 1 lang son"
	},
	{
		"id": "vn-school-2060",
		"name": "THCS Trọng điểm TP. Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp lang son lang son"
	},
	{
		"id": "vn-school-2061",
		"name": "THCS Lê Quý Đôn - TP. Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp lang son lang son"
	},
	{
		"id": "vn-school-2062",
		"name": "THCS Nguyễn Du - TP. Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp lang son lang son"
	},
	{
		"id": "vn-school-2063",
		"name": "THCS Trần Phú - TP. Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp lang son lang son"
	},
	{
		"id": "vn-school-2064",
		"name": "Tiểu học Kim Đồng - TP. Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp lang son lang son"
	},
	{
		"id": "vn-school-2065",
		"name": "Tiểu học Lê Văn Tám - TP. Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp lang son lang son"
	},
	{
		"id": "vn-school-2066",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp lang son lang son"
	},
	{
		"id": "vn-school-2067",
		"name": "Tiểu học Trần Quốc Toản - TP. Lạng Sơn",
		"province": "Lạng Sơn",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp lang son lang son"
	},
	{
		"id": "vn-school-2068",
		"name": "Phổ thông Liên cấp Quốc tế Canada Lào Cai",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te canada lao cai lao cai lien cap k12"
	},
	{
		"id": "vn-school-2069",
		"name": "THCS & THPT Chu Văn An - TP. Lào Cai",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp lao cai lao cai lien cap k12"
	},
	{
		"id": "vn-school-2070",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Lào Cai",
		"province": "Lào Cai",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp lao cai lao cai lien cap k12"
	},
	{
		"id": "vn-school-2071",
		"name": "THPT Chuyên Lào Cai",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen lao cai lao cai"
	},
	{
		"id": "vn-school-2072",
		"name": "THPT TP. Lào Cai",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp lao cai lao cai"
	},
	{
		"id": "vn-school-2073",
		"name": "THPT Dân tộc Nội trú Lào Cai",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru lao cai lao cai"
	},
	{
		"id": "vn-school-2074",
		"name": "THPT Nguyễn Trãi - TP. Lào Cai",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp lao cai lao cai"
	},
	{
		"id": "vn-school-2075",
		"name": "THPT Trần Hưng Đạo - TP. Lào Cai",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp lao cai lao cai"
	},
	{
		"id": "vn-school-2076",
		"name": "THPT Sa Pa số 1",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt sa pa so 1 lao cai"
	},
	{
		"id": "vn-school-2077",
		"name": "THPT Sa Pa số 2",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt sa pa so 2 lao cai"
	},
	{
		"id": "vn-school-2078",
		"name": "THCS Sa Pa",
		"province": "Lào Cai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs sa pa lao cai"
	},
	{
		"id": "vn-school-2079",
		"name": "Tiểu học Sa Pa 1",
		"province": "Lào Cai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc sa pa 1 lao cai"
	},
	{
		"id": "vn-school-2080",
		"name": "THPT Bảo Thắng số 1",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bao thang so 1 lao cai"
	},
	{
		"id": "vn-school-2081",
		"name": "THPT Bảo Thắng số 2",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bao thang so 2 lao cai"
	},
	{
		"id": "vn-school-2082",
		"name": "THCS Bảo Thắng",
		"province": "Lào Cai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bao thang lao cai"
	},
	{
		"id": "vn-school-2083",
		"name": "Tiểu học Bảo Thắng 1",
		"province": "Lào Cai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bao thang 1 lao cai"
	},
	{
		"id": "vn-school-2084",
		"name": "THPT Bảo Yên số 1",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bao yen so 1 lao cai"
	},
	{
		"id": "vn-school-2085",
		"name": "THPT Bảo Yên số 2",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bao yen so 2 lao cai"
	},
	{
		"id": "vn-school-2086",
		"name": "THCS Bảo Yên",
		"province": "Lào Cai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bao yen lao cai"
	},
	{
		"id": "vn-school-2087",
		"name": "Tiểu học Bảo Yên 1",
		"province": "Lào Cai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bao yen 1 lao cai"
	},
	{
		"id": "vn-school-2088",
		"name": "THPT Bát Xát số 1",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bat xat so 1 lao cai"
	},
	{
		"id": "vn-school-2089",
		"name": "THPT Bát Xát số 2",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bat xat so 2 lao cai"
	},
	{
		"id": "vn-school-2090",
		"name": "THCS Bát Xát",
		"province": "Lào Cai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bat xat lao cai"
	},
	{
		"id": "vn-school-2091",
		"name": "Tiểu học Bát Xát 1",
		"province": "Lào Cai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bat xat 1 lao cai"
	},
	{
		"id": "vn-school-2092",
		"name": "THPT Bắc Hà số 1",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac ha so 1 lao cai"
	},
	{
		"id": "vn-school-2093",
		"name": "THPT Bắc Hà số 2",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac ha so 2 lao cai"
	},
	{
		"id": "vn-school-2094",
		"name": "THCS Bắc Hà",
		"province": "Lào Cai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bac ha lao cai"
	},
	{
		"id": "vn-school-2095",
		"name": "Tiểu học Bắc Hà 1",
		"province": "Lào Cai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bac ha 1 lao cai"
	},
	{
		"id": "vn-school-2096",
		"name": "THPT Mường Khương số 1",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong khuong so 1 lao cai"
	},
	{
		"id": "vn-school-2097",
		"name": "THPT Mường Khương số 2",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong khuong so 2 lao cai"
	},
	{
		"id": "vn-school-2098",
		"name": "THCS Mường Khương",
		"province": "Lào Cai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs muong khuong lao cai"
	},
	{
		"id": "vn-school-2099",
		"name": "Tiểu học Mường Khương 1",
		"province": "Lào Cai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc muong khuong 1 lao cai"
	},
	{
		"id": "vn-school-2100",
		"name": "THPT Si Ma Cai số 1",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt si ma cai so 1 lao cai"
	},
	{
		"id": "vn-school-2101",
		"name": "THPT Si Ma Cai số 2",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt si ma cai so 2 lao cai"
	},
	{
		"id": "vn-school-2102",
		"name": "THCS Si Ma Cai",
		"province": "Lào Cai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs si ma cai lao cai"
	},
	{
		"id": "vn-school-2103",
		"name": "Tiểu học Si Ma Cai 1",
		"province": "Lào Cai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc si ma cai 1 lao cai"
	},
	{
		"id": "vn-school-2104",
		"name": "THPT Văn Bàn số 1",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van ban so 1 lao cai"
	},
	{
		"id": "vn-school-2105",
		"name": "THPT Văn Bàn số 2",
		"province": "Lào Cai",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van ban so 2 lao cai"
	},
	{
		"id": "vn-school-2106",
		"name": "THCS Văn Bàn",
		"province": "Lào Cai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs van ban lao cai"
	},
	{
		"id": "vn-school-2107",
		"name": "Tiểu học Văn Bàn 1",
		"province": "Lào Cai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc van ban 1 lao cai"
	},
	{
		"id": "vn-school-2108",
		"name": "THCS Trọng điểm TP. Lào Cai",
		"province": "Lào Cai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp lao cai lao cai"
	},
	{
		"id": "vn-school-2109",
		"name": "THCS Lê Quý Đôn - TP. Lào Cai",
		"province": "Lào Cai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp lao cai lao cai"
	},
	{
		"id": "vn-school-2110",
		"name": "THCS Nguyễn Du - TP. Lào Cai",
		"province": "Lào Cai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp lao cai lao cai"
	},
	{
		"id": "vn-school-2111",
		"name": "THCS Trần Phú - TP. Lào Cai",
		"province": "Lào Cai",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp lao cai lao cai"
	},
	{
		"id": "vn-school-2112",
		"name": "Tiểu học Kim Đồng - TP. Lào Cai",
		"province": "Lào Cai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp lao cai lao cai"
	},
	{
		"id": "vn-school-2113",
		"name": "Tiểu học Lê Văn Tám - TP. Lào Cai",
		"province": "Lào Cai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp lao cai lao cai"
	},
	{
		"id": "vn-school-2114",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Lào Cai",
		"province": "Lào Cai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp lao cai lao cai"
	},
	{
		"id": "vn-school-2115",
		"name": "Tiểu học Trần Quốc Toản - TP. Lào Cai",
		"province": "Lào Cai",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp lao cai lao cai"
	},
	{
		"id": "vn-school-2116",
		"name": "Phổ thông Liên cấp Bồ Đề Phương Duy",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap bo de phuong duy long an lien cap k12"
	},
	{
		"id": "vn-school-2117",
		"name": "Phổ thông Liên cấp iSchool Long An",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap ischool long an long an lien cap k12"
	},
	{
		"id": "vn-school-2118",
		"name": "THCS & THPT Chu Văn An - Tân An",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tan an long an lien cap k12"
	},
	{
		"id": "vn-school-2119",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Tân An",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tan an long an lien cap k12"
	},
	{
		"id": "vn-school-2120",
		"name": "THPT Chuyên Long An",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen long an long an"
	},
	{
		"id": "vn-school-2121",
		"name": "THPT Tân An",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan an long an"
	},
	{
		"id": "vn-school-2122",
		"name": "THPT Dân tộc Nội trú Long An",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru long an long an"
	},
	{
		"id": "vn-school-2123",
		"name": "THPT Nguyễn Trãi - Tân An",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tan an long an"
	},
	{
		"id": "vn-school-2124",
		"name": "THPT Trần Hưng Đạo - Tân An",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tan an long an"
	},
	{
		"id": "vn-school-2125",
		"name": "THPT Kiến Tường số 1",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kien tuong so 1 long an"
	},
	{
		"id": "vn-school-2126",
		"name": "THPT Kiến Tường số 2",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kien tuong so 2 long an"
	},
	{
		"id": "vn-school-2127",
		"name": "THCS Kiến Tường",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kien tuong long an"
	},
	{
		"id": "vn-school-2128",
		"name": "Tiểu học Kiến Tường 1",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kien tuong 1 long an"
	},
	{
		"id": "vn-school-2129",
		"name": "THPT Bến Lức số 1",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ben luc so 1 long an"
	},
	{
		"id": "vn-school-2130",
		"name": "THPT Bến Lức số 2",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ben luc so 2 long an"
	},
	{
		"id": "vn-school-2131",
		"name": "THCS Bến Lức",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ben luc long an"
	},
	{
		"id": "vn-school-2132",
		"name": "Tiểu học Bến Lức 1",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ben luc 1 long an"
	},
	{
		"id": "vn-school-2133",
		"name": "THPT Cần Đước số 1",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt can duoc so 1 long an"
	},
	{
		"id": "vn-school-2134",
		"name": "THPT Cần Đước số 2",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt can duoc so 2 long an"
	},
	{
		"id": "vn-school-2135",
		"name": "THCS Cần Đước",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs can duoc long an"
	},
	{
		"id": "vn-school-2136",
		"name": "Tiểu học Cần Đước 1",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc can duoc 1 long an"
	},
	{
		"id": "vn-school-2137",
		"name": "THPT Cần Giuộc số 1",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt can giuoc so 1 long an"
	},
	{
		"id": "vn-school-2138",
		"name": "THPT Cần Giuộc số 2",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt can giuoc so 2 long an"
	},
	{
		"id": "vn-school-2139",
		"name": "THCS Cần Giuộc",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs can giuoc long an"
	},
	{
		"id": "vn-school-2140",
		"name": "Tiểu học Cần Giuộc 1",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc can giuoc 1 long an"
	},
	{
		"id": "vn-school-2141",
		"name": "THPT Châu Thành số 1",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 1 long an"
	},
	{
		"id": "vn-school-2142",
		"name": "THPT Châu Thành số 2",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 2 long an"
	},
	{
		"id": "vn-school-2143",
		"name": "THCS Châu Thành",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chau thanh long an"
	},
	{
		"id": "vn-school-2144",
		"name": "Tiểu học Châu Thành 1",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chau thanh 1 long an"
	},
	{
		"id": "vn-school-2145",
		"name": "THPT Đức Hòa số 1",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc hoa so 1 long an"
	},
	{
		"id": "vn-school-2146",
		"name": "THPT Đức Hòa số 2",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc hoa so 2 long an"
	},
	{
		"id": "vn-school-2147",
		"name": "THCS Đức Hòa",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs duc hoa long an"
	},
	{
		"id": "vn-school-2148",
		"name": "Tiểu học Đức Hòa 1",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc duc hoa 1 long an"
	},
	{
		"id": "vn-school-2149",
		"name": "THPT Đức Huệ số 1",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc hue so 1 long an"
	},
	{
		"id": "vn-school-2150",
		"name": "THPT Đức Huệ số 2",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc hue so 2 long an"
	},
	{
		"id": "vn-school-2151",
		"name": "THCS Đức Huệ",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs duc hue long an"
	},
	{
		"id": "vn-school-2152",
		"name": "Tiểu học Đức Huệ 1",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc duc hue 1 long an"
	},
	{
		"id": "vn-school-2153",
		"name": "THPT Mộc Hóa số 1",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt moc hoa so 1 long an"
	},
	{
		"id": "vn-school-2154",
		"name": "THPT Mộc Hóa số 2",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt moc hoa so 2 long an"
	},
	{
		"id": "vn-school-2155",
		"name": "THCS Mộc Hóa",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs moc hoa long an"
	},
	{
		"id": "vn-school-2156",
		"name": "Tiểu học Mộc Hóa 1",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc moc hoa 1 long an"
	},
	{
		"id": "vn-school-2157",
		"name": "THPT Tân Trụ số 1",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan tru so 1 long an"
	},
	{
		"id": "vn-school-2158",
		"name": "THPT Tân Trụ số 2",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan tru so 2 long an"
	},
	{
		"id": "vn-school-2159",
		"name": "THCS Tân Trụ",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan tru long an"
	},
	{
		"id": "vn-school-2160",
		"name": "Tiểu học Tân Trụ 1",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan tru 1 long an"
	},
	{
		"id": "vn-school-2161",
		"name": "THPT Thủ Thừa số 1",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thu thua so 1 long an"
	},
	{
		"id": "vn-school-2162",
		"name": "THPT Thủ Thừa số 2",
		"province": "Long An",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thu thua so 2 long an"
	},
	{
		"id": "vn-school-2163",
		"name": "THCS Thủ Thừa",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thu thua long an"
	},
	{
		"id": "vn-school-2164",
		"name": "Tiểu học Thủ Thừa 1",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thu thua 1 long an"
	},
	{
		"id": "vn-school-2165",
		"name": "THCS Trọng điểm Tân An",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tan an long an"
	},
	{
		"id": "vn-school-2166",
		"name": "THCS Lê Quý Đôn - Tân An",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tan an long an"
	},
	{
		"id": "vn-school-2167",
		"name": "THCS Nguyễn Du - Tân An",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tan an long an"
	},
	{
		"id": "vn-school-2168",
		"name": "THCS Trần Phú - Tân An",
		"province": "Long An",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tan an long an"
	},
	{
		"id": "vn-school-2169",
		"name": "Tiểu học Kim Đồng - Tân An",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tan an long an"
	},
	{
		"id": "vn-school-2170",
		"name": "Tiểu học Lê Văn Tám - Tân An",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tan an long an"
	},
	{
		"id": "vn-school-2171",
		"name": "Tiểu học Nguyễn Văn Trỗi - Tân An",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tan an long an"
	},
	{
		"id": "vn-school-2172",
		"name": "Tiểu học Trần Quốc Toản - Tân An",
		"province": "Long An",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tan an long an"
	},
	{
		"id": "vn-school-2173",
		"name": "Phổ thông Liên cấp Thực nghiệm Ninh Bình",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap thuc nghiem ninh binh ninh binh lien cap k12"
	},
	{
		"id": "vn-school-2174",
		"name": "THCS & THPT Chu Văn An - TP. Ninh Bình",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp ninh binh ninh binh lien cap k12"
	},
	{
		"id": "vn-school-2175",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Ninh Bình",
		"province": "Ninh Bình",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp ninh binh ninh binh lien cap k12"
	},
	{
		"id": "vn-school-2176",
		"name": "THPT Chuyên Lương Văn Tụy",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen luong van tuy ninh binh"
	},
	{
		"id": "vn-school-2177",
		"name": "THPT TP. Ninh Bình",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp ninh binh ninh binh"
	},
	{
		"id": "vn-school-2178",
		"name": "THPT Dân tộc Nội trú Ninh Bình",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru ninh binh ninh binh"
	},
	{
		"id": "vn-school-2179",
		"name": "THPT Nguyễn Trãi - TP. Ninh Bình",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp ninh binh ninh binh"
	},
	{
		"id": "vn-school-2180",
		"name": "THPT Trần Hưng Đạo - TP. Ninh Bình",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp ninh binh ninh binh"
	},
	{
		"id": "vn-school-2181",
		"name": "THPT Tam Điệp số 1",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam diep so 1 ninh binh"
	},
	{
		"id": "vn-school-2182",
		"name": "THPT Tam Điệp số 2",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam diep so 2 ninh binh"
	},
	{
		"id": "vn-school-2183",
		"name": "THCS Tam Điệp",
		"province": "Ninh Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tam diep ninh binh"
	},
	{
		"id": "vn-school-2184",
		"name": "Tiểu học Tam Điệp 1",
		"province": "Ninh Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tam diep 1 ninh binh"
	},
	{
		"id": "vn-school-2185",
		"name": "THPT Gia Viễn số 1",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt gia vien so 1 ninh binh"
	},
	{
		"id": "vn-school-2186",
		"name": "THPT Gia Viễn số 2",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt gia vien so 2 ninh binh"
	},
	{
		"id": "vn-school-2187",
		"name": "THCS Gia Viễn",
		"province": "Ninh Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs gia vien ninh binh"
	},
	{
		"id": "vn-school-2188",
		"name": "Tiểu học Gia Viễn 1",
		"province": "Ninh Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc gia vien 1 ninh binh"
	},
	{
		"id": "vn-school-2189",
		"name": "THPT Hoa Lư số 1",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoa lu so 1 ninh binh"
	},
	{
		"id": "vn-school-2190",
		"name": "THPT Hoa Lư số 2",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoa lu so 2 ninh binh"
	},
	{
		"id": "vn-school-2191",
		"name": "THCS Hoa Lư",
		"province": "Ninh Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hoa lu ninh binh"
	},
	{
		"id": "vn-school-2192",
		"name": "Tiểu học Hoa Lư 1",
		"province": "Ninh Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hoa lu 1 ninh binh"
	},
	{
		"id": "vn-school-2193",
		"name": "THPT Kim Sơn số 1",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kim son so 1 ninh binh"
	},
	{
		"id": "vn-school-2194",
		"name": "THPT Kim Sơn số 2",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kim son so 2 ninh binh"
	},
	{
		"id": "vn-school-2195",
		"name": "THCS Kim Sơn",
		"province": "Ninh Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kim son ninh binh"
	},
	{
		"id": "vn-school-2196",
		"name": "Tiểu học Kim Sơn 1",
		"province": "Ninh Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim son 1 ninh binh"
	},
	{
		"id": "vn-school-2197",
		"name": "THPT Nho Quan số 1",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nho quan so 1 ninh binh"
	},
	{
		"id": "vn-school-2198",
		"name": "THPT Nho Quan số 2",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nho quan so 2 ninh binh"
	},
	{
		"id": "vn-school-2199",
		"name": "THCS Nho Quan",
		"province": "Ninh Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nho quan ninh binh"
	},
	{
		"id": "vn-school-2200",
		"name": "Tiểu học Nho Quan 1",
		"province": "Ninh Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nho quan 1 ninh binh"
	},
	{
		"id": "vn-school-2201",
		"name": "THPT Yên Khánh số 1",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen khanh so 1 ninh binh"
	},
	{
		"id": "vn-school-2202",
		"name": "THPT Yên Khánh số 2",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen khanh so 2 ninh binh"
	},
	{
		"id": "vn-school-2203",
		"name": "THCS Yên Khánh",
		"province": "Ninh Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs yen khanh ninh binh"
	},
	{
		"id": "vn-school-2204",
		"name": "Tiểu học Yên Khánh 1",
		"province": "Ninh Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc yen khanh 1 ninh binh"
	},
	{
		"id": "vn-school-2205",
		"name": "THPT Yên Mô số 1",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen mo so 1 ninh binh"
	},
	{
		"id": "vn-school-2206",
		"name": "THPT Yên Mô số 2",
		"province": "Ninh Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen mo so 2 ninh binh"
	},
	{
		"id": "vn-school-2207",
		"name": "THCS Yên Mô",
		"province": "Ninh Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs yen mo ninh binh"
	},
	{
		"id": "vn-school-2208",
		"name": "Tiểu học Yên Mô 1",
		"province": "Ninh Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc yen mo 1 ninh binh"
	},
	{
		"id": "vn-school-2209",
		"name": "THCS Trọng điểm TP. Ninh Bình",
		"province": "Ninh Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp ninh binh ninh binh"
	},
	{
		"id": "vn-school-2210",
		"name": "THCS Lê Quý Đôn - TP. Ninh Bình",
		"province": "Ninh Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp ninh binh ninh binh"
	},
	{
		"id": "vn-school-2211",
		"name": "THCS Nguyễn Du - TP. Ninh Bình",
		"province": "Ninh Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp ninh binh ninh binh"
	},
	{
		"id": "vn-school-2212",
		"name": "THCS Trần Phú - TP. Ninh Bình",
		"province": "Ninh Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp ninh binh ninh binh"
	},
	{
		"id": "vn-school-2213",
		"name": "Tiểu học Kim Đồng - TP. Ninh Bình",
		"province": "Ninh Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp ninh binh ninh binh"
	},
	{
		"id": "vn-school-2214",
		"name": "Tiểu học Lê Văn Tám - TP. Ninh Bình",
		"province": "Ninh Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp ninh binh ninh binh"
	},
	{
		"id": "vn-school-2215",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Ninh Bình",
		"province": "Ninh Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp ninh binh ninh binh"
	},
	{
		"id": "vn-school-2216",
		"name": "Tiểu học Trần Quốc Toản - TP. Ninh Bình",
		"province": "Ninh Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp ninh binh ninh binh"
	},
	{
		"id": "vn-school-2217",
		"name": "Phổ thông Liên cấp iSchool Ninh Thuận",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap ischool ninh thuan ninh thuan lien cap k12"
	},
	{
		"id": "vn-school-2218",
		"name": "Phổ thông Liên cấp Hoa Sen - Phan Rang",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap hoa sen - phan rang ninh thuan lien cap k12"
	},
	{
		"id": "vn-school-2219",
		"name": "THCS & THPT Chu Văn An - Phan Rang - Tháp Chàm",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - phan rang - thap cham ninh thuan lien cap k12"
	},
	{
		"id": "vn-school-2220",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Phan Rang - Tháp Chàm",
		"province": "Ninh Thuận",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - phan rang - thap cham ninh thuan lien cap k12"
	},
	{
		"id": "vn-school-2221",
		"name": "THPT Chuyên Lê Quý Đôn - Ninh Thuận",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen le quy don - ninh thuan ninh thuan"
	},
	{
		"id": "vn-school-2222",
		"name": "THPT Phan Rang - Tháp Chàm",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phan rang - thap cham ninh thuan"
	},
	{
		"id": "vn-school-2223",
		"name": "THPT Dân tộc Nội trú Ninh Thuận",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru ninh thuan ninh thuan"
	},
	{
		"id": "vn-school-2224",
		"name": "THPT Nguyễn Trãi - Phan Rang - Tháp Chàm",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - phan rang - thap cham ninh thuan"
	},
	{
		"id": "vn-school-2225",
		"name": "THPT Trần Hưng Đạo - Phan Rang - Tháp Chàm",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - phan rang - thap cham ninh thuan"
	},
	{
		"id": "vn-school-2226",
		"name": "THPT Bác Ái số 1",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac ai so 1 ninh thuan"
	},
	{
		"id": "vn-school-2227",
		"name": "THPT Bác Ái số 2",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac ai so 2 ninh thuan"
	},
	{
		"id": "vn-school-2228",
		"name": "THCS Bác Ái",
		"province": "Ninh Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bac ai ninh thuan"
	},
	{
		"id": "vn-school-2229",
		"name": "Tiểu học Bác Ái 1",
		"province": "Ninh Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bac ai 1 ninh thuan"
	},
	{
		"id": "vn-school-2230",
		"name": "THPT Ninh Hải số 1",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ninh hai so 1 ninh thuan"
	},
	{
		"id": "vn-school-2231",
		"name": "THPT Ninh Hải số 2",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ninh hai so 2 ninh thuan"
	},
	{
		"id": "vn-school-2232",
		"name": "THCS Ninh Hải",
		"province": "Ninh Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ninh hai ninh thuan"
	},
	{
		"id": "vn-school-2233",
		"name": "Tiểu học Ninh Hải 1",
		"province": "Ninh Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ninh hai 1 ninh thuan"
	},
	{
		"id": "vn-school-2234",
		"name": "THPT Ninh Phước số 1",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ninh phuoc so 1 ninh thuan"
	},
	{
		"id": "vn-school-2235",
		"name": "THPT Ninh Phước số 2",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ninh phuoc so 2 ninh thuan"
	},
	{
		"id": "vn-school-2236",
		"name": "THCS Ninh Phước",
		"province": "Ninh Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ninh phuoc ninh thuan"
	},
	{
		"id": "vn-school-2237",
		"name": "Tiểu học Ninh Phước 1",
		"province": "Ninh Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ninh phuoc 1 ninh thuan"
	},
	{
		"id": "vn-school-2238",
		"name": "THPT Ninh Sơn số 1",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ninh son so 1 ninh thuan"
	},
	{
		"id": "vn-school-2239",
		"name": "THPT Ninh Sơn số 2",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ninh son so 2 ninh thuan"
	},
	{
		"id": "vn-school-2240",
		"name": "THCS Ninh Sơn",
		"province": "Ninh Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ninh son ninh thuan"
	},
	{
		"id": "vn-school-2241",
		"name": "Tiểu học Ninh Sơn 1",
		"province": "Ninh Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ninh son 1 ninh thuan"
	},
	{
		"id": "vn-school-2242",
		"name": "THPT Thuận Bắc số 1",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuan bac so 1 ninh thuan"
	},
	{
		"id": "vn-school-2243",
		"name": "THPT Thuận Bắc số 2",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuan bac so 2 ninh thuan"
	},
	{
		"id": "vn-school-2244",
		"name": "THCS Thuận Bắc",
		"province": "Ninh Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thuan bac ninh thuan"
	},
	{
		"id": "vn-school-2245",
		"name": "Tiểu học Thuận Bắc 1",
		"province": "Ninh Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thuan bac 1 ninh thuan"
	},
	{
		"id": "vn-school-2246",
		"name": "THPT Thuận Nam số 1",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuan nam so 1 ninh thuan"
	},
	{
		"id": "vn-school-2247",
		"name": "THPT Thuận Nam số 2",
		"province": "Ninh Thuận",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuan nam so 2 ninh thuan"
	},
	{
		"id": "vn-school-2248",
		"name": "THCS Thuận Nam",
		"province": "Ninh Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thuan nam ninh thuan"
	},
	{
		"id": "vn-school-2249",
		"name": "Tiểu học Thuận Nam 1",
		"province": "Ninh Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thuan nam 1 ninh thuan"
	},
	{
		"id": "vn-school-2250",
		"name": "THCS Trọng điểm Phan Rang - Tháp Chàm",
		"province": "Ninh Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem phan rang - thap cham ninh thuan"
	},
	{
		"id": "vn-school-2251",
		"name": "THCS Lê Quý Đôn - Phan Rang - Tháp Chàm",
		"province": "Ninh Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - phan rang - thap cham ninh thuan"
	},
	{
		"id": "vn-school-2252",
		"name": "THCS Nguyễn Du - Phan Rang - Tháp Chàm",
		"province": "Ninh Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - phan rang - thap cham ninh thuan"
	},
	{
		"id": "vn-school-2253",
		"name": "THCS Trần Phú - Phan Rang - Tháp Chàm",
		"province": "Ninh Thuận",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - phan rang - thap cham ninh thuan"
	},
	{
		"id": "vn-school-2254",
		"name": "Tiểu học Kim Đồng - Phan Rang - Tháp Chàm",
		"province": "Ninh Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - phan rang - thap cham ninh thuan"
	},
	{
		"id": "vn-school-2255",
		"name": "Tiểu học Lê Văn Tám - Phan Rang - Tháp Chàm",
		"province": "Ninh Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - phan rang - thap cham ninh thuan"
	},
	{
		"id": "vn-school-2256",
		"name": "Tiểu học Nguyễn Văn Trỗi - Phan Rang - Tháp Chàm",
		"province": "Ninh Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - phan rang - thap cham ninh thuan"
	},
	{
		"id": "vn-school-2257",
		"name": "Tiểu học Trần Quốc Toản - Phan Rang - Tháp Chàm",
		"province": "Ninh Thuận",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - phan rang - thap cham ninh thuan"
	},
	{
		"id": "vn-school-2258",
		"name": "Phổ thông Liên cấp Vũ Thê Lang - Việt Trì",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vu the lang - viet tri phu tho lien cap k12"
	},
	{
		"id": "vn-school-2259",
		"name": "THCS & THPT Chu Văn An - Việt Trì",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - viet tri phu tho lien cap k12"
	},
	{
		"id": "vn-school-2260",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Việt Trì",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - viet tri phu tho lien cap k12"
	},
	{
		"id": "vn-school-2261",
		"name": "THPT Chuyên Hùng Vương - Phú Thọ",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen hung vuong - phu tho phu tho"
	},
	{
		"id": "vn-school-2262",
		"name": "THPT Việt Trì",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt viet tri phu tho"
	},
	{
		"id": "vn-school-2263",
		"name": "THPT Dân tộc Nội trú Phú Thọ",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru phu tho phu tho"
	},
	{
		"id": "vn-school-2264",
		"name": "THPT Nguyễn Trãi - Việt Trì",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - viet tri phu tho"
	},
	{
		"id": "vn-school-2265",
		"name": "THPT Trần Hưng Đạo - Việt Trì",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - viet tri phu tho"
	},
	{
		"id": "vn-school-2266",
		"name": "THPT Thị xã Phú Thọ số 1",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thi xa phu tho so 1 phu tho"
	},
	{
		"id": "vn-school-2267",
		"name": "THPT Thị xã Phú Thọ số 2",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thi xa phu tho so 2 phu tho"
	},
	{
		"id": "vn-school-2268",
		"name": "THCS Thị xã Phú Thọ",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thi xa phu tho phu tho"
	},
	{
		"id": "vn-school-2269",
		"name": "Tiểu học Thị xã Phú Thọ 1",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thi xa phu tho 1 phu tho"
	},
	{
		"id": "vn-school-2270",
		"name": "THPT Cẩm Khê số 1",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam khe so 1 phu tho"
	},
	{
		"id": "vn-school-2271",
		"name": "THPT Cẩm Khê số 2",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam khe so 2 phu tho"
	},
	{
		"id": "vn-school-2272",
		"name": "THCS Cẩm Khê",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cam khe phu tho"
	},
	{
		"id": "vn-school-2273",
		"name": "Tiểu học Cẩm Khê 1",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cam khe 1 phu tho"
	},
	{
		"id": "vn-school-2274",
		"name": "THPT Đoan Hùng số 1",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt doan hung so 1 phu tho"
	},
	{
		"id": "vn-school-2275",
		"name": "THPT Đoan Hùng số 2",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt doan hung so 2 phu tho"
	},
	{
		"id": "vn-school-2276",
		"name": "THCS Đoan Hùng",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs doan hung phu tho"
	},
	{
		"id": "vn-school-2277",
		"name": "Tiểu học Đoan Hùng 1",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc doan hung 1 phu tho"
	},
	{
		"id": "vn-school-2278",
		"name": "THPT Hạ Hòa số 1",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ha hoa so 1 phu tho"
	},
	{
		"id": "vn-school-2279",
		"name": "THPT Hạ Hòa số 2",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ha hoa so 2 phu tho"
	},
	{
		"id": "vn-school-2280",
		"name": "THCS Hạ Hòa",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ha hoa phu tho"
	},
	{
		"id": "vn-school-2281",
		"name": "Tiểu học Hạ Hòa 1",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ha hoa 1 phu tho"
	},
	{
		"id": "vn-school-2282",
		"name": "THPT Lâm Thao số 1",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lam thao so 1 phu tho"
	},
	{
		"id": "vn-school-2283",
		"name": "THPT Lâm Thao số 2",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lam thao so 2 phu tho"
	},
	{
		"id": "vn-school-2284",
		"name": "THCS Lâm Thao",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs lam thao phu tho"
	},
	{
		"id": "vn-school-2285",
		"name": "Tiểu học Lâm Thao 1",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc lam thao 1 phu tho"
	},
	{
		"id": "vn-school-2286",
		"name": "THPT Phù Ninh số 1",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu ninh so 1 phu tho"
	},
	{
		"id": "vn-school-2287",
		"name": "THPT Phù Ninh số 2",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu ninh so 2 phu tho"
	},
	{
		"id": "vn-school-2288",
		"name": "THCS Phù Ninh",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu ninh phu tho"
	},
	{
		"id": "vn-school-2289",
		"name": "Tiểu học Phù Ninh 1",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu ninh 1 phu tho"
	},
	{
		"id": "vn-school-2290",
		"name": "THPT Tam Nông số 1",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam nong so 1 phu tho"
	},
	{
		"id": "vn-school-2291",
		"name": "THPT Tam Nông số 2",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam nong so 2 phu tho"
	},
	{
		"id": "vn-school-2292",
		"name": "THCS Tam Nông",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tam nong phu tho"
	},
	{
		"id": "vn-school-2293",
		"name": "Tiểu học Tam Nông 1",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tam nong 1 phu tho"
	},
	{
		"id": "vn-school-2294",
		"name": "THPT Tân Sơn số 1",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan son so 1 phu tho"
	},
	{
		"id": "vn-school-2295",
		"name": "THPT Tân Sơn số 2",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan son so 2 phu tho"
	},
	{
		"id": "vn-school-2296",
		"name": "THCS Tân Sơn",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan son phu tho"
	},
	{
		"id": "vn-school-2297",
		"name": "Tiểu học Tân Sơn 1",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan son 1 phu tho"
	},
	{
		"id": "vn-school-2298",
		"name": "THPT Thanh Ba số 1",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh ba so 1 phu tho"
	},
	{
		"id": "vn-school-2299",
		"name": "THPT Thanh Ba số 2",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh ba so 2 phu tho"
	},
	{
		"id": "vn-school-2300",
		"name": "THCS Thanh Ba",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thanh ba phu tho"
	},
	{
		"id": "vn-school-2301",
		"name": "Tiểu học Thanh Ba 1",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thanh ba 1 phu tho"
	},
	{
		"id": "vn-school-2302",
		"name": "THPT Thanh Sơn số 1",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh son so 1 phu tho"
	},
	{
		"id": "vn-school-2303",
		"name": "THPT Thanh Sơn số 2",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh son so 2 phu tho"
	},
	{
		"id": "vn-school-2304",
		"name": "THCS Thanh Sơn",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thanh son phu tho"
	},
	{
		"id": "vn-school-2305",
		"name": "Tiểu học Thanh Sơn 1",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thanh son 1 phu tho"
	},
	{
		"id": "vn-school-2306",
		"name": "THPT Thanh Thủy số 1",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh thuy so 1 phu tho"
	},
	{
		"id": "vn-school-2307",
		"name": "THPT Thanh Thủy số 2",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh thuy so 2 phu tho"
	},
	{
		"id": "vn-school-2308",
		"name": "THCS Thanh Thủy",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thanh thuy phu tho"
	},
	{
		"id": "vn-school-2309",
		"name": "Tiểu học Thanh Thủy 1",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thanh thuy 1 phu tho"
	},
	{
		"id": "vn-school-2310",
		"name": "THPT Yên Lập số 1",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen lap so 1 phu tho"
	},
	{
		"id": "vn-school-2311",
		"name": "THPT Yên Lập số 2",
		"province": "Phú Thọ",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen lap so 2 phu tho"
	},
	{
		"id": "vn-school-2312",
		"name": "THCS Yên Lập",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs yen lap phu tho"
	},
	{
		"id": "vn-school-2313",
		"name": "Tiểu học Yên Lập 1",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc yen lap 1 phu tho"
	},
	{
		"id": "vn-school-2314",
		"name": "THCS Trọng điểm Việt Trì",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem viet tri phu tho"
	},
	{
		"id": "vn-school-2315",
		"name": "THCS Lê Quý Đôn - Việt Trì",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - viet tri phu tho"
	},
	{
		"id": "vn-school-2316",
		"name": "THCS Nguyễn Du - Việt Trì",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - viet tri phu tho"
	},
	{
		"id": "vn-school-2317",
		"name": "THCS Trần Phú - Việt Trì",
		"province": "Phú Thọ",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - viet tri phu tho"
	},
	{
		"id": "vn-school-2318",
		"name": "Tiểu học Kim Đồng - Việt Trì",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - viet tri phu tho"
	},
	{
		"id": "vn-school-2319",
		"name": "Tiểu học Lê Văn Tám - Việt Trì",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - viet tri phu tho"
	},
	{
		"id": "vn-school-2320",
		"name": "Tiểu học Nguyễn Văn Trỗi - Việt Trì",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - viet tri phu tho"
	},
	{
		"id": "vn-school-2321",
		"name": "Tiểu học Trần Quốc Toản - Việt Trì",
		"province": "Phú Thọ",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - viet tri phu tho"
	},
	{
		"id": "vn-school-2322",
		"name": "Phổ thông Liên cấp Duy Tân - Tuy Hòa",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap duy tan - tuy hoa phu yen lien cap k12"
	},
	{
		"id": "vn-school-2323",
		"name": "THCS & THPT Chu Văn An - Tuy Hòa",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tuy hoa phu yen lien cap k12"
	},
	{
		"id": "vn-school-2324",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Tuy Hòa",
		"province": "Phú Yên",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tuy hoa phu yen lien cap k12"
	},
	{
		"id": "vn-school-2325",
		"name": "THPT Chuyên Lương Văn Chánh",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen luong van chanh phu yen"
	},
	{
		"id": "vn-school-2326",
		"name": "THPT Tuy Hòa",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tuy hoa phu yen"
	},
	{
		"id": "vn-school-2327",
		"name": "THPT Dân tộc Nội trú Phú Yên",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru phu yen phu yen"
	},
	{
		"id": "vn-school-2328",
		"name": "THPT Nguyễn Trãi - Tuy Hòa",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tuy hoa phu yen"
	},
	{
		"id": "vn-school-2329",
		"name": "THPT Trần Hưng Đạo - Tuy Hòa",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tuy hoa phu yen"
	},
	{
		"id": "vn-school-2330",
		"name": "THPT Sông Cầu số 1",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt song cau so 1 phu yen"
	},
	{
		"id": "vn-school-2331",
		"name": "THPT Sông Cầu số 2",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt song cau so 2 phu yen"
	},
	{
		"id": "vn-school-2332",
		"name": "THCS Sông Cầu",
		"province": "Phú Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs song cau phu yen"
	},
	{
		"id": "vn-school-2333",
		"name": "Tiểu học Sông Cầu 1",
		"province": "Phú Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc song cau 1 phu yen"
	},
	{
		"id": "vn-school-2334",
		"name": "THPT Đông Hòa số 1",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong hoa so 1 phu yen"
	},
	{
		"id": "vn-school-2335",
		"name": "THPT Đông Hòa số 2",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong hoa so 2 phu yen"
	},
	{
		"id": "vn-school-2336",
		"name": "THCS Đông Hòa",
		"province": "Phú Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dong hoa phu yen"
	},
	{
		"id": "vn-school-2337",
		"name": "Tiểu học Đông Hòa 1",
		"province": "Phú Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dong hoa 1 phu yen"
	},
	{
		"id": "vn-school-2338",
		"name": "THPT Đồng Xuân số 1",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong xuan so 1 phu yen"
	},
	{
		"id": "vn-school-2339",
		"name": "THPT Đồng Xuân số 2",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong xuan so 2 phu yen"
	},
	{
		"id": "vn-school-2340",
		"name": "THCS Đồng Xuân",
		"province": "Phú Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dong xuan phu yen"
	},
	{
		"id": "vn-school-2341",
		"name": "Tiểu học Đồng Xuân 1",
		"province": "Phú Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dong xuan 1 phu yen"
	},
	{
		"id": "vn-school-2342",
		"name": "THPT Phú Hòa số 1",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu hoa so 1 phu yen"
	},
	{
		"id": "vn-school-2343",
		"name": "THPT Phú Hòa số 2",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu hoa so 2 phu yen"
	},
	{
		"id": "vn-school-2344",
		"name": "THCS Phú Hòa",
		"province": "Phú Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu hoa phu yen"
	},
	{
		"id": "vn-school-2345",
		"name": "Tiểu học Phú Hòa 1",
		"province": "Phú Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu hoa 1 phu yen"
	},
	{
		"id": "vn-school-2346",
		"name": "THPT Sơn Hòa số 1",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt son hoa so 1 phu yen"
	},
	{
		"id": "vn-school-2347",
		"name": "THPT Sơn Hòa số 2",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt son hoa so 2 phu yen"
	},
	{
		"id": "vn-school-2348",
		"name": "THCS Sơn Hòa",
		"province": "Phú Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs son hoa phu yen"
	},
	{
		"id": "vn-school-2349",
		"name": "Tiểu học Sơn Hòa 1",
		"province": "Phú Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc son hoa 1 phu yen"
	},
	{
		"id": "vn-school-2350",
		"name": "THPT Sông Hinh số 1",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt song hinh so 1 phu yen"
	},
	{
		"id": "vn-school-2351",
		"name": "THPT Sông Hinh số 2",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt song hinh so 2 phu yen"
	},
	{
		"id": "vn-school-2352",
		"name": "THCS Sông Hinh",
		"province": "Phú Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs song hinh phu yen"
	},
	{
		"id": "vn-school-2353",
		"name": "Tiểu học Sông Hinh 1",
		"province": "Phú Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc song hinh 1 phu yen"
	},
	{
		"id": "vn-school-2354",
		"name": "THPT Tây Hòa số 1",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tay hoa so 1 phu yen"
	},
	{
		"id": "vn-school-2355",
		"name": "THPT Tây Hòa số 2",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tay hoa so 2 phu yen"
	},
	{
		"id": "vn-school-2356",
		"name": "THCS Tây Hòa",
		"province": "Phú Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tay hoa phu yen"
	},
	{
		"id": "vn-school-2357",
		"name": "Tiểu học Tây Hòa 1",
		"province": "Phú Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tay hoa 1 phu yen"
	},
	{
		"id": "vn-school-2358",
		"name": "THPT Tuy An số 1",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tuy an so 1 phu yen"
	},
	{
		"id": "vn-school-2359",
		"name": "THPT Tuy An số 2",
		"province": "Phú Yên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tuy an so 2 phu yen"
	},
	{
		"id": "vn-school-2360",
		"name": "THCS Tuy An",
		"province": "Phú Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tuy an phu yen"
	},
	{
		"id": "vn-school-2361",
		"name": "Tiểu học Tuy An 1",
		"province": "Phú Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tuy an 1 phu yen"
	},
	{
		"id": "vn-school-2362",
		"name": "THCS Trọng điểm Tuy Hòa",
		"province": "Phú Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tuy hoa phu yen"
	},
	{
		"id": "vn-school-2363",
		"name": "THCS Lê Quý Đôn - Tuy Hòa",
		"province": "Phú Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tuy hoa phu yen"
	},
	{
		"id": "vn-school-2364",
		"name": "THCS Nguyễn Du - Tuy Hòa",
		"province": "Phú Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tuy hoa phu yen"
	},
	{
		"id": "vn-school-2365",
		"name": "THCS Trần Phú - Tuy Hòa",
		"province": "Phú Yên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tuy hoa phu yen"
	},
	{
		"id": "vn-school-2366",
		"name": "Tiểu học Kim Đồng - Tuy Hòa",
		"province": "Phú Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tuy hoa phu yen"
	},
	{
		"id": "vn-school-2367",
		"name": "Tiểu học Lê Văn Tám - Tuy Hòa",
		"province": "Phú Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tuy hoa phu yen"
	},
	{
		"id": "vn-school-2368",
		"name": "Tiểu học Nguyễn Văn Trỗi - Tuy Hòa",
		"province": "Phú Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tuy hoa phu yen"
	},
	{
		"id": "vn-school-2369",
		"name": "Tiểu học Trần Quốc Toản - Tuy Hòa",
		"province": "Phú Yên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tuy hoa phu yen"
	},
	{
		"id": "vn-school-2370",
		"name": "Phổ thông Liên cấp Chu Văn An - Đồng Hới",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap chu van an - dong hoi quang binh lien cap k12"
	},
	{
		"id": "vn-school-2371",
		"name": "THCS & THPT Chu Văn An - Đồng Hới",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - dong hoi quang binh lien cap k12"
	},
	{
		"id": "vn-school-2372",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Đồng Hới",
		"province": "Quảng Bình",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - dong hoi quang binh lien cap k12"
	},
	{
		"id": "vn-school-2373",
		"name": "THPT Chuyên Võ Nguyên Giáp",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen vo nguyen giap quang binh"
	},
	{
		"id": "vn-school-2374",
		"name": "THPT Đồng Hới",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong hoi quang binh"
	},
	{
		"id": "vn-school-2375",
		"name": "THPT Dân tộc Nội trú Quảng Bình",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru quang binh quang binh"
	},
	{
		"id": "vn-school-2376",
		"name": "THPT Nguyễn Trãi - Đồng Hới",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - dong hoi quang binh"
	},
	{
		"id": "vn-school-2377",
		"name": "THPT Trần Hưng Đạo - Đồng Hới",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - dong hoi quang binh"
	},
	{
		"id": "vn-school-2378",
		"name": "THPT Ba Đồn số 1",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ba don so 1 quang binh"
	},
	{
		"id": "vn-school-2379",
		"name": "THPT Ba Đồn số 2",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ba don so 2 quang binh"
	},
	{
		"id": "vn-school-2380",
		"name": "THCS Ba Đồn",
		"province": "Quảng Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ba don quang binh"
	},
	{
		"id": "vn-school-2381",
		"name": "Tiểu học Ba Đồn 1",
		"province": "Quảng Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ba don 1 quang binh"
	},
	{
		"id": "vn-school-2382",
		"name": "THPT Bố Trạch số 1",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bo trach so 1 quang binh"
	},
	{
		"id": "vn-school-2383",
		"name": "THPT Bố Trạch số 2",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bo trach so 2 quang binh"
	},
	{
		"id": "vn-school-2384",
		"name": "THCS Bố Trạch",
		"province": "Quảng Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bo trach quang binh"
	},
	{
		"id": "vn-school-2385",
		"name": "Tiểu học Bố Trạch 1",
		"province": "Quảng Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bo trach 1 quang binh"
	},
	{
		"id": "vn-school-2386",
		"name": "THPT Lệ Thủy số 1",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt le thuy so 1 quang binh"
	},
	{
		"id": "vn-school-2387",
		"name": "THPT Lệ Thủy số 2",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt le thuy so 2 quang binh"
	},
	{
		"id": "vn-school-2388",
		"name": "THCS Lệ Thủy",
		"province": "Quảng Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le thuy quang binh"
	},
	{
		"id": "vn-school-2389",
		"name": "Tiểu học Lệ Thủy 1",
		"province": "Quảng Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le thuy 1 quang binh"
	},
	{
		"id": "vn-school-2390",
		"name": "THPT Minh Hóa số 1",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt minh hoa so 1 quang binh"
	},
	{
		"id": "vn-school-2391",
		"name": "THPT Minh Hóa số 2",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt minh hoa so 2 quang binh"
	},
	{
		"id": "vn-school-2392",
		"name": "THCS Minh Hóa",
		"province": "Quảng Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs minh hoa quang binh"
	},
	{
		"id": "vn-school-2393",
		"name": "Tiểu học Minh Hóa 1",
		"province": "Quảng Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc minh hoa 1 quang binh"
	},
	{
		"id": "vn-school-2394",
		"name": "THPT Quảng Ninh số 1",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quang ninh so 1 quang binh"
	},
	{
		"id": "vn-school-2395",
		"name": "THPT Quảng Ninh số 2",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quang ninh so 2 quang binh"
	},
	{
		"id": "vn-school-2396",
		"name": "THCS Quảng Ninh",
		"province": "Quảng Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs quang ninh quang binh"
	},
	{
		"id": "vn-school-2397",
		"name": "Tiểu học Quảng Ninh 1",
		"province": "Quảng Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc quang ninh 1 quang binh"
	},
	{
		"id": "vn-school-2398",
		"name": "THPT Quảng Trạch số 1",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quang trach so 1 quang binh"
	},
	{
		"id": "vn-school-2399",
		"name": "THPT Quảng Trạch số 2",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quang trach so 2 quang binh"
	},
	{
		"id": "vn-school-2400",
		"name": "THCS Quảng Trạch",
		"province": "Quảng Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs quang trach quang binh"
	},
	{
		"id": "vn-school-2401",
		"name": "Tiểu học Quảng Trạch 1",
		"province": "Quảng Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc quang trach 1 quang binh"
	},
	{
		"id": "vn-school-2402",
		"name": "THPT Tuyên Hóa số 1",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tuyen hoa so 1 quang binh"
	},
	{
		"id": "vn-school-2403",
		"name": "THPT Tuyên Hóa số 2",
		"province": "Quảng Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tuyen hoa so 2 quang binh"
	},
	{
		"id": "vn-school-2404",
		"name": "THCS Tuyên Hóa",
		"province": "Quảng Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tuyen hoa quang binh"
	},
	{
		"id": "vn-school-2405",
		"name": "Tiểu học Tuyên Hóa 1",
		"province": "Quảng Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tuyen hoa 1 quang binh"
	},
	{
		"id": "vn-school-2406",
		"name": "THCS Trọng điểm Đồng Hới",
		"province": "Quảng Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem dong hoi quang binh"
	},
	{
		"id": "vn-school-2407",
		"name": "THCS Lê Quý Đôn - Đồng Hới",
		"province": "Quảng Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - dong hoi quang binh"
	},
	{
		"id": "vn-school-2408",
		"name": "THCS Nguyễn Du - Đồng Hới",
		"province": "Quảng Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - dong hoi quang binh"
	},
	{
		"id": "vn-school-2409",
		"name": "THCS Trần Phú - Đồng Hới",
		"province": "Quảng Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - dong hoi quang binh"
	},
	{
		"id": "vn-school-2410",
		"name": "Tiểu học Kim Đồng - Đồng Hới",
		"province": "Quảng Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - dong hoi quang binh"
	},
	{
		"id": "vn-school-2411",
		"name": "Tiểu học Lê Văn Tám - Đồng Hới",
		"province": "Quảng Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - dong hoi quang binh"
	},
	{
		"id": "vn-school-2412",
		"name": "Tiểu học Nguyễn Văn Trỗi - Đồng Hới",
		"province": "Quảng Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - dong hoi quang binh"
	},
	{
		"id": "vn-school-2413",
		"name": "Tiểu học Trần Quốc Toản - Đồng Hới",
		"province": "Quảng Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - dong hoi quang binh"
	},
	{
		"id": "vn-school-2414",
		"name": "Phổ thông Liên cấp Quốc tế Hội An (HAIS)",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te hoi an hais quang nam lien cap k12"
	},
	{
		"id": "vn-school-2415",
		"name": "Phổ thông Liên cấp Victoria Quảng Nam",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap victoria quang nam quang nam lien cap k12"
	},
	{
		"id": "vn-school-2416",
		"name": "THCS & THPT Chu Văn An - Tam Kỳ",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tam ky quang nam lien cap k12"
	},
	{
		"id": "vn-school-2417",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Tam Kỳ",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tam ky quang nam lien cap k12"
	},
	{
		"id": "vn-school-2418",
		"name": "THPT Chuyên Nguyễn Bỉnh Khiêm",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen nguyen binh khiem quang nam"
	},
	{
		"id": "vn-school-2419",
		"name": "THPT Chuyên Lê Thánh Tông - Hội An",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen le thanh tong - hoi an quang nam"
	},
	{
		"id": "vn-school-2420",
		"name": "THPT Tam Kỳ",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam ky quang nam"
	},
	{
		"id": "vn-school-2421",
		"name": "THPT Dân tộc Nội trú Quảng Nam",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru quang nam quang nam"
	},
	{
		"id": "vn-school-2422",
		"name": "THPT Nguyễn Trãi - Tam Kỳ",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tam ky quang nam"
	},
	{
		"id": "vn-school-2423",
		"name": "THPT Trần Hưng Đạo - Tam Kỳ",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tam ky quang nam"
	},
	{
		"id": "vn-school-2424",
		"name": "THPT Hội An số 1",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoi an so 1 quang nam"
	},
	{
		"id": "vn-school-2425",
		"name": "THPT Hội An số 2",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoi an so 2 quang nam"
	},
	{
		"id": "vn-school-2426",
		"name": "THCS Hội An",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hoi an quang nam"
	},
	{
		"id": "vn-school-2427",
		"name": "Tiểu học Hội An 1",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hoi an 1 quang nam"
	},
	{
		"id": "vn-school-2428",
		"name": "THPT Điện Bàn số 1",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dien ban so 1 quang nam"
	},
	{
		"id": "vn-school-2429",
		"name": "THPT Điện Bàn số 2",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dien ban so 2 quang nam"
	},
	{
		"id": "vn-school-2430",
		"name": "THCS Điện Bàn",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dien ban quang nam"
	},
	{
		"id": "vn-school-2431",
		"name": "Tiểu học Điện Bàn 1",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dien ban 1 quang nam"
	},
	{
		"id": "vn-school-2432",
		"name": "THPT Đại Lộc số 1",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dai loc so 1 quang nam"
	},
	{
		"id": "vn-school-2433",
		"name": "THPT Đại Lộc số 2",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dai loc so 2 quang nam"
	},
	{
		"id": "vn-school-2434",
		"name": "THCS Đại Lộc",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dai loc quang nam"
	},
	{
		"id": "vn-school-2435",
		"name": "Tiểu học Đại Lộc 1",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dai loc 1 quang nam"
	},
	{
		"id": "vn-school-2436",
		"name": "THPT Duy Xuyên số 1",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duy xuyen so 1 quang nam"
	},
	{
		"id": "vn-school-2437",
		"name": "THPT Duy Xuyên số 2",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duy xuyen so 2 quang nam"
	},
	{
		"id": "vn-school-2438",
		"name": "THCS Duy Xuyên",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs duy xuyen quang nam"
	},
	{
		"id": "vn-school-2439",
		"name": "Tiểu học Duy Xuyên 1",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc duy xuyen 1 quang nam"
	},
	{
		"id": "vn-school-2440",
		"name": "THPT Núi Thành số 1",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nui thanh so 1 quang nam"
	},
	{
		"id": "vn-school-2441",
		"name": "THPT Núi Thành số 2",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nui thanh so 2 quang nam"
	},
	{
		"id": "vn-school-2442",
		"name": "THCS Núi Thành",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nui thanh quang nam"
	},
	{
		"id": "vn-school-2443",
		"name": "Tiểu học Núi Thành 1",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nui thanh 1 quang nam"
	},
	{
		"id": "vn-school-2444",
		"name": "THPT Phú Ninh số 1",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu ninh so 1 quang nam"
	},
	{
		"id": "vn-school-2445",
		"name": "THPT Phú Ninh số 2",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu ninh so 2 quang nam"
	},
	{
		"id": "vn-school-2446",
		"name": "THCS Phú Ninh",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu ninh quang nam"
	},
	{
		"id": "vn-school-2447",
		"name": "Tiểu học Phú Ninh 1",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu ninh 1 quang nam"
	},
	{
		"id": "vn-school-2448",
		"name": "THPT Quế Sơn số 1",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt que son so 1 quang nam"
	},
	{
		"id": "vn-school-2449",
		"name": "THPT Quế Sơn số 2",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt que son so 2 quang nam"
	},
	{
		"id": "vn-school-2450",
		"name": "THCS Quế Sơn",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs que son quang nam"
	},
	{
		"id": "vn-school-2451",
		"name": "Tiểu học Quế Sơn 1",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc que son 1 quang nam"
	},
	{
		"id": "vn-school-2452",
		"name": "THPT Thăng Bình số 1",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thang binh so 1 quang nam"
	},
	{
		"id": "vn-school-2453",
		"name": "THPT Thăng Bình số 2",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thang binh so 2 quang nam"
	},
	{
		"id": "vn-school-2454",
		"name": "THCS Thăng Bình",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thang binh quang nam"
	},
	{
		"id": "vn-school-2455",
		"name": "Tiểu học Thăng Bình 1",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thang binh 1 quang nam"
	},
	{
		"id": "vn-school-2456",
		"name": "THPT Tiên Phước số 1",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tien phuoc so 1 quang nam"
	},
	{
		"id": "vn-school-2457",
		"name": "THPT Tiên Phước số 2",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tien phuoc so 2 quang nam"
	},
	{
		"id": "vn-school-2458",
		"name": "THCS Tiên Phước",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tien phuoc quang nam"
	},
	{
		"id": "vn-school-2459",
		"name": "Tiểu học Tiên Phước 1",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tien phuoc 1 quang nam"
	},
	{
		"id": "vn-school-2460",
		"name": "THPT Bắc Trà My số 1",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac tra my so 1 quang nam"
	},
	{
		"id": "vn-school-2461",
		"name": "THPT Bắc Trà My số 2",
		"province": "Quảng Nam",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac tra my so 2 quang nam"
	},
	{
		"id": "vn-school-2462",
		"name": "THCS Bắc Trà My",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bac tra my quang nam"
	},
	{
		"id": "vn-school-2463",
		"name": "Tiểu học Bắc Trà My 1",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bac tra my 1 quang nam"
	},
	{
		"id": "vn-school-2464",
		"name": "THCS Trọng điểm Tam Kỳ",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tam ky quang nam"
	},
	{
		"id": "vn-school-2465",
		"name": "THCS Lê Quý Đôn - Tam Kỳ",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tam ky quang nam"
	},
	{
		"id": "vn-school-2466",
		"name": "THCS Nguyễn Du - Tam Kỳ",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tam ky quang nam"
	},
	{
		"id": "vn-school-2467",
		"name": "THCS Trần Phú - Tam Kỳ",
		"province": "Quảng Nam",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tam ky quang nam"
	},
	{
		"id": "vn-school-2468",
		"name": "Tiểu học Kim Đồng - Tam Kỳ",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tam ky quang nam"
	},
	{
		"id": "vn-school-2469",
		"name": "Tiểu học Lê Văn Tám - Tam Kỳ",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tam ky quang nam"
	},
	{
		"id": "vn-school-2470",
		"name": "Tiểu học Nguyễn Văn Trỗi - Tam Kỳ",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tam ky quang nam"
	},
	{
		"id": "vn-school-2471",
		"name": "Tiểu học Trần Quốc Toản - Tam Kỳ",
		"province": "Quảng Nam",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tam ky quang nam"
	},
	{
		"id": "vn-school-2472",
		"name": "Phổ thông Liên cấp Quốc tế IEC Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te iec quang ngai quang ngai lien cap k12"
	},
	{
		"id": "vn-school-2473",
		"name": "Phổ thông Liên cấp iSchool Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap ischool quang ngai quang ngai lien cap k12"
	},
	{
		"id": "vn-school-2474",
		"name": "THCS & THPT Chu Văn An - TP. Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp quang ngai quang ngai lien cap k12"
	},
	{
		"id": "vn-school-2475",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp quang ngai quang ngai lien cap k12"
	},
	{
		"id": "vn-school-2476",
		"name": "THPT Chuyên Lê Khiết",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen le khiet quang ngai"
	},
	{
		"id": "vn-school-2477",
		"name": "THPT TP. Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp quang ngai quang ngai"
	},
	{
		"id": "vn-school-2478",
		"name": "THPT Dân tộc Nội trú Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru quang ngai quang ngai"
	},
	{
		"id": "vn-school-2479",
		"name": "THPT Nguyễn Trãi - TP. Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp quang ngai quang ngai"
	},
	{
		"id": "vn-school-2480",
		"name": "THPT Trần Hưng Đạo - TP. Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp quang ngai quang ngai"
	},
	{
		"id": "vn-school-2481",
		"name": "THPT Đức Phổ số 1",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc pho so 1 quang ngai"
	},
	{
		"id": "vn-school-2482",
		"name": "THPT Đức Phổ số 2",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duc pho so 2 quang ngai"
	},
	{
		"id": "vn-school-2483",
		"name": "THCS Đức Phổ",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs duc pho quang ngai"
	},
	{
		"id": "vn-school-2484",
		"name": "Tiểu học Đức Phổ 1",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc duc pho 1 quang ngai"
	},
	{
		"id": "vn-school-2485",
		"name": "THPT Bình Sơn số 1",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh son so 1 quang ngai"
	},
	{
		"id": "vn-school-2486",
		"name": "THPT Bình Sơn số 2",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh son so 2 quang ngai"
	},
	{
		"id": "vn-school-2487",
		"name": "THCS Bình Sơn",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs binh son quang ngai"
	},
	{
		"id": "vn-school-2488",
		"name": "Tiểu học Bình Sơn 1",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc binh son 1 quang ngai"
	},
	{
		"id": "vn-school-2489",
		"name": "THPT Mộ Đức số 1",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mo duc so 1 quang ngai"
	},
	{
		"id": "vn-school-2490",
		"name": "THPT Mộ Đức số 2",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mo duc so 2 quang ngai"
	},
	{
		"id": "vn-school-2491",
		"name": "THCS Mộ Đức",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs mo duc quang ngai"
	},
	{
		"id": "vn-school-2492",
		"name": "Tiểu học Mộ Đức 1",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc mo duc 1 quang ngai"
	},
	{
		"id": "vn-school-2493",
		"name": "THPT Nghĩa Hành số 1",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nghia hanh so 1 quang ngai"
	},
	{
		"id": "vn-school-2494",
		"name": "THPT Nghĩa Hành số 2",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nghia hanh so 2 quang ngai"
	},
	{
		"id": "vn-school-2495",
		"name": "THCS Nghĩa Hành",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nghia hanh quang ngai"
	},
	{
		"id": "vn-school-2496",
		"name": "Tiểu học Nghĩa Hành 1",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nghia hanh 1 quang ngai"
	},
	{
		"id": "vn-school-2497",
		"name": "THPT Sơn Tịnh số 1",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt son tinh so 1 quang ngai"
	},
	{
		"id": "vn-school-2498",
		"name": "THPT Sơn Tịnh số 2",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt son tinh so 2 quang ngai"
	},
	{
		"id": "vn-school-2499",
		"name": "THCS Sơn Tịnh",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs son tinh quang ngai"
	},
	{
		"id": "vn-school-2500",
		"name": "Tiểu học Sơn Tịnh 1",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc son tinh 1 quang ngai"
	},
	{
		"id": "vn-school-2501",
		"name": "THPT Tư Nghĩa số 1",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tu nghia so 1 quang ngai"
	},
	{
		"id": "vn-school-2502",
		"name": "THPT Tư Nghĩa số 2",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tu nghia so 2 quang ngai"
	},
	{
		"id": "vn-school-2503",
		"name": "THCS Tư Nghĩa",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tu nghia quang ngai"
	},
	{
		"id": "vn-school-2504",
		"name": "Tiểu học Tư Nghĩa 1",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tu nghia 1 quang ngai"
	},
	{
		"id": "vn-school-2505",
		"name": "THPT Ba Tơ số 1",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ba to so 1 quang ngai"
	},
	{
		"id": "vn-school-2506",
		"name": "THPT Ba Tơ số 2",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ba to so 2 quang ngai"
	},
	{
		"id": "vn-school-2507",
		"name": "THCS Ba Tơ",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ba to quang ngai"
	},
	{
		"id": "vn-school-2508",
		"name": "Tiểu học Ba Tơ 1",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ba to 1 quang ngai"
	},
	{
		"id": "vn-school-2509",
		"name": "THPT Lý Sơn số 1",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ly son so 1 quang ngai"
	},
	{
		"id": "vn-school-2510",
		"name": "THPT Lý Sơn số 2",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ly son so 2 quang ngai"
	},
	{
		"id": "vn-school-2511",
		"name": "THCS Lý Sơn",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ly son quang ngai"
	},
	{
		"id": "vn-school-2512",
		"name": "Tiểu học Lý Sơn 1",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ly son 1 quang ngai"
	},
	{
		"id": "vn-school-2513",
		"name": "THPT Minh Long số 1",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt minh long so 1 quang ngai"
	},
	{
		"id": "vn-school-2514",
		"name": "THPT Minh Long số 2",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt minh long so 2 quang ngai"
	},
	{
		"id": "vn-school-2515",
		"name": "THCS Minh Long",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs minh long quang ngai"
	},
	{
		"id": "vn-school-2516",
		"name": "Tiểu học Minh Long 1",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc minh long 1 quang ngai"
	},
	{
		"id": "vn-school-2517",
		"name": "THPT Sơn Hà số 1",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt son ha so 1 quang ngai"
	},
	{
		"id": "vn-school-2518",
		"name": "THPT Sơn Hà số 2",
		"province": "Quảng Ngãi",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt son ha so 2 quang ngai"
	},
	{
		"id": "vn-school-2519",
		"name": "THCS Sơn Hà",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs son ha quang ngai"
	},
	{
		"id": "vn-school-2520",
		"name": "Tiểu học Sơn Hà 1",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc son ha 1 quang ngai"
	},
	{
		"id": "vn-school-2521",
		"name": "THCS Trọng điểm TP. Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp quang ngai quang ngai"
	},
	{
		"id": "vn-school-2522",
		"name": "THCS Lê Quý Đôn - TP. Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp quang ngai quang ngai"
	},
	{
		"id": "vn-school-2523",
		"name": "THCS Nguyễn Du - TP. Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp quang ngai quang ngai"
	},
	{
		"id": "vn-school-2524",
		"name": "THCS Trần Phú - TP. Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp quang ngai quang ngai"
	},
	{
		"id": "vn-school-2525",
		"name": "Tiểu học Kim Đồng - TP. Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp quang ngai quang ngai"
	},
	{
		"id": "vn-school-2526",
		"name": "Tiểu học Lê Văn Tám - TP. Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp quang ngai quang ngai"
	},
	{
		"id": "vn-school-2527",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp quang ngai quang ngai"
	},
	{
		"id": "vn-school-2528",
		"name": "Tiểu học Trần Quốc Toản - TP. Quảng Ngãi",
		"province": "Quảng Ngãi",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp quang ngai quang ngai"
	},
	{
		"id": "vn-school-2529",
		"name": "Phổ thông Liên cấp Quốc tế Singapore (SIS Hạ Long)",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te singapore sis ha long quang ninh lien cap k12"
	},
	{
		"id": "vn-school-2530",
		"name": "Phổ thông Liên cấp UK Academy Hạ Long",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap uk academy ha long quang ninh lien cap k12"
	},
	{
		"id": "vn-school-2531",
		"name": "Phổ thông Liên cấp Văn Lang - Hạ Long",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap van lang - ha long quang ninh lien cap k12"
	},
	{
		"id": "vn-school-2532",
		"name": "Phổ thông Liên cấp Đoàn Thị Điểm Hạ Long",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap doan thi diem ha long quang ninh lien cap k12"
	},
	{
		"id": "vn-school-2533",
		"name": "THCS & THPT Chu Văn An - Hạ Long",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - ha long quang ninh lien cap k12"
	},
	{
		"id": "vn-school-2534",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Hạ Long",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - ha long quang ninh lien cap k12"
	},
	{
		"id": "vn-school-2535",
		"name": "THPT Chuyên Hạ Long",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen ha long quang ninh"
	},
	{
		"id": "vn-school-2536",
		"name": "THPT Hạ Long",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ha long quang ninh"
	},
	{
		"id": "vn-school-2537",
		"name": "THPT Dân tộc Nội trú Quảng Ninh",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru quang ninh quang ninh"
	},
	{
		"id": "vn-school-2538",
		"name": "THPT Nguyễn Trãi - Hạ Long",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - ha long quang ninh"
	},
	{
		"id": "vn-school-2539",
		"name": "THPT Trần Hưng Đạo - Hạ Long",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - ha long quang ninh"
	},
	{
		"id": "vn-school-2540",
		"name": "THPT Cẩm Phả số 1",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam pha so 1 quang ninh"
	},
	{
		"id": "vn-school-2541",
		"name": "THPT Cẩm Phả số 2",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam pha so 2 quang ninh"
	},
	{
		"id": "vn-school-2542",
		"name": "THCS Cẩm Phả",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cam pha quang ninh"
	},
	{
		"id": "vn-school-2543",
		"name": "Tiểu học Cẩm Phả 1",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cam pha 1 quang ninh"
	},
	{
		"id": "vn-school-2544",
		"name": "THPT Uông Bí số 1",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt uong bi so 1 quang ninh"
	},
	{
		"id": "vn-school-2545",
		"name": "THPT Uông Bí số 2",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt uong bi so 2 quang ninh"
	},
	{
		"id": "vn-school-2546",
		"name": "THCS Uông Bí",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs uong bi quang ninh"
	},
	{
		"id": "vn-school-2547",
		"name": "Tiểu học Uông Bí 1",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc uong bi 1 quang ninh"
	},
	{
		"id": "vn-school-2548",
		"name": "THPT Móng Cái số 1",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mong cai so 1 quang ninh"
	},
	{
		"id": "vn-school-2549",
		"name": "THPT Móng Cái số 2",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mong cai so 2 quang ninh"
	},
	{
		"id": "vn-school-2550",
		"name": "THCS Móng Cái",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs mong cai quang ninh"
	},
	{
		"id": "vn-school-2551",
		"name": "Tiểu học Móng Cái 1",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc mong cai 1 quang ninh"
	},
	{
		"id": "vn-school-2552",
		"name": "THPT Đông Triều số 1",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong trieu so 1 quang ninh"
	},
	{
		"id": "vn-school-2553",
		"name": "THPT Đông Triều số 2",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong trieu so 2 quang ninh"
	},
	{
		"id": "vn-school-2554",
		"name": "THCS Đông Triều",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dong trieu quang ninh"
	},
	{
		"id": "vn-school-2555",
		"name": "Tiểu học Đông Triều 1",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dong trieu 1 quang ninh"
	},
	{
		"id": "vn-school-2556",
		"name": "THPT Quảng Yên số 1",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quang yen so 1 quang ninh"
	},
	{
		"id": "vn-school-2557",
		"name": "THPT Quảng Yên số 2",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quang yen so 2 quang ninh"
	},
	{
		"id": "vn-school-2558",
		"name": "THCS Quảng Yên",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs quang yen quang ninh"
	},
	{
		"id": "vn-school-2559",
		"name": "Tiểu học Quảng Yên 1",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc quang yen 1 quang ninh"
	},
	{
		"id": "vn-school-2560",
		"name": "THPT Vân Đồn số 1",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van don so 1 quang ninh"
	},
	{
		"id": "vn-school-2561",
		"name": "THPT Vân Đồn số 2",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van don so 2 quang ninh"
	},
	{
		"id": "vn-school-2562",
		"name": "THCS Vân Đồn",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs van don quang ninh"
	},
	{
		"id": "vn-school-2563",
		"name": "Tiểu học Vân Đồn 1",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc van don 1 quang ninh"
	},
	{
		"id": "vn-school-2564",
		"name": "THPT Tiên Yên số 1",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tien yen so 1 quang ninh"
	},
	{
		"id": "vn-school-2565",
		"name": "THPT Tiên Yên số 2",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tien yen so 2 quang ninh"
	},
	{
		"id": "vn-school-2566",
		"name": "THCS Tiên Yên",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tien yen quang ninh"
	},
	{
		"id": "vn-school-2567",
		"name": "Tiểu học Tiên Yên 1",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tien yen 1 quang ninh"
	},
	{
		"id": "vn-school-2568",
		"name": "THPT Đầm Hà số 1",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dam ha so 1 quang ninh"
	},
	{
		"id": "vn-school-2569",
		"name": "THPT Đầm Hà số 2",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dam ha so 2 quang ninh"
	},
	{
		"id": "vn-school-2570",
		"name": "THCS Đầm Hà",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dam ha quang ninh"
	},
	{
		"id": "vn-school-2571",
		"name": "Tiểu học Đầm Hà 1",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dam ha 1 quang ninh"
	},
	{
		"id": "vn-school-2572",
		"name": "THPT Hải Hà số 1",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hai ha so 1 quang ninh"
	},
	{
		"id": "vn-school-2573",
		"name": "THPT Hải Hà số 2",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hai ha so 2 quang ninh"
	},
	{
		"id": "vn-school-2574",
		"name": "THCS Hải Hà",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hai ha quang ninh"
	},
	{
		"id": "vn-school-2575",
		"name": "Tiểu học Hải Hà 1",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hai ha 1 quang ninh"
	},
	{
		"id": "vn-school-2576",
		"name": "THPT Bình Liêu số 1",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh lieu so 1 quang ninh"
	},
	{
		"id": "vn-school-2577",
		"name": "THPT Bình Liêu số 2",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh lieu so 2 quang ninh"
	},
	{
		"id": "vn-school-2578",
		"name": "THCS Bình Liêu",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs binh lieu quang ninh"
	},
	{
		"id": "vn-school-2579",
		"name": "Tiểu học Bình Liêu 1",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc binh lieu 1 quang ninh"
	},
	{
		"id": "vn-school-2580",
		"name": "THPT Ba Chẽ số 1",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ba che so 1 quang ninh"
	},
	{
		"id": "vn-school-2581",
		"name": "THPT Ba Chẽ số 2",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ba che so 2 quang ninh"
	},
	{
		"id": "vn-school-2582",
		"name": "THCS Ba Chẽ",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ba che quang ninh"
	},
	{
		"id": "vn-school-2583",
		"name": "Tiểu học Ba Chẽ 1",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ba che 1 quang ninh"
	},
	{
		"id": "vn-school-2584",
		"name": "THPT Cô Tô số 1",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt co to so 1 quang ninh"
	},
	{
		"id": "vn-school-2585",
		"name": "THPT Cô Tô số 2",
		"province": "Quảng Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt co to so 2 quang ninh"
	},
	{
		"id": "vn-school-2586",
		"name": "THCS Cô Tô",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs co to quang ninh"
	},
	{
		"id": "vn-school-2587",
		"name": "Tiểu học Cô Tô 1",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc co to 1 quang ninh"
	},
	{
		"id": "vn-school-2588",
		"name": "THCS Trọng điểm Hạ Long",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem ha long quang ninh"
	},
	{
		"id": "vn-school-2589",
		"name": "THCS Lê Quý Đôn - Hạ Long",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - ha long quang ninh"
	},
	{
		"id": "vn-school-2590",
		"name": "THCS Nguyễn Du - Hạ Long",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - ha long quang ninh"
	},
	{
		"id": "vn-school-2591",
		"name": "THCS Trần Phú - Hạ Long",
		"province": "Quảng Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - ha long quang ninh"
	},
	{
		"id": "vn-school-2592",
		"name": "Tiểu học Kim Đồng - Hạ Long",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - ha long quang ninh"
	},
	{
		"id": "vn-school-2593",
		"name": "Tiểu học Lê Văn Tám - Hạ Long",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - ha long quang ninh"
	},
	{
		"id": "vn-school-2594",
		"name": "Tiểu học Nguyễn Văn Trỗi - Hạ Long",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - ha long quang ninh"
	},
	{
		"id": "vn-school-2595",
		"name": "Tiểu học Trần Quốc Toản - Hạ Long",
		"province": "Quảng Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - ha long quang ninh"
	},
	{
		"id": "vn-school-2596",
		"name": "Phổ thông Liên cấp Hội nhập Quốc tế iSchool Quảng Trị",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap hoi nhap quoc te ischool quang tri quang tri lien cap k12"
	},
	{
		"id": "vn-school-2597",
		"name": "THCS & THPT Chu Văn An - Đông Hà",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - dong ha quang tri lien cap k12"
	},
	{
		"id": "vn-school-2598",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Đông Hà",
		"province": "Quảng Trị",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - dong ha quang tri lien cap k12"
	},
	{
		"id": "vn-school-2599",
		"name": "THPT Chuyên Lê Quý Đôn - Quảng Trị",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen le quy don - quang tri quang tri"
	},
	{
		"id": "vn-school-2600",
		"name": "THPT Đông Hà",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong ha quang tri"
	},
	{
		"id": "vn-school-2601",
		"name": "THPT Dân tộc Nội trú Quảng Trị",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru quang tri quang tri"
	},
	{
		"id": "vn-school-2602",
		"name": "THPT Nguyễn Trãi - Đông Hà",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - dong ha quang tri"
	},
	{
		"id": "vn-school-2603",
		"name": "THPT Trần Hưng Đạo - Đông Hà",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - dong ha quang tri"
	},
	{
		"id": "vn-school-2604",
		"name": "THPT Thị xã Quảng Trị số 1",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thi xa quang tri so 1 quang tri"
	},
	{
		"id": "vn-school-2605",
		"name": "THPT Thị xã Quảng Trị số 2",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thi xa quang tri so 2 quang tri"
	},
	{
		"id": "vn-school-2606",
		"name": "THCS Thị xã Quảng Trị",
		"province": "Quảng Trị",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thi xa quang tri quang tri"
	},
	{
		"id": "vn-school-2607",
		"name": "Tiểu học Thị xã Quảng Trị 1",
		"province": "Quảng Trị",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thi xa quang tri 1 quang tri"
	},
	{
		"id": "vn-school-2608",
		"name": "THPT Cam Lộ số 1",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam lo so 1 quang tri"
	},
	{
		"id": "vn-school-2609",
		"name": "THPT Cam Lộ số 2",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cam lo so 2 quang tri"
	},
	{
		"id": "vn-school-2610",
		"name": "THCS Cam Lộ",
		"province": "Quảng Trị",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cam lo quang tri"
	},
	{
		"id": "vn-school-2611",
		"name": "Tiểu học Cam Lộ 1",
		"province": "Quảng Trị",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cam lo 1 quang tri"
	},
	{
		"id": "vn-school-2612",
		"name": "THPT Đa Krông số 1",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt da krong so 1 quang tri"
	},
	{
		"id": "vn-school-2613",
		"name": "THPT Đa Krông số 2",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt da krong so 2 quang tri"
	},
	{
		"id": "vn-school-2614",
		"name": "THCS Đa Krông",
		"province": "Quảng Trị",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs da krong quang tri"
	},
	{
		"id": "vn-school-2615",
		"name": "Tiểu học Đa Krông 1",
		"province": "Quảng Trị",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc da krong 1 quang tri"
	},
	{
		"id": "vn-school-2616",
		"name": "THPT Gio Linh số 1",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt gio linh so 1 quang tri"
	},
	{
		"id": "vn-school-2617",
		"name": "THPT Gio Linh số 2",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt gio linh so 2 quang tri"
	},
	{
		"id": "vn-school-2618",
		"name": "THCS Gio Linh",
		"province": "Quảng Trị",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs gio linh quang tri"
	},
	{
		"id": "vn-school-2619",
		"name": "Tiểu học Gio Linh 1",
		"province": "Quảng Trị",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc gio linh 1 quang tri"
	},
	{
		"id": "vn-school-2620",
		"name": "THPT Hải Lăng số 1",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hai lang so 1 quang tri"
	},
	{
		"id": "vn-school-2621",
		"name": "THPT Hải Lăng số 2",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hai lang so 2 quang tri"
	},
	{
		"id": "vn-school-2622",
		"name": "THCS Hải Lăng",
		"province": "Quảng Trị",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hai lang quang tri"
	},
	{
		"id": "vn-school-2623",
		"name": "Tiểu học Hải Lăng 1",
		"province": "Quảng Trị",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hai lang 1 quang tri"
	},
	{
		"id": "vn-school-2624",
		"name": "THPT Hướng Hóa số 1",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt huong hoa so 1 quang tri"
	},
	{
		"id": "vn-school-2625",
		"name": "THPT Hướng Hóa số 2",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt huong hoa so 2 quang tri"
	},
	{
		"id": "vn-school-2626",
		"name": "THCS Hướng Hóa",
		"province": "Quảng Trị",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs huong hoa quang tri"
	},
	{
		"id": "vn-school-2627",
		"name": "Tiểu học Hướng Hóa 1",
		"province": "Quảng Trị",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc huong hoa 1 quang tri"
	},
	{
		"id": "vn-school-2628",
		"name": "THPT Triệu Phong số 1",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trieu phong so 1 quang tri"
	},
	{
		"id": "vn-school-2629",
		"name": "THPT Triệu Phong số 2",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trieu phong so 2 quang tri"
	},
	{
		"id": "vn-school-2630",
		"name": "THCS Triệu Phong",
		"province": "Quảng Trị",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trieu phong quang tri"
	},
	{
		"id": "vn-school-2631",
		"name": "Tiểu học Triệu Phong 1",
		"province": "Quảng Trị",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc trieu phong 1 quang tri"
	},
	{
		"id": "vn-school-2632",
		"name": "THPT Vĩnh Linh số 1",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh linh so 1 quang tri"
	},
	{
		"id": "vn-school-2633",
		"name": "THPT Vĩnh Linh số 2",
		"province": "Quảng Trị",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh linh so 2 quang tri"
	},
	{
		"id": "vn-school-2634",
		"name": "THCS Vĩnh Linh",
		"province": "Quảng Trị",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vinh linh quang tri"
	},
	{
		"id": "vn-school-2635",
		"name": "Tiểu học Vĩnh Linh 1",
		"province": "Quảng Trị",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vinh linh 1 quang tri"
	},
	{
		"id": "vn-school-2636",
		"name": "THCS Trọng điểm Đông Hà",
		"province": "Quảng Trị",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem dong ha quang tri"
	},
	{
		"id": "vn-school-2637",
		"name": "THCS Lê Quý Đôn - Đông Hà",
		"province": "Quảng Trị",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - dong ha quang tri"
	},
	{
		"id": "vn-school-2638",
		"name": "THCS Nguyễn Du - Đông Hà",
		"province": "Quảng Trị",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - dong ha quang tri"
	},
	{
		"id": "vn-school-2639",
		"name": "THCS Trần Phú - Đông Hà",
		"province": "Quảng Trị",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - dong ha quang tri"
	},
	{
		"id": "vn-school-2640",
		"name": "Tiểu học Kim Đồng - Đông Hà",
		"province": "Quảng Trị",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - dong ha quang tri"
	},
	{
		"id": "vn-school-2641",
		"name": "Tiểu học Lê Văn Tám - Đông Hà",
		"province": "Quảng Trị",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - dong ha quang tri"
	},
	{
		"id": "vn-school-2642",
		"name": "Tiểu học Nguyễn Văn Trỗi - Đông Hà",
		"province": "Quảng Trị",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - dong ha quang tri"
	},
	{
		"id": "vn-school-2643",
		"name": "Tiểu học Trần Quốc Toản - Đông Hà",
		"province": "Quảng Trị",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - dong ha quang tri"
	},
	{
		"id": "vn-school-2644",
		"name": "Phổ thông Liên cấp Quốc tế Á Châu Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te a chau soc trang soc trang lien cap k12"
	},
	{
		"id": "vn-school-2645",
		"name": "Phổ thông Liên cấp iSchool Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap ischool soc trang soc trang lien cap k12"
	},
	{
		"id": "vn-school-2646",
		"name": "THCS & THPT Chu Văn An - TP. Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp soc trang soc trang lien cap k12"
	},
	{
		"id": "vn-school-2647",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp soc trang soc trang lien cap k12"
	},
	{
		"id": "vn-school-2648",
		"name": "THPT Chuyên Nguyễn Thị Minh Khai - Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen nguyen thi minh khai - soc trang soc trang"
	},
	{
		"id": "vn-school-2649",
		"name": "THPT TP. Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp soc trang soc trang"
	},
	{
		"id": "vn-school-2650",
		"name": "THPT Dân tộc Nội trú Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru soc trang soc trang"
	},
	{
		"id": "vn-school-2651",
		"name": "THPT Nguyễn Trãi - TP. Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp soc trang soc trang"
	},
	{
		"id": "vn-school-2652",
		"name": "THPT Trần Hưng Đạo - TP. Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp soc trang soc trang"
	},
	{
		"id": "vn-school-2653",
		"name": "THPT Ngã Năm số 1",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nga nam so 1 soc trang"
	},
	{
		"id": "vn-school-2654",
		"name": "THPT Ngã Năm số 2",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nga nam so 2 soc trang"
	},
	{
		"id": "vn-school-2655",
		"name": "THCS Ngã Năm",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nga nam soc trang"
	},
	{
		"id": "vn-school-2656",
		"name": "Tiểu học Ngã Năm 1",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nga nam 1 soc trang"
	},
	{
		"id": "vn-school-2657",
		"name": "THPT Vĩnh Châu số 1",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh chau so 1 soc trang"
	},
	{
		"id": "vn-school-2658",
		"name": "THPT Vĩnh Châu số 2",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh chau so 2 soc trang"
	},
	{
		"id": "vn-school-2659",
		"name": "THCS Vĩnh Châu",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vinh chau soc trang"
	},
	{
		"id": "vn-school-2660",
		"name": "Tiểu học Vĩnh Châu 1",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vinh chau 1 soc trang"
	},
	{
		"id": "vn-school-2661",
		"name": "THPT Châu Thành số 1",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 1 soc trang"
	},
	{
		"id": "vn-school-2662",
		"name": "THPT Châu Thành số 2",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 2 soc trang"
	},
	{
		"id": "vn-school-2663",
		"name": "THCS Châu Thành",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chau thanh soc trang"
	},
	{
		"id": "vn-school-2664",
		"name": "Tiểu học Châu Thành 1",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chau thanh 1 soc trang"
	},
	{
		"id": "vn-school-2665",
		"name": "THPT Cù Lao Dung số 1",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cu lao dung so 1 soc trang"
	},
	{
		"id": "vn-school-2666",
		"name": "THPT Cù Lao Dung số 2",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cu lao dung so 2 soc trang"
	},
	{
		"id": "vn-school-2667",
		"name": "THCS Cù Lao Dung",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cu lao dung soc trang"
	},
	{
		"id": "vn-school-2668",
		"name": "Tiểu học Cù Lao Dung 1",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cu lao dung 1 soc trang"
	},
	{
		"id": "vn-school-2669",
		"name": "THPT Kế Sách số 1",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ke sach so 1 soc trang"
	},
	{
		"id": "vn-school-2670",
		"name": "THPT Kế Sách số 2",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ke sach so 2 soc trang"
	},
	{
		"id": "vn-school-2671",
		"name": "THCS Kế Sách",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ke sach soc trang"
	},
	{
		"id": "vn-school-2672",
		"name": "Tiểu học Kế Sách 1",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ke sach 1 soc trang"
	},
	{
		"id": "vn-school-2673",
		"name": "THPT Long Phú số 1",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt long phu so 1 soc trang"
	},
	{
		"id": "vn-school-2674",
		"name": "THPT Long Phú số 2",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt long phu so 2 soc trang"
	},
	{
		"id": "vn-school-2675",
		"name": "THCS Long Phú",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs long phu soc trang"
	},
	{
		"id": "vn-school-2676",
		"name": "Tiểu học Long Phú 1",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc long phu 1 soc trang"
	},
	{
		"id": "vn-school-2677",
		"name": "THPT Mỹ Tú số 1",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt my tu so 1 soc trang"
	},
	{
		"id": "vn-school-2678",
		"name": "THPT Mỹ Tú số 2",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt my tu so 2 soc trang"
	},
	{
		"id": "vn-school-2679",
		"name": "THCS Mỹ Tú",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs my tu soc trang"
	},
	{
		"id": "vn-school-2680",
		"name": "Tiểu học Mỹ Tú 1",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc my tu 1 soc trang"
	},
	{
		"id": "vn-school-2681",
		"name": "THPT Mỹ Xuyên số 1",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt my xuyen so 1 soc trang"
	},
	{
		"id": "vn-school-2682",
		"name": "THPT Mỹ Xuyên số 2",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt my xuyen so 2 soc trang"
	},
	{
		"id": "vn-school-2683",
		"name": "THCS Mỹ Xuyên",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs my xuyen soc trang"
	},
	{
		"id": "vn-school-2684",
		"name": "Tiểu học Mỹ Xuyên 1",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc my xuyen 1 soc trang"
	},
	{
		"id": "vn-school-2685",
		"name": "THPT Thạnh Trị số 1",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh tri so 1 soc trang"
	},
	{
		"id": "vn-school-2686",
		"name": "THPT Thạnh Trị số 2",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thanh tri so 2 soc trang"
	},
	{
		"id": "vn-school-2687",
		"name": "THCS Thạnh Trị",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thanh tri soc trang"
	},
	{
		"id": "vn-school-2688",
		"name": "Tiểu học Thạnh Trị 1",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thanh tri 1 soc trang"
	},
	{
		"id": "vn-school-2689",
		"name": "THPT Trần Đề số 1",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran de so 1 soc trang"
	},
	{
		"id": "vn-school-2690",
		"name": "THPT Trần Đề số 2",
		"province": "Sóc Trăng",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran de so 2 soc trang"
	},
	{
		"id": "vn-school-2691",
		"name": "THCS Trần Đề",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran de soc trang"
	},
	{
		"id": "vn-school-2692",
		"name": "Tiểu học Trần Đề 1",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran de 1 soc trang"
	},
	{
		"id": "vn-school-2693",
		"name": "THCS Trọng điểm TP. Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp soc trang soc trang"
	},
	{
		"id": "vn-school-2694",
		"name": "THCS Lê Quý Đôn - TP. Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp soc trang soc trang"
	},
	{
		"id": "vn-school-2695",
		"name": "THCS Nguyễn Du - TP. Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp soc trang soc trang"
	},
	{
		"id": "vn-school-2696",
		"name": "THCS Trần Phú - TP. Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp soc trang soc trang"
	},
	{
		"id": "vn-school-2697",
		"name": "Tiểu học Kim Đồng - TP. Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp soc trang soc trang"
	},
	{
		"id": "vn-school-2698",
		"name": "Tiểu học Lê Văn Tám - TP. Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp soc trang soc trang"
	},
	{
		"id": "vn-school-2699",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp soc trang soc trang"
	},
	{
		"id": "vn-school-2700",
		"name": "Tiểu học Trần Quốc Toản - TP. Sóc Trăng",
		"province": "Sóc Trăng",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp soc trang soc trang"
	},
	{
		"id": "vn-school-2701",
		"name": "Phổ thông Liên cấp Quốc tế Bình Minh - Sơn La",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te binh minh - son la son la lien cap k12"
	},
	{
		"id": "vn-school-2702",
		"name": "THCS & THPT Chu Văn An - TP. Sơn La",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp son la son la lien cap k12"
	},
	{
		"id": "vn-school-2703",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Sơn La",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp son la son la lien cap k12"
	},
	{
		"id": "vn-school-2704",
		"name": "THPT Chuyên Sơn La",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen son la son la"
	},
	{
		"id": "vn-school-2705",
		"name": "THPT TP. Sơn La",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp son la son la"
	},
	{
		"id": "vn-school-2706",
		"name": "THPT Dân tộc Nội trú Sơn La",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru son la son la"
	},
	{
		"id": "vn-school-2707",
		"name": "THPT Nguyễn Trãi - TP. Sơn La",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp son la son la"
	},
	{
		"id": "vn-school-2708",
		"name": "THPT Trần Hưng Đạo - TP. Sơn La",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp son la son la"
	},
	{
		"id": "vn-school-2709",
		"name": "THPT Mộc Châu số 1",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt moc chau so 1 son la"
	},
	{
		"id": "vn-school-2710",
		"name": "THPT Mộc Châu số 2",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt moc chau so 2 son la"
	},
	{
		"id": "vn-school-2711",
		"name": "THCS Mộc Châu",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs moc chau son la"
	},
	{
		"id": "vn-school-2712",
		"name": "Tiểu học Mộc Châu 1",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc moc chau 1 son la"
	},
	{
		"id": "vn-school-2713",
		"name": "THPT Mai Sơn số 1",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mai son so 1 son la"
	},
	{
		"id": "vn-school-2714",
		"name": "THPT Mai Sơn số 2",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mai son so 2 son la"
	},
	{
		"id": "vn-school-2715",
		"name": "THCS Mai Sơn",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs mai son son la"
	},
	{
		"id": "vn-school-2716",
		"name": "Tiểu học Mai Sơn 1",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc mai son 1 son la"
	},
	{
		"id": "vn-school-2717",
		"name": "THPT Phù Yên số 1",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu yen so 1 son la"
	},
	{
		"id": "vn-school-2718",
		"name": "THPT Phù Yên số 2",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu yen so 2 son la"
	},
	{
		"id": "vn-school-2719",
		"name": "THCS Phù Yên",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu yen son la"
	},
	{
		"id": "vn-school-2720",
		"name": "Tiểu học Phù Yên 1",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu yen 1 son la"
	},
	{
		"id": "vn-school-2721",
		"name": "THPT Quỳnh Nhai số 1",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quynh nhai so 1 son la"
	},
	{
		"id": "vn-school-2722",
		"name": "THPT Quỳnh Nhai số 2",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quynh nhai so 2 son la"
	},
	{
		"id": "vn-school-2723",
		"name": "THCS Quỳnh Nhai",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs quynh nhai son la"
	},
	{
		"id": "vn-school-2724",
		"name": "Tiểu học Quỳnh Nhai 1",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc quynh nhai 1 son la"
	},
	{
		"id": "vn-school-2725",
		"name": "THPT Sông Mã số 1",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt song ma so 1 son la"
	},
	{
		"id": "vn-school-2726",
		"name": "THPT Sông Mã số 2",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt song ma so 2 son la"
	},
	{
		"id": "vn-school-2727",
		"name": "THCS Sông Mã",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs song ma son la"
	},
	{
		"id": "vn-school-2728",
		"name": "Tiểu học Sông Mã 1",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc song ma 1 son la"
	},
	{
		"id": "vn-school-2729",
		"name": "THPT Sốp Cộp số 1",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt sop cop so 1 son la"
	},
	{
		"id": "vn-school-2730",
		"name": "THPT Sốp Cộp số 2",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt sop cop so 2 son la"
	},
	{
		"id": "vn-school-2731",
		"name": "THCS Sốp Cộp",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs sop cop son la"
	},
	{
		"id": "vn-school-2732",
		"name": "Tiểu học Sốp Cộp 1",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc sop cop 1 son la"
	},
	{
		"id": "vn-school-2733",
		"name": "THPT Thuận Châu số 1",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuan chau so 1 son la"
	},
	{
		"id": "vn-school-2734",
		"name": "THPT Thuận Châu số 2",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thuan chau so 2 son la"
	},
	{
		"id": "vn-school-2735",
		"name": "THCS Thuận Châu",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thuan chau son la"
	},
	{
		"id": "vn-school-2736",
		"name": "Tiểu học Thuận Châu 1",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thuan chau 1 son la"
	},
	{
		"id": "vn-school-2737",
		"name": "THPT Vân Hồ số 1",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van ho so 1 son la"
	},
	{
		"id": "vn-school-2738",
		"name": "THPT Vân Hồ số 2",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van ho so 2 son la"
	},
	{
		"id": "vn-school-2739",
		"name": "THCS Vân Hồ",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs van ho son la"
	},
	{
		"id": "vn-school-2740",
		"name": "Tiểu học Vân Hồ 1",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc van ho 1 son la"
	},
	{
		"id": "vn-school-2741",
		"name": "THPT Yên Châu số 1",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen chau so 1 son la"
	},
	{
		"id": "vn-school-2742",
		"name": "THPT Yên Châu số 2",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen chau so 2 son la"
	},
	{
		"id": "vn-school-2743",
		"name": "THCS Yên Châu",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs yen chau son la"
	},
	{
		"id": "vn-school-2744",
		"name": "Tiểu học Yên Châu 1",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc yen chau 1 son la"
	},
	{
		"id": "vn-school-2745",
		"name": "THPT Bắc Yên số 1",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac yen so 1 son la"
	},
	{
		"id": "vn-school-2746",
		"name": "THPT Bắc Yên số 2",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt bac yen so 2 son la"
	},
	{
		"id": "vn-school-2747",
		"name": "THCS Bắc Yên",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs bac yen son la"
	},
	{
		"id": "vn-school-2748",
		"name": "Tiểu học Bắc Yên 1",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc bac yen 1 son la"
	},
	{
		"id": "vn-school-2749",
		"name": "THPT Mường La số 1",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong la so 1 son la"
	},
	{
		"id": "vn-school-2750",
		"name": "THPT Mường La số 2",
		"province": "Sơn La",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt muong la so 2 son la"
	},
	{
		"id": "vn-school-2751",
		"name": "THCS Mường La",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs muong la son la"
	},
	{
		"id": "vn-school-2752",
		"name": "Tiểu học Mường La 1",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc muong la 1 son la"
	},
	{
		"id": "vn-school-2753",
		"name": "THCS Trọng điểm TP. Sơn La",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp son la son la"
	},
	{
		"id": "vn-school-2754",
		"name": "THCS Lê Quý Đôn - TP. Sơn La",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp son la son la"
	},
	{
		"id": "vn-school-2755",
		"name": "THCS Nguyễn Du - TP. Sơn La",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp son la son la"
	},
	{
		"id": "vn-school-2756",
		"name": "THCS Trần Phú - TP. Sơn La",
		"province": "Sơn La",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp son la son la"
	},
	{
		"id": "vn-school-2757",
		"name": "Tiểu học Kim Đồng - TP. Sơn La",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp son la son la"
	},
	{
		"id": "vn-school-2758",
		"name": "Tiểu học Lê Văn Tám - TP. Sơn La",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp son la son la"
	},
	{
		"id": "vn-school-2759",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Sơn La",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp son la son la"
	},
	{
		"id": "vn-school-2760",
		"name": "Tiểu học Trần Quốc Toản - TP. Sơn La",
		"province": "Sơn La",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp son la son la"
	},
	{
		"id": "vn-school-2761",
		"name": "Phổ thông Liên cấp IGC Tây Ninh",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap igc tay ninh tay ninh lien cap k12"
	},
	{
		"id": "vn-school-2762",
		"name": "THCS & THPT Chu Văn An - TP. Tây Ninh",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp tay ninh tay ninh lien cap k12"
	},
	{
		"id": "vn-school-2763",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Tây Ninh",
		"province": "Tây Ninh",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp tay ninh tay ninh lien cap k12"
	},
	{
		"id": "vn-school-2764",
		"name": "THPT Chuyên Hoàng Lê Kha",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen hoang le kha tay ninh"
	},
	{
		"id": "vn-school-2765",
		"name": "THPT TP. Tây Ninh",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp tay ninh tay ninh"
	},
	{
		"id": "vn-school-2766",
		"name": "THPT Dân tộc Nội trú Tây Ninh",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru tay ninh tay ninh"
	},
	{
		"id": "vn-school-2767",
		"name": "THPT Nguyễn Trãi - TP. Tây Ninh",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp tay ninh tay ninh"
	},
	{
		"id": "vn-school-2768",
		"name": "THPT Trần Hưng Đạo - TP. Tây Ninh",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp tay ninh tay ninh"
	},
	{
		"id": "vn-school-2769",
		"name": "THPT Hòa Thành số 1",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoa thanh so 1 tay ninh"
	},
	{
		"id": "vn-school-2770",
		"name": "THPT Hòa Thành số 2",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hoa thanh so 2 tay ninh"
	},
	{
		"id": "vn-school-2771",
		"name": "THCS Hòa Thành",
		"province": "Tây Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hoa thanh tay ninh"
	},
	{
		"id": "vn-school-2772",
		"name": "Tiểu học Hòa Thành 1",
		"province": "Tây Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hoa thanh 1 tay ninh"
	},
	{
		"id": "vn-school-2773",
		"name": "THPT Trảng Bàng số 1",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trang bang so 1 tay ninh"
	},
	{
		"id": "vn-school-2774",
		"name": "THPT Trảng Bàng số 2",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt trang bang so 2 tay ninh"
	},
	{
		"id": "vn-school-2775",
		"name": "THCS Trảng Bàng",
		"province": "Tây Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trang bang tay ninh"
	},
	{
		"id": "vn-school-2776",
		"name": "Tiểu học Trảng Bàng 1",
		"province": "Tây Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc trang bang 1 tay ninh"
	},
	{
		"id": "vn-school-2777",
		"name": "THPT Bến Cầu số 1",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ben cau so 1 tay ninh"
	},
	{
		"id": "vn-school-2778",
		"name": "THPT Bến Cầu số 2",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ben cau so 2 tay ninh"
	},
	{
		"id": "vn-school-2779",
		"name": "THCS Bến Cầu",
		"province": "Tây Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ben cau tay ninh"
	},
	{
		"id": "vn-school-2780",
		"name": "Tiểu học Bến Cầu 1",
		"province": "Tây Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ben cau 1 tay ninh"
	},
	{
		"id": "vn-school-2781",
		"name": "THPT Châu Thành số 1",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 1 tay ninh"
	},
	{
		"id": "vn-school-2782",
		"name": "THPT Châu Thành số 2",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 2 tay ninh"
	},
	{
		"id": "vn-school-2783",
		"name": "THCS Châu Thành",
		"province": "Tây Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chau thanh tay ninh"
	},
	{
		"id": "vn-school-2784",
		"name": "Tiểu học Châu Thành 1",
		"province": "Tây Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chau thanh 1 tay ninh"
	},
	{
		"id": "vn-school-2785",
		"name": "THPT Dương Minh Châu số 1",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duong minh chau so 1 tay ninh"
	},
	{
		"id": "vn-school-2786",
		"name": "THPT Dương Minh Châu số 2",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duong minh chau so 2 tay ninh"
	},
	{
		"id": "vn-school-2787",
		"name": "THCS Dương Minh Châu",
		"province": "Tây Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs duong minh chau tay ninh"
	},
	{
		"id": "vn-school-2788",
		"name": "Tiểu học Dương Minh Châu 1",
		"province": "Tây Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc duong minh chau 1 tay ninh"
	},
	{
		"id": "vn-school-2789",
		"name": "THPT Gò Dầu số 1",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt go dau so 1 tay ninh"
	},
	{
		"id": "vn-school-2790",
		"name": "THPT Gò Dầu số 2",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt go dau so 2 tay ninh"
	},
	{
		"id": "vn-school-2791",
		"name": "THCS Gò Dầu",
		"province": "Tây Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs go dau tay ninh"
	},
	{
		"id": "vn-school-2792",
		"name": "Tiểu học Gò Dầu 1",
		"province": "Tây Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc go dau 1 tay ninh"
	},
	{
		"id": "vn-school-2793",
		"name": "THPT Tân Biên số 1",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan bien so 1 tay ninh"
	},
	{
		"id": "vn-school-2794",
		"name": "THPT Tân Biên số 2",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan bien so 2 tay ninh"
	},
	{
		"id": "vn-school-2795",
		"name": "THCS Tân Biên",
		"province": "Tây Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan bien tay ninh"
	},
	{
		"id": "vn-school-2796",
		"name": "Tiểu học Tân Biên 1",
		"province": "Tây Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan bien 1 tay ninh"
	},
	{
		"id": "vn-school-2797",
		"name": "THPT Tân Châu số 1",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan chau so 1 tay ninh"
	},
	{
		"id": "vn-school-2798",
		"name": "THPT Tân Châu số 2",
		"province": "Tây Ninh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan chau so 2 tay ninh"
	},
	{
		"id": "vn-school-2799",
		"name": "THCS Tân Châu",
		"province": "Tây Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan chau tay ninh"
	},
	{
		"id": "vn-school-2800",
		"name": "Tiểu học Tân Châu 1",
		"province": "Tây Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan chau 1 tay ninh"
	},
	{
		"id": "vn-school-2801",
		"name": "THCS Trọng điểm TP. Tây Ninh",
		"province": "Tây Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp tay ninh tay ninh"
	},
	{
		"id": "vn-school-2802",
		"name": "THCS Lê Quý Đôn - TP. Tây Ninh",
		"province": "Tây Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp tay ninh tay ninh"
	},
	{
		"id": "vn-school-2803",
		"name": "THCS Nguyễn Du - TP. Tây Ninh",
		"province": "Tây Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp tay ninh tay ninh"
	},
	{
		"id": "vn-school-2804",
		"name": "THCS Trần Phú - TP. Tây Ninh",
		"province": "Tây Ninh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp tay ninh tay ninh"
	},
	{
		"id": "vn-school-2805",
		"name": "Tiểu học Kim Đồng - TP. Tây Ninh",
		"province": "Tây Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp tay ninh tay ninh"
	},
	{
		"id": "vn-school-2806",
		"name": "Tiểu học Lê Văn Tám - TP. Tây Ninh",
		"province": "Tây Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp tay ninh tay ninh"
	},
	{
		"id": "vn-school-2807",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Tây Ninh",
		"province": "Tây Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp tay ninh tay ninh"
	},
	{
		"id": "vn-school-2808",
		"name": "Tiểu học Trần Quốc Toản - TP. Tây Ninh",
		"province": "Tây Ninh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp tay ninh tay ninh"
	},
	{
		"id": "vn-school-2809",
		"name": "Phổ thông Liên cấp Marie Curie Thái Bình",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap marie curie thai binh thai binh lien cap k12"
	},
	{
		"id": "vn-school-2810",
		"name": "Phổ thông Liên cấp Quất Lâm",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quat lam thai binh lien cap k12"
	},
	{
		"id": "vn-school-2811",
		"name": "THCS & THPT Chu Văn An - TP. Thái Bình",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp thai binh thai binh lien cap k12"
	},
	{
		"id": "vn-school-2812",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Thái Bình",
		"province": "Thái Bình",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp thai binh thai binh lien cap k12"
	},
	{
		"id": "vn-school-2813",
		"name": "THPT Chuyên Thái Bình",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen thai binh thai binh"
	},
	{
		"id": "vn-school-2814",
		"name": "THPT TP. Thái Bình",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp thai binh thai binh"
	},
	{
		"id": "vn-school-2815",
		"name": "THPT Dân tộc Nội trú Thái Bình",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru thai binh thai binh"
	},
	{
		"id": "vn-school-2816",
		"name": "THPT Nguyễn Trãi - TP. Thái Bình",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp thai binh thai binh"
	},
	{
		"id": "vn-school-2817",
		"name": "THPT Trần Hưng Đạo - TP. Thái Bình",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp thai binh thai binh"
	},
	{
		"id": "vn-school-2818",
		"name": "THPT Đông Hưng số 1",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong hung so 1 thai binh"
	},
	{
		"id": "vn-school-2819",
		"name": "THPT Đông Hưng số 2",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong hung so 2 thai binh"
	},
	{
		"id": "vn-school-2820",
		"name": "THCS Đông Hưng",
		"province": "Thái Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dong hung thai binh"
	},
	{
		"id": "vn-school-2821",
		"name": "Tiểu học Đông Hưng 1",
		"province": "Thái Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dong hung 1 thai binh"
	},
	{
		"id": "vn-school-2822",
		"name": "THPT Hưng Hà số 1",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hung ha so 1 thai binh"
	},
	{
		"id": "vn-school-2823",
		"name": "THPT Hưng Hà số 2",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt hung ha so 2 thai binh"
	},
	{
		"id": "vn-school-2824",
		"name": "THCS Hưng Hà",
		"province": "Thái Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs hung ha thai binh"
	},
	{
		"id": "vn-school-2825",
		"name": "Tiểu học Hưng Hà 1",
		"province": "Thái Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc hung ha 1 thai binh"
	},
	{
		"id": "vn-school-2826",
		"name": "THPT Kiến Xương số 1",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kien xuong so 1 thai binh"
	},
	{
		"id": "vn-school-2827",
		"name": "THPT Kiến Xương số 2",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt kien xuong so 2 thai binh"
	},
	{
		"id": "vn-school-2828",
		"name": "THCS Kiến Xương",
		"province": "Thái Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs kien xuong thai binh"
	},
	{
		"id": "vn-school-2829",
		"name": "Tiểu học Kiến Xương 1",
		"province": "Thái Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kien xuong 1 thai binh"
	},
	{
		"id": "vn-school-2830",
		"name": "THPT Quỳnh Phụ số 1",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quynh phu so 1 thai binh"
	},
	{
		"id": "vn-school-2831",
		"name": "THPT Quỳnh Phụ số 2",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt quynh phu so 2 thai binh"
	},
	{
		"id": "vn-school-2832",
		"name": "THCS Quỳnh Phụ",
		"province": "Thái Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs quynh phu thai binh"
	},
	{
		"id": "vn-school-2833",
		"name": "Tiểu học Quỳnh Phụ 1",
		"province": "Thái Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc quynh phu 1 thai binh"
	},
	{
		"id": "vn-school-2834",
		"name": "THPT Thái Thụy số 1",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thai thuy so 1 thai binh"
	},
	{
		"id": "vn-school-2835",
		"name": "THPT Thái Thụy số 2",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt thai thuy so 2 thai binh"
	},
	{
		"id": "vn-school-2836",
		"name": "THCS Thái Thụy",
		"province": "Thái Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs thai thuy thai binh"
	},
	{
		"id": "vn-school-2837",
		"name": "Tiểu học Thái Thụy 1",
		"province": "Thái Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc thai thuy 1 thai binh"
	},
	{
		"id": "vn-school-2838",
		"name": "THPT Tiền Hải số 1",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tien hai so 1 thai binh"
	},
	{
		"id": "vn-school-2839",
		"name": "THPT Tiền Hải số 2",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tien hai so 2 thai binh"
	},
	{
		"id": "vn-school-2840",
		"name": "THCS Tiền Hải",
		"province": "Thái Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tien hai thai binh"
	},
	{
		"id": "vn-school-2841",
		"name": "Tiểu học Tiền Hải 1",
		"province": "Thái Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tien hai 1 thai binh"
	},
	{
		"id": "vn-school-2842",
		"name": "THPT Vũ Thư số 1",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vu thu so 1 thai binh"
	},
	{
		"id": "vn-school-2843",
		"name": "THPT Vũ Thư số 2",
		"province": "Thái Bình",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vu thu so 2 thai binh"
	},
	{
		"id": "vn-school-2844",
		"name": "THCS Vũ Thư",
		"province": "Thái Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vu thu thai binh"
	},
	{
		"id": "vn-school-2845",
		"name": "Tiểu học Vũ Thư 1",
		"province": "Thái Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vu thu 1 thai binh"
	},
	{
		"id": "vn-school-2846",
		"name": "THCS Trọng điểm TP. Thái Bình",
		"province": "Thái Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp thai binh thai binh"
	},
	{
		"id": "vn-school-2847",
		"name": "THCS Lê Quý Đôn - TP. Thái Bình",
		"province": "Thái Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp thai binh thai binh"
	},
	{
		"id": "vn-school-2848",
		"name": "THCS Nguyễn Du - TP. Thái Bình",
		"province": "Thái Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp thai binh thai binh"
	},
	{
		"id": "vn-school-2849",
		"name": "THCS Trần Phú - TP. Thái Bình",
		"province": "Thái Bình",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp thai binh thai binh"
	},
	{
		"id": "vn-school-2850",
		"name": "Tiểu học Kim Đồng - TP. Thái Bình",
		"province": "Thái Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp thai binh thai binh"
	},
	{
		"id": "vn-school-2851",
		"name": "Tiểu học Lê Văn Tám - TP. Thái Bình",
		"province": "Thái Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp thai binh thai binh"
	},
	{
		"id": "vn-school-2852",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Thái Bình",
		"province": "Thái Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp thai binh thai binh"
	},
	{
		"id": "vn-school-2853",
		"name": "Tiểu học Trần Quốc Toản - TP. Thái Bình",
		"province": "Thái Bình",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp thai binh thai binh"
	},
	{
		"id": "vn-school-2854",
		"name": "Phổ thông Liên cấp Iris School Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap iris school thai nguyen thai nguyen lien cap k12"
	},
	{
		"id": "vn-school-2855",
		"name": "Phổ thông Liên cấp Vùng cao Việt Bắc",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap vung cao viet bac thai nguyen lien cap k12"
	},
	{
		"id": "vn-school-2856",
		"name": "THCS & THPT Chu Văn An - TP. Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp thai nguyen thai nguyen lien cap k12"
	},
	{
		"id": "vn-school-2857",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp thai nguyen thai nguyen lien cap k12"
	},
	{
		"id": "vn-school-2858",
		"name": "THPT Chuyên Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen thai nguyen thai nguyen"
	},
	{
		"id": "vn-school-2859",
		"name": "THPT TP. Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp thai nguyen thai nguyen"
	},
	{
		"id": "vn-school-2860",
		"name": "THPT Dân tộc Nội trú Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru thai nguyen thai nguyen"
	},
	{
		"id": "vn-school-2861",
		"name": "THPT Nguyễn Trãi - TP. Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp thai nguyen thai nguyen"
	},
	{
		"id": "vn-school-2862",
		"name": "THPT Trần Hưng Đạo - TP. Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp thai nguyen thai nguyen"
	},
	{
		"id": "vn-school-2863",
		"name": "THPT Sông Công số 1",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt song cong so 1 thai nguyen"
	},
	{
		"id": "vn-school-2864",
		"name": "THPT Sông Công số 2",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt song cong so 2 thai nguyen"
	},
	{
		"id": "vn-school-2865",
		"name": "THCS Sông Công",
		"province": "Thái Nguyên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs song cong thai nguyen"
	},
	{
		"id": "vn-school-2866",
		"name": "Tiểu học Sông Công 1",
		"province": "Thái Nguyên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc song cong 1 thai nguyen"
	},
	{
		"id": "vn-school-2867",
		"name": "THPT Phổ Yên số 1",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt pho yen so 1 thai nguyen"
	},
	{
		"id": "vn-school-2868",
		"name": "THPT Phổ Yên số 2",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt pho yen so 2 thai nguyen"
	},
	{
		"id": "vn-school-2869",
		"name": "THCS Phổ Yên",
		"province": "Thái Nguyên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs pho yen thai nguyen"
	},
	{
		"id": "vn-school-2870",
		"name": "Tiểu học Phổ Yên 1",
		"province": "Thái Nguyên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc pho yen 1 thai nguyen"
	},
	{
		"id": "vn-school-2871",
		"name": "THPT Đại Từ số 1",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dai tu so 1 thai nguyen"
	},
	{
		"id": "vn-school-2872",
		"name": "THPT Đại Từ số 2",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dai tu so 2 thai nguyen"
	},
	{
		"id": "vn-school-2873",
		"name": "THCS Đại Từ",
		"province": "Thái Nguyên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dai tu thai nguyen"
	},
	{
		"id": "vn-school-2874",
		"name": "Tiểu học Đại Từ 1",
		"province": "Thái Nguyên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dai tu 1 thai nguyen"
	},
	{
		"id": "vn-school-2875",
		"name": "THPT Định Hóa số 1",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dinh hoa so 1 thai nguyen"
	},
	{
		"id": "vn-school-2876",
		"name": "THPT Định Hóa số 2",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dinh hoa so 2 thai nguyen"
	},
	{
		"id": "vn-school-2877",
		"name": "THCS Định Hóa",
		"province": "Thái Nguyên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dinh hoa thai nguyen"
	},
	{
		"id": "vn-school-2878",
		"name": "Tiểu học Định Hóa 1",
		"province": "Thái Nguyên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dinh hoa 1 thai nguyen"
	},
	{
		"id": "vn-school-2879",
		"name": "THPT Đồng Hỷ số 1",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong hy so 1 thai nguyen"
	},
	{
		"id": "vn-school-2880",
		"name": "THPT Đồng Hỷ số 2",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dong hy so 2 thai nguyen"
	},
	{
		"id": "vn-school-2881",
		"name": "THCS Đồng Hỷ",
		"province": "Thái Nguyên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs dong hy thai nguyen"
	},
	{
		"id": "vn-school-2882",
		"name": "Tiểu học Đồng Hỷ 1",
		"province": "Thái Nguyên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc dong hy 1 thai nguyen"
	},
	{
		"id": "vn-school-2883",
		"name": "THPT Phú Bình số 1",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu binh so 1 thai nguyen"
	},
	{
		"id": "vn-school-2884",
		"name": "THPT Phú Bình số 2",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu binh so 2 thai nguyen"
	},
	{
		"id": "vn-school-2885",
		"name": "THCS Phú Bình",
		"province": "Thái Nguyên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu binh thai nguyen"
	},
	{
		"id": "vn-school-2886",
		"name": "Tiểu học Phú Bình 1",
		"province": "Thái Nguyên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu binh 1 thai nguyen"
	},
	{
		"id": "vn-school-2887",
		"name": "THPT Phú Lương số 1",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu luong so 1 thai nguyen"
	},
	{
		"id": "vn-school-2888",
		"name": "THPT Phú Lương số 2",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phu luong so 2 thai nguyen"
	},
	{
		"id": "vn-school-2889",
		"name": "THCS Phú Lương",
		"province": "Thái Nguyên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phu luong thai nguyen"
	},
	{
		"id": "vn-school-2890",
		"name": "Tiểu học Phú Lương 1",
		"province": "Thái Nguyên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phu luong 1 thai nguyen"
	},
	{
		"id": "vn-school-2891",
		"name": "THPT Võ Nhai số 1",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vo nhai so 1 thai nguyen"
	},
	{
		"id": "vn-school-2892",
		"name": "THPT Võ Nhai số 2",
		"province": "Thái Nguyên",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vo nhai so 2 thai nguyen"
	},
	{
		"id": "vn-school-2893",
		"name": "THCS Võ Nhai",
		"province": "Thái Nguyên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vo nhai thai nguyen"
	},
	{
		"id": "vn-school-2894",
		"name": "Tiểu học Võ Nhai 1",
		"province": "Thái Nguyên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vo nhai 1 thai nguyen"
	},
	{
		"id": "vn-school-2895",
		"name": "THCS Trọng điểm TP. Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp thai nguyen thai nguyen"
	},
	{
		"id": "vn-school-2896",
		"name": "THCS Lê Quý Đôn - TP. Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp thai nguyen thai nguyen"
	},
	{
		"id": "vn-school-2897",
		"name": "THCS Nguyễn Du - TP. Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp thai nguyen thai nguyen"
	},
	{
		"id": "vn-school-2898",
		"name": "THCS Trần Phú - TP. Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp thai nguyen thai nguyen"
	},
	{
		"id": "vn-school-2899",
		"name": "Tiểu học Kim Đồng - TP. Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp thai nguyen thai nguyen"
	},
	{
		"id": "vn-school-2900",
		"name": "Tiểu học Lê Văn Tám - TP. Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp thai nguyen thai nguyen"
	},
	{
		"id": "vn-school-2901",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp thai nguyen thai nguyen"
	},
	{
		"id": "vn-school-2902",
		"name": "Tiểu học Trần Quốc Toản - TP. Thái Nguyên",
		"province": "Thái Nguyên",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp thai nguyen thai nguyen"
	},
	{
		"id": "vn-school-2903",
		"name": "Phổ thông Liên cấp Quốc tế Thủ Khoa Huân - Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te thu khoa huan - my tho tien giang lien cap k12"
	},
	{
		"id": "vn-school-2904",
		"name": "THCS & THPT Chu Văn An - Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - my tho tien giang lien cap k12"
	},
	{
		"id": "vn-school-2905",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - my tho tien giang lien cap k12"
	},
	{
		"id": "vn-school-2906",
		"name": "THPT Chuyên Tiền Giang",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen tien giang tien giang"
	},
	{
		"id": "vn-school-2907",
		"name": "THPT Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt my tho tien giang"
	},
	{
		"id": "vn-school-2908",
		"name": "THPT Dân tộc Nội trú Tiền Giang",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru tien giang tien giang"
	},
	{
		"id": "vn-school-2909",
		"name": "THPT Nguyễn Trãi - Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - my tho tien giang"
	},
	{
		"id": "vn-school-2910",
		"name": "THPT Trần Hưng Đạo - Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - my tho tien giang"
	},
	{
		"id": "vn-school-2911",
		"name": "THPT Gò Công số 1",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt go cong so 1 tien giang"
	},
	{
		"id": "vn-school-2912",
		"name": "THPT Gò Công số 2",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt go cong so 2 tien giang"
	},
	{
		"id": "vn-school-2913",
		"name": "THCS Gò Công",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs go cong tien giang"
	},
	{
		"id": "vn-school-2914",
		"name": "Tiểu học Gò Công 1",
		"province": "Tiền Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc go cong 1 tien giang"
	},
	{
		"id": "vn-school-2915",
		"name": "THPT Cai Lậy số 1",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cai lay so 1 tien giang"
	},
	{
		"id": "vn-school-2916",
		"name": "THPT Cai Lậy số 2",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cai lay so 2 tien giang"
	},
	{
		"id": "vn-school-2917",
		"name": "THCS Cai Lậy",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cai lay tien giang"
	},
	{
		"id": "vn-school-2918",
		"name": "Tiểu học Cai Lậy 1",
		"province": "Tiền Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cai lay 1 tien giang"
	},
	{
		"id": "vn-school-2919",
		"name": "THPT Cái Bè số 1",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cai be so 1 tien giang"
	},
	{
		"id": "vn-school-2920",
		"name": "THPT Cái Bè số 2",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cai be so 2 tien giang"
	},
	{
		"id": "vn-school-2921",
		"name": "THCS Cái Bè",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cai be tien giang"
	},
	{
		"id": "vn-school-2922",
		"name": "Tiểu học Cái Bè 1",
		"province": "Tiền Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cai be 1 tien giang"
	},
	{
		"id": "vn-school-2923",
		"name": "THPT Châu Thành số 1",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 1 tien giang"
	},
	{
		"id": "vn-school-2924",
		"name": "THPT Châu Thành số 2",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 2 tien giang"
	},
	{
		"id": "vn-school-2925",
		"name": "THCS Châu Thành",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chau thanh tien giang"
	},
	{
		"id": "vn-school-2926",
		"name": "Tiểu học Châu Thành 1",
		"province": "Tiền Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chau thanh 1 tien giang"
	},
	{
		"id": "vn-school-2927",
		"name": "THPT Chợ Gạo số 1",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cho gao so 1 tien giang"
	},
	{
		"id": "vn-school-2928",
		"name": "THPT Chợ Gạo số 2",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cho gao so 2 tien giang"
	},
	{
		"id": "vn-school-2929",
		"name": "THCS Chợ Gạo",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cho gao tien giang"
	},
	{
		"id": "vn-school-2930",
		"name": "Tiểu học Chợ Gạo 1",
		"province": "Tiền Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cho gao 1 tien giang"
	},
	{
		"id": "vn-school-2931",
		"name": "THPT Gò Công Đông số 1",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt go cong dong so 1 tien giang"
	},
	{
		"id": "vn-school-2932",
		"name": "THPT Gò Công Đông số 2",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt go cong dong so 2 tien giang"
	},
	{
		"id": "vn-school-2933",
		"name": "THCS Gò Công Đông",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs go cong dong tien giang"
	},
	{
		"id": "vn-school-2934",
		"name": "Tiểu học Gò Công Đông 1",
		"province": "Tiền Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc go cong dong 1 tien giang"
	},
	{
		"id": "vn-school-2935",
		"name": "THPT Gò Công Tây số 1",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt go cong tay so 1 tien giang"
	},
	{
		"id": "vn-school-2936",
		"name": "THPT Gò Công Tây số 2",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt go cong tay so 2 tien giang"
	},
	{
		"id": "vn-school-2937",
		"name": "THCS Gò Công Tây",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs go cong tay tien giang"
	},
	{
		"id": "vn-school-2938",
		"name": "Tiểu học Gò Công Tây 1",
		"province": "Tiền Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc go cong tay 1 tien giang"
	},
	{
		"id": "vn-school-2939",
		"name": "THPT Tân Phú Đông số 1",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan phu dong so 1 tien giang"
	},
	{
		"id": "vn-school-2940",
		"name": "THPT Tân Phú Đông số 2",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan phu dong so 2 tien giang"
	},
	{
		"id": "vn-school-2941",
		"name": "THCS Tân Phú Đông",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan phu dong tien giang"
	},
	{
		"id": "vn-school-2942",
		"name": "Tiểu học Tân Phú Đông 1",
		"province": "Tiền Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan phu dong 1 tien giang"
	},
	{
		"id": "vn-school-2943",
		"name": "THPT Tân Phước số 1",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan phuoc so 1 tien giang"
	},
	{
		"id": "vn-school-2944",
		"name": "THPT Tân Phước số 2",
		"province": "Tiền Giang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tan phuoc so 2 tien giang"
	},
	{
		"id": "vn-school-2945",
		"name": "THCS Tân Phước",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tan phuoc tien giang"
	},
	{
		"id": "vn-school-2946",
		"name": "Tiểu học Tân Phước 1",
		"province": "Tiền Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tan phuoc 1 tien giang"
	},
	{
		"id": "vn-school-2947",
		"name": "THCS Trọng điểm Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem my tho tien giang"
	},
	{
		"id": "vn-school-2948",
		"name": "THCS Lê Quý Đôn - Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - my tho tien giang"
	},
	{
		"id": "vn-school-2949",
		"name": "THCS Nguyễn Du - Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - my tho tien giang"
	},
	{
		"id": "vn-school-2950",
		"name": "THCS Trần Phú - Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - my tho tien giang"
	},
	{
		"id": "vn-school-2951",
		"name": "Tiểu học Kim Đồng - Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - my tho tien giang"
	},
	{
		"id": "vn-school-2952",
		"name": "Tiểu học Lê Văn Tám - Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - my tho tien giang"
	},
	{
		"id": "vn-school-2953",
		"name": "Tiểu học Nguyễn Văn Trỗi - Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - my tho tien giang"
	},
	{
		"id": "vn-school-2954",
		"name": "Tiểu học Trần Quốc Toản - Mỹ Tho",
		"province": "Tiền Giang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - my tho tien giang"
	},
	{
		"id": "vn-school-2955",
		"name": "Phổ thông Liên cấp Thực hành Sư phạm Trà Vinh",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap thuc hanh su pham tra vinh tra vinh lien cap k12"
	},
	{
		"id": "vn-school-2956",
		"name": "THCS & THPT Chu Văn An - TP. Trà Vinh",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp tra vinh tra vinh lien cap k12"
	},
	{
		"id": "vn-school-2957",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Trà Vinh",
		"province": "Trà Vinh",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp tra vinh tra vinh lien cap k12"
	},
	{
		"id": "vn-school-2958",
		"name": "THPT Chuyên Nguyễn Thiện Thành",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen nguyen thien thanh tra vinh"
	},
	{
		"id": "vn-school-2959",
		"name": "THPT TP. Trà Vinh",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp tra vinh tra vinh"
	},
	{
		"id": "vn-school-2960",
		"name": "THPT Dân tộc Nội trú Trà Vinh",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru tra vinh tra vinh"
	},
	{
		"id": "vn-school-2961",
		"name": "THPT Nguyễn Trãi - TP. Trà Vinh",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp tra vinh tra vinh"
	},
	{
		"id": "vn-school-2962",
		"name": "THPT Trần Hưng Đạo - TP. Trà Vinh",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp tra vinh tra vinh"
	},
	{
		"id": "vn-school-2963",
		"name": "THPT Duyên Hải số 1",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duyen hai so 1 tra vinh"
	},
	{
		"id": "vn-school-2964",
		"name": "THPT Duyên Hải số 2",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt duyen hai so 2 tra vinh"
	},
	{
		"id": "vn-school-2965",
		"name": "THCS Duyên Hải",
		"province": "Trà Vinh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs duyen hai tra vinh"
	},
	{
		"id": "vn-school-2966",
		"name": "Tiểu học Duyên Hải 1",
		"province": "Trà Vinh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc duyen hai 1 tra vinh"
	},
	{
		"id": "vn-school-2967",
		"name": "THPT Càng Long số 1",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cang long so 1 tra vinh"
	},
	{
		"id": "vn-school-2968",
		"name": "THPT Càng Long số 2",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cang long so 2 tra vinh"
	},
	{
		"id": "vn-school-2969",
		"name": "THCS Càng Long",
		"province": "Trà Vinh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cang long tra vinh"
	},
	{
		"id": "vn-school-2970",
		"name": "Tiểu học Càng Long 1",
		"province": "Trà Vinh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cang long 1 tra vinh"
	},
	{
		"id": "vn-school-2971",
		"name": "THPT Cầu Kè số 1",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cau ke so 1 tra vinh"
	},
	{
		"id": "vn-school-2972",
		"name": "THPT Cầu Kè số 2",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cau ke so 2 tra vinh"
	},
	{
		"id": "vn-school-2973",
		"name": "THCS Cầu Kè",
		"province": "Trà Vinh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cau ke tra vinh"
	},
	{
		"id": "vn-school-2974",
		"name": "Tiểu học Cầu Kè 1",
		"province": "Trà Vinh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cau ke 1 tra vinh"
	},
	{
		"id": "vn-school-2975",
		"name": "THPT Cầu Ngang số 1",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cau ngang so 1 tra vinh"
	},
	{
		"id": "vn-school-2976",
		"name": "THPT Cầu Ngang số 2",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt cau ngang so 2 tra vinh"
	},
	{
		"id": "vn-school-2977",
		"name": "THCS Cầu Ngang",
		"province": "Trà Vinh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs cau ngang tra vinh"
	},
	{
		"id": "vn-school-2978",
		"name": "Tiểu học Cầu Ngang 1",
		"province": "Trà Vinh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc cau ngang 1 tra vinh"
	},
	{
		"id": "vn-school-2979",
		"name": "THPT Châu Thành số 1",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 1 tra vinh"
	},
	{
		"id": "vn-school-2980",
		"name": "THPT Châu Thành số 2",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chau thanh so 2 tra vinh"
	},
	{
		"id": "vn-school-2981",
		"name": "THCS Châu Thành",
		"province": "Trà Vinh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chau thanh tra vinh"
	},
	{
		"id": "vn-school-2982",
		"name": "Tiểu học Châu Thành 1",
		"province": "Trà Vinh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chau thanh 1 tra vinh"
	},
	{
		"id": "vn-school-2983",
		"name": "THPT Tiểu Cần số 1",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tieu can so 1 tra vinh"
	},
	{
		"id": "vn-school-2984",
		"name": "THPT Tiểu Cần số 2",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tieu can so 2 tra vinh"
	},
	{
		"id": "vn-school-2985",
		"name": "THCS Tiểu Cần",
		"province": "Trà Vinh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tieu can tra vinh"
	},
	{
		"id": "vn-school-2986",
		"name": "Tiểu học Tiểu Cần 1",
		"province": "Trà Vinh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tieu can 1 tra vinh"
	},
	{
		"id": "vn-school-2987",
		"name": "THPT Trà Cú số 1",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tra cu so 1 tra vinh"
	},
	{
		"id": "vn-school-2988",
		"name": "THPT Trà Cú số 2",
		"province": "Trà Vinh",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tra cu so 2 tra vinh"
	},
	{
		"id": "vn-school-2989",
		"name": "THCS Trà Cú",
		"province": "Trà Vinh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tra cu tra vinh"
	},
	{
		"id": "vn-school-2990",
		"name": "Tiểu học Trà Cú 1",
		"province": "Trà Vinh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tra cu 1 tra vinh"
	},
	{
		"id": "vn-school-2991",
		"name": "THCS Trọng điểm TP. Trà Vinh",
		"province": "Trà Vinh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp tra vinh tra vinh"
	},
	{
		"id": "vn-school-2992",
		"name": "THCS Lê Quý Đôn - TP. Trà Vinh",
		"province": "Trà Vinh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp tra vinh tra vinh"
	},
	{
		"id": "vn-school-2993",
		"name": "THCS Nguyễn Du - TP. Trà Vinh",
		"province": "Trà Vinh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp tra vinh tra vinh"
	},
	{
		"id": "vn-school-2994",
		"name": "THCS Trần Phú - TP. Trà Vinh",
		"province": "Trà Vinh",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp tra vinh tra vinh"
	},
	{
		"id": "vn-school-2995",
		"name": "Tiểu học Kim Đồng - TP. Trà Vinh",
		"province": "Trà Vinh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp tra vinh tra vinh"
	},
	{
		"id": "vn-school-2996",
		"name": "Tiểu học Lê Văn Tám - TP. Trà Vinh",
		"province": "Trà Vinh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp tra vinh tra vinh"
	},
	{
		"id": "vn-school-2997",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Trà Vinh",
		"province": "Trà Vinh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp tra vinh tra vinh"
	},
	{
		"id": "vn-school-2998",
		"name": "Tiểu học Trần Quốc Toản - TP. Trà Vinh",
		"province": "Trà Vinh",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp tra vinh tra vinh"
	},
	{
		"id": "vn-school-2999",
		"name": "Phổ thông Liên cấp Dân tộc Nội trú Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap dan toc noi tru tuyen quang tuyen quang lien cap k12"
	},
	{
		"id": "vn-school-3000",
		"name": "THCS & THPT Chu Văn An - TP. Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp tuyen quang tuyen quang lien cap k12"
	},
	{
		"id": "vn-school-3001",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp tuyen quang tuyen quang lien cap k12"
	},
	{
		"id": "vn-school-3002",
		"name": "THPT Chuyên Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen tuyen quang tuyen quang"
	},
	{
		"id": "vn-school-3003",
		"name": "THPT TP. Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp tuyen quang tuyen quang"
	},
	{
		"id": "vn-school-3004",
		"name": "THPT Dân tộc Nội trú Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru tuyen quang tuyen quang"
	},
	{
		"id": "vn-school-3005",
		"name": "THPT Nguyễn Trãi - TP. Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp tuyen quang tuyen quang"
	},
	{
		"id": "vn-school-3006",
		"name": "THPT Trần Hưng Đạo - TP. Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp tuyen quang tuyen quang"
	},
	{
		"id": "vn-school-3007",
		"name": "THPT Chiêm Hóa số 1",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chiem hoa so 1 tuyen quang"
	},
	{
		"id": "vn-school-3008",
		"name": "THPT Chiêm Hóa số 2",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chiem hoa so 2 tuyen quang"
	},
	{
		"id": "vn-school-3009",
		"name": "THCS Chiêm Hóa",
		"province": "Tuyên Quang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs chiem hoa tuyen quang"
	},
	{
		"id": "vn-school-3010",
		"name": "Tiểu học Chiêm Hóa 1",
		"province": "Tuyên Quang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc chiem hoa 1 tuyen quang"
	},
	{
		"id": "vn-school-3011",
		"name": "THPT Hàm Yên số 1",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ham yen so 1 tuyen quang"
	},
	{
		"id": "vn-school-3012",
		"name": "THPT Hàm Yên số 2",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt ham yen so 2 tuyen quang"
	},
	{
		"id": "vn-school-3013",
		"name": "THCS Hàm Yên",
		"province": "Tuyên Quang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs ham yen tuyen quang"
	},
	{
		"id": "vn-school-3014",
		"name": "Tiểu học Hàm Yên 1",
		"province": "Tuyên Quang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc ham yen 1 tuyen quang"
	},
	{
		"id": "vn-school-3015",
		"name": "THPT Lâm Bình số 1",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lam binh so 1 tuyen quang"
	},
	{
		"id": "vn-school-3016",
		"name": "THPT Lâm Bình số 2",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lam binh so 2 tuyen quang"
	},
	{
		"id": "vn-school-3017",
		"name": "THCS Lâm Bình",
		"province": "Tuyên Quang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs lam binh tuyen quang"
	},
	{
		"id": "vn-school-3018",
		"name": "Tiểu học Lâm Bình 1",
		"province": "Tuyên Quang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc lam binh 1 tuyen quang"
	},
	{
		"id": "vn-school-3019",
		"name": "THPT Na Hang số 1",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt na hang so 1 tuyen quang"
	},
	{
		"id": "vn-school-3020",
		"name": "THPT Na Hang số 2",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt na hang so 2 tuyen quang"
	},
	{
		"id": "vn-school-3021",
		"name": "THCS Na Hang",
		"province": "Tuyên Quang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs na hang tuyen quang"
	},
	{
		"id": "vn-school-3022",
		"name": "Tiểu học Na Hang 1",
		"province": "Tuyên Quang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc na hang 1 tuyen quang"
	},
	{
		"id": "vn-school-3023",
		"name": "THPT Sơn Dương số 1",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt son duong so 1 tuyen quang"
	},
	{
		"id": "vn-school-3024",
		"name": "THPT Sơn Dương số 2",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt son duong so 2 tuyen quang"
	},
	{
		"id": "vn-school-3025",
		"name": "THCS Sơn Dương",
		"province": "Tuyên Quang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs son duong tuyen quang"
	},
	{
		"id": "vn-school-3026",
		"name": "Tiểu học Sơn Dương 1",
		"province": "Tuyên Quang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc son duong 1 tuyen quang"
	},
	{
		"id": "vn-school-3027",
		"name": "THPT Yên Sơn số 1",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen son so 1 tuyen quang"
	},
	{
		"id": "vn-school-3028",
		"name": "THPT Yên Sơn số 2",
		"province": "Tuyên Quang",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen son so 2 tuyen quang"
	},
	{
		"id": "vn-school-3029",
		"name": "THCS Yên Sơn",
		"province": "Tuyên Quang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs yen son tuyen quang"
	},
	{
		"id": "vn-school-3030",
		"name": "Tiểu học Yên Sơn 1",
		"province": "Tuyên Quang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc yen son 1 tuyen quang"
	},
	{
		"id": "vn-school-3031",
		"name": "THCS Trọng điểm TP. Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp tuyen quang tuyen quang"
	},
	{
		"id": "vn-school-3032",
		"name": "THCS Lê Quý Đôn - TP. Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp tuyen quang tuyen quang"
	},
	{
		"id": "vn-school-3033",
		"name": "THCS Nguyễn Du - TP. Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp tuyen quang tuyen quang"
	},
	{
		"id": "vn-school-3034",
		"name": "THCS Trần Phú - TP. Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp tuyen quang tuyen quang"
	},
	{
		"id": "vn-school-3035",
		"name": "Tiểu học Kim Đồng - TP. Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp tuyen quang tuyen quang"
	},
	{
		"id": "vn-school-3036",
		"name": "Tiểu học Lê Văn Tám - TP. Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp tuyen quang tuyen quang"
	},
	{
		"id": "vn-school-3037",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp tuyen quang tuyen quang"
	},
	{
		"id": "vn-school-3038",
		"name": "Tiểu học Trần Quốc Toản - TP. Tuyên Quang",
		"province": "Tuyên Quang",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp tuyen quang tuyen quang"
	},
	{
		"id": "vn-school-3039",
		"name": "Phổ thông Liên cấp Thực hành Sư phạm Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap thuc hanh su pham vinh long vinh long lien cap k12"
	},
	{
		"id": "vn-school-3040",
		"name": "THCS & THPT Chu Văn An - TP. Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp vinh long vinh long lien cap k12"
	},
	{
		"id": "vn-school-3041",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp vinh long vinh long lien cap k12"
	},
	{
		"id": "vn-school-3042",
		"name": "THPT Chuyên Nguyễn Bỉnh Khiêm - Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen nguyen binh khiem - vinh long vinh long"
	},
	{
		"id": "vn-school-3043",
		"name": "THPT TP. Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp vinh long vinh long"
	},
	{
		"id": "vn-school-3044",
		"name": "THPT Dân tộc Nội trú Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru vinh long vinh long"
	},
	{
		"id": "vn-school-3045",
		"name": "THPT Nguyễn Trãi - TP. Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp vinh long vinh long"
	},
	{
		"id": "vn-school-3046",
		"name": "THPT Trần Hưng Đạo - TP. Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp vinh long vinh long"
	},
	{
		"id": "vn-school-3047",
		"name": "THPT Bình Minh số 1",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh minh so 1 vinh long"
	},
	{
		"id": "vn-school-3048",
		"name": "THPT Bình Minh số 2",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh minh so 2 vinh long"
	},
	{
		"id": "vn-school-3049",
		"name": "THCS Bình Minh",
		"province": "Vĩnh Long",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs binh minh vinh long"
	},
	{
		"id": "vn-school-3050",
		"name": "Tiểu học Bình Minh 1",
		"province": "Vĩnh Long",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc binh minh 1 vinh long"
	},
	{
		"id": "vn-school-3051",
		"name": "THPT Bình Tân số 1",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh tan so 1 vinh long"
	},
	{
		"id": "vn-school-3052",
		"name": "THPT Bình Tân số 2",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh tan so 2 vinh long"
	},
	{
		"id": "vn-school-3053",
		"name": "THCS Bình Tân",
		"province": "Vĩnh Long",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs binh tan vinh long"
	},
	{
		"id": "vn-school-3054",
		"name": "Tiểu học Bình Tân 1",
		"province": "Vĩnh Long",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc binh tan 1 vinh long"
	},
	{
		"id": "vn-school-3055",
		"name": "THPT Long Hồ số 1",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt long ho so 1 vinh long"
	},
	{
		"id": "vn-school-3056",
		"name": "THPT Long Hồ số 2",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt long ho so 2 vinh long"
	},
	{
		"id": "vn-school-3057",
		"name": "THCS Long Hồ",
		"province": "Vĩnh Long",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs long ho vinh long"
	},
	{
		"id": "vn-school-3058",
		"name": "Tiểu học Long Hồ 1",
		"province": "Vĩnh Long",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc long ho 1 vinh long"
	},
	{
		"id": "vn-school-3059",
		"name": "THPT Mang Thít số 1",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mang thit so 1 vinh long"
	},
	{
		"id": "vn-school-3060",
		"name": "THPT Mang Thít số 2",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mang thit so 2 vinh long"
	},
	{
		"id": "vn-school-3061",
		"name": "THCS Mang Thít",
		"province": "Vĩnh Long",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs mang thit vinh long"
	},
	{
		"id": "vn-school-3062",
		"name": "Tiểu học Mang Thít 1",
		"province": "Vĩnh Long",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc mang thit 1 vinh long"
	},
	{
		"id": "vn-school-3063",
		"name": "THPT Tam Bình số 1",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam binh so 1 vinh long"
	},
	{
		"id": "vn-school-3064",
		"name": "THPT Tam Bình số 2",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam binh so 2 vinh long"
	},
	{
		"id": "vn-school-3065",
		"name": "THCS Tam Bình",
		"province": "Vĩnh Long",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tam binh vinh long"
	},
	{
		"id": "vn-school-3066",
		"name": "Tiểu học Tam Bình 1",
		"province": "Vĩnh Long",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tam binh 1 vinh long"
	},
	{
		"id": "vn-school-3067",
		"name": "THPT Trà Ôn số 1",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tra on so 1 vinh long"
	},
	{
		"id": "vn-school-3068",
		"name": "THPT Trà Ôn số 2",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tra on so 2 vinh long"
	},
	{
		"id": "vn-school-3069",
		"name": "THCS Trà Ôn",
		"province": "Vĩnh Long",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tra on vinh long"
	},
	{
		"id": "vn-school-3070",
		"name": "Tiểu học Trà Ôn 1",
		"province": "Vĩnh Long",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tra on 1 vinh long"
	},
	{
		"id": "vn-school-3071",
		"name": "THPT Vũng Liêm số 1",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vung liem so 1 vinh long"
	},
	{
		"id": "vn-school-3072",
		"name": "THPT Vũng Liêm số 2",
		"province": "Vĩnh Long",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vung liem so 2 vinh long"
	},
	{
		"id": "vn-school-3073",
		"name": "THCS Vũng Liêm",
		"province": "Vĩnh Long",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vung liem vinh long"
	},
	{
		"id": "vn-school-3074",
		"name": "Tiểu học Vũng Liêm 1",
		"province": "Vĩnh Long",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vung liem 1 vinh long"
	},
	{
		"id": "vn-school-3075",
		"name": "THCS Trọng điểm TP. Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp vinh long vinh long"
	},
	{
		"id": "vn-school-3076",
		"name": "THCS Lê Quý Đôn - TP. Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp vinh long vinh long"
	},
	{
		"id": "vn-school-3077",
		"name": "THCS Nguyễn Du - TP. Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp vinh long vinh long"
	},
	{
		"id": "vn-school-3078",
		"name": "THCS Trần Phú - TP. Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp vinh long vinh long"
	},
	{
		"id": "vn-school-3079",
		"name": "Tiểu học Kim Đồng - TP. Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp vinh long vinh long"
	},
	{
		"id": "vn-school-3080",
		"name": "Tiểu học Lê Văn Tám - TP. Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp vinh long vinh long"
	},
	{
		"id": "vn-school-3081",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp vinh long vinh long"
	},
	{
		"id": "vn-school-3082",
		"name": "Tiểu học Trần Quốc Toản - TP. Vĩnh Long",
		"province": "Vĩnh Long",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp vinh long vinh long"
	},
	{
		"id": "vn-school-3083",
		"name": "Phổ thông Liên cấp Newton Vĩnh Phúc",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap newton vinh phuc vinh phuc lien cap k12"
	},
	{
		"id": "vn-school-3084",
		"name": "THCS & THPT Chu Văn An - Vĩnh Yên",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - vinh yen vinh phuc lien cap k12"
	},
	{
		"id": "vn-school-3085",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - Vĩnh Yên",
		"province": "Vĩnh Phúc",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - vinh yen vinh phuc lien cap k12"
	},
	{
		"id": "vn-school-3086",
		"name": "THPT Chuyên Vĩnh Phúc",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen vinh phuc vinh phuc"
	},
	{
		"id": "vn-school-3087",
		"name": "THPT Vĩnh Yên",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh yen vinh phuc"
	},
	{
		"id": "vn-school-3088",
		"name": "THPT Dân tộc Nội trú Vĩnh Phúc",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru vinh phuc vinh phuc"
	},
	{
		"id": "vn-school-3089",
		"name": "THPT Nguyễn Trãi - Vĩnh Yên",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - vinh yen vinh phuc"
	},
	{
		"id": "vn-school-3090",
		"name": "THPT Trần Hưng Đạo - Vĩnh Yên",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - vinh yen vinh phuc"
	},
	{
		"id": "vn-school-3091",
		"name": "THPT Phúc Yên số 1",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phuc yen so 1 vinh phuc"
	},
	{
		"id": "vn-school-3092",
		"name": "THPT Phúc Yên số 2",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt phuc yen so 2 vinh phuc"
	},
	{
		"id": "vn-school-3093",
		"name": "THCS Phúc Yên",
		"province": "Vĩnh Phúc",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs phuc yen vinh phuc"
	},
	{
		"id": "vn-school-3094",
		"name": "Tiểu học Phúc Yên 1",
		"province": "Vĩnh Phúc",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc phuc yen 1 vinh phuc"
	},
	{
		"id": "vn-school-3095",
		"name": "THPT Bình Xuyên số 1",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh xuyen so 1 vinh phuc"
	},
	{
		"id": "vn-school-3096",
		"name": "THPT Bình Xuyên số 2",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt binh xuyen so 2 vinh phuc"
	},
	{
		"id": "vn-school-3097",
		"name": "THCS Bình Xuyên",
		"province": "Vĩnh Phúc",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs binh xuyen vinh phuc"
	},
	{
		"id": "vn-school-3098",
		"name": "Tiểu học Bình Xuyên 1",
		"province": "Vĩnh Phúc",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc binh xuyen 1 vinh phuc"
	},
	{
		"id": "vn-school-3099",
		"name": "THPT Lập Thạch số 1",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lap thach so 1 vinh phuc"
	},
	{
		"id": "vn-school-3100",
		"name": "THPT Lập Thạch số 2",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt lap thach so 2 vinh phuc"
	},
	{
		"id": "vn-school-3101",
		"name": "THCS Lập Thạch",
		"province": "Vĩnh Phúc",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs lap thach vinh phuc"
	},
	{
		"id": "vn-school-3102",
		"name": "Tiểu học Lập Thạch 1",
		"province": "Vĩnh Phúc",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc lap thach 1 vinh phuc"
	},
	{
		"id": "vn-school-3103",
		"name": "THPT Sông Lô số 1",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt song lo so 1 vinh phuc"
	},
	{
		"id": "vn-school-3104",
		"name": "THPT Sông Lô số 2",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt song lo so 2 vinh phuc"
	},
	{
		"id": "vn-school-3105",
		"name": "THCS Sông Lô",
		"province": "Vĩnh Phúc",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs song lo vinh phuc"
	},
	{
		"id": "vn-school-3106",
		"name": "Tiểu học Sông Lô 1",
		"province": "Vĩnh Phúc",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc song lo 1 vinh phuc"
	},
	{
		"id": "vn-school-3107",
		"name": "THPT Tam Đảo số 1",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam dao so 1 vinh phuc"
	},
	{
		"id": "vn-school-3108",
		"name": "THPT Tam Đảo số 2",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam dao so 2 vinh phuc"
	},
	{
		"id": "vn-school-3109",
		"name": "THCS Tam Đảo",
		"province": "Vĩnh Phúc",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tam dao vinh phuc"
	},
	{
		"id": "vn-school-3110",
		"name": "Tiểu học Tam Đảo 1",
		"province": "Vĩnh Phúc",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tam dao 1 vinh phuc"
	},
	{
		"id": "vn-school-3111",
		"name": "THPT Tam Dương số 1",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam duong so 1 vinh phuc"
	},
	{
		"id": "vn-school-3112",
		"name": "THPT Tam Dương số 2",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tam duong so 2 vinh phuc"
	},
	{
		"id": "vn-school-3113",
		"name": "THCS Tam Dương",
		"province": "Vĩnh Phúc",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tam duong vinh phuc"
	},
	{
		"id": "vn-school-3114",
		"name": "Tiểu học Tam Dương 1",
		"province": "Vĩnh Phúc",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tam duong 1 vinh phuc"
	},
	{
		"id": "vn-school-3115",
		"name": "THPT Vĩnh Tường số 1",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh tuong so 1 vinh phuc"
	},
	{
		"id": "vn-school-3116",
		"name": "THPT Vĩnh Tường số 2",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt vinh tuong so 2 vinh phuc"
	},
	{
		"id": "vn-school-3117",
		"name": "THCS Vĩnh Tường",
		"province": "Vĩnh Phúc",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs vinh tuong vinh phuc"
	},
	{
		"id": "vn-school-3118",
		"name": "Tiểu học Vĩnh Tường 1",
		"province": "Vĩnh Phúc",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc vinh tuong 1 vinh phuc"
	},
	{
		"id": "vn-school-3119",
		"name": "THPT Yên Lạc số 1",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen lac so 1 vinh phuc"
	},
	{
		"id": "vn-school-3120",
		"name": "THPT Yên Lạc số 2",
		"province": "Vĩnh Phúc",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen lac so 2 vinh phuc"
	},
	{
		"id": "vn-school-3121",
		"name": "THCS Yên Lạc",
		"province": "Vĩnh Phúc",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs yen lac vinh phuc"
	},
	{
		"id": "vn-school-3122",
		"name": "Tiểu học Yên Lạc 1",
		"province": "Vĩnh Phúc",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc yen lac 1 vinh phuc"
	},
	{
		"id": "vn-school-3123",
		"name": "THCS Trọng điểm Vĩnh Yên",
		"province": "Vĩnh Phúc",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem vinh yen vinh phuc"
	},
	{
		"id": "vn-school-3124",
		"name": "THCS Lê Quý Đôn - Vĩnh Yên",
		"province": "Vĩnh Phúc",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - vinh yen vinh phuc"
	},
	{
		"id": "vn-school-3125",
		"name": "THCS Nguyễn Du - Vĩnh Yên",
		"province": "Vĩnh Phúc",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - vinh yen vinh phuc"
	},
	{
		"id": "vn-school-3126",
		"name": "THCS Trần Phú - Vĩnh Yên",
		"province": "Vĩnh Phúc",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - vinh yen vinh phuc"
	},
	{
		"id": "vn-school-3127",
		"name": "Tiểu học Kim Đồng - Vĩnh Yên",
		"province": "Vĩnh Phúc",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - vinh yen vinh phuc"
	},
	{
		"id": "vn-school-3128",
		"name": "Tiểu học Lê Văn Tám - Vĩnh Yên",
		"province": "Vĩnh Phúc",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - vinh yen vinh phuc"
	},
	{
		"id": "vn-school-3129",
		"name": "Tiểu học Nguyễn Văn Trỗi - Vĩnh Yên",
		"province": "Vĩnh Phúc",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - vinh yen vinh phuc"
	},
	{
		"id": "vn-school-3130",
		"name": "Tiểu học Trần Quốc Toản - Vĩnh Yên",
		"province": "Vĩnh Phúc",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - vinh yen vinh phuc"
	},
	{
		"id": "vn-school-3131",
		"name": "Phổ thông Liên cấp Quốc tế Yên Bái",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"primary",
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "pho thong lien cap quoc te yen bai yen bai lien cap k12"
	},
	{
		"id": "vn-school-3132",
		"name": "THCS & THPT Chu Văn An - TP. Yên Bái",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"middle",
			"high_school"
		],
		"isMultiLevel": true,
		"searchKey": "thcs thpt chu van an - tp yen bai yen bai lien cap k12"
	},
	{
		"id": "vn-school-3133",
		"name": "Liên cấp Tiểu học & THCS Lê Quý Đôn - TP. Yên Bái",
		"province": "Yên Bái",
		"stage": "middle",
		"stages": [
			"primary",
			"middle"
		],
		"isMultiLevel": true,
		"searchKey": "lien cap tieu hoc thcs le quy don - tp yen bai yen bai lien cap k12"
	},
	{
		"id": "vn-school-3134",
		"name": "THPT Chuyên Nguyễn Tất Thành - Yên Bái",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt chuyen nguyen tat thanh - yen bai yen bai"
	},
	{
		"id": "vn-school-3135",
		"name": "THPT TP. Yên Bái",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tp yen bai yen bai"
	},
	{
		"id": "vn-school-3136",
		"name": "THPT Dân tộc Nội trú Yên Bái",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt dan toc noi tru yen bai yen bai"
	},
	{
		"id": "vn-school-3137",
		"name": "THPT Nguyễn Trãi - TP. Yên Bái",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nguyen trai - tp yen bai yen bai"
	},
	{
		"id": "vn-school-3138",
		"name": "THPT Trần Hưng Đạo - TP. Yên Bái",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran hung dao - tp yen bai yen bai"
	},
	{
		"id": "vn-school-3139",
		"name": "THPT Nghĩa Lộ số 1",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nghia lo so 1 yen bai"
	},
	{
		"id": "vn-school-3140",
		"name": "THPT Nghĩa Lộ số 2",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt nghia lo so 2 yen bai"
	},
	{
		"id": "vn-school-3141",
		"name": "THCS Nghĩa Lộ",
		"province": "Yên Bái",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nghia lo yen bai"
	},
	{
		"id": "vn-school-3142",
		"name": "Tiểu học Nghĩa Lộ 1",
		"province": "Yên Bái",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nghia lo 1 yen bai"
	},
	{
		"id": "vn-school-3143",
		"name": "THPT Lục Yên số 1",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt luc yen so 1 yen bai"
	},
	{
		"id": "vn-school-3144",
		"name": "THPT Lục Yên số 2",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt luc yen so 2 yen bai"
	},
	{
		"id": "vn-school-3145",
		"name": "THCS Lục Yên",
		"province": "Yên Bái",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs luc yen yen bai"
	},
	{
		"id": "vn-school-3146",
		"name": "Tiểu học Lục Yên 1",
		"province": "Yên Bái",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc luc yen 1 yen bai"
	},
	{
		"id": "vn-school-3147",
		"name": "THPT Mù Cang Chải số 1",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mu cang chai so 1 yen bai"
	},
	{
		"id": "vn-school-3148",
		"name": "THPT Mù Cang Chải số 2",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt mu cang chai so 2 yen bai"
	},
	{
		"id": "vn-school-3149",
		"name": "THCS Mù Cang Chải",
		"province": "Yên Bái",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs mu cang chai yen bai"
	},
	{
		"id": "vn-school-3150",
		"name": "Tiểu học Mù Cang Chải 1",
		"province": "Yên Bái",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc mu cang chai 1 yen bai"
	},
	{
		"id": "vn-school-3151",
		"name": "THPT Trạm Tấu số 1",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tram tau so 1 yen bai"
	},
	{
		"id": "vn-school-3152",
		"name": "THPT Trạm Tấu số 2",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tram tau so 2 yen bai"
	},
	{
		"id": "vn-school-3153",
		"name": "THCS Trạm Tấu",
		"province": "Yên Bái",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tram tau yen bai"
	},
	{
		"id": "vn-school-3154",
		"name": "Tiểu học Trạm Tấu 1",
		"province": "Yên Bái",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tram tau 1 yen bai"
	},
	{
		"id": "vn-school-3155",
		"name": "THPT Trấn Yên số 1",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran yen so 1 yen bai"
	},
	{
		"id": "vn-school-3156",
		"name": "THPT Trấn Yên số 2",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt tran yen so 2 yen bai"
	},
	{
		"id": "vn-school-3157",
		"name": "THCS Trấn Yên",
		"province": "Yên Bái",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran yen yen bai"
	},
	{
		"id": "vn-school-3158",
		"name": "Tiểu học Trấn Yên 1",
		"province": "Yên Bái",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran yen 1 yen bai"
	},
	{
		"id": "vn-school-3159",
		"name": "THPT Văn Chấn số 1",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van chan so 1 yen bai"
	},
	{
		"id": "vn-school-3160",
		"name": "THPT Văn Chấn số 2",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van chan so 2 yen bai"
	},
	{
		"id": "vn-school-3161",
		"name": "THCS Văn Chấn",
		"province": "Yên Bái",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs van chan yen bai"
	},
	{
		"id": "vn-school-3162",
		"name": "Tiểu học Văn Chấn 1",
		"province": "Yên Bái",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc van chan 1 yen bai"
	},
	{
		"id": "vn-school-3163",
		"name": "THPT Văn Yên số 1",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van yen so 1 yen bai"
	},
	{
		"id": "vn-school-3164",
		"name": "THPT Văn Yên số 2",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt van yen so 2 yen bai"
	},
	{
		"id": "vn-school-3165",
		"name": "THCS Văn Yên",
		"province": "Yên Bái",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs van yen yen bai"
	},
	{
		"id": "vn-school-3166",
		"name": "Tiểu học Văn Yên 1",
		"province": "Yên Bái",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc van yen 1 yen bai"
	},
	{
		"id": "vn-school-3167",
		"name": "THPT Yên Bình số 1",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen binh so 1 yen bai"
	},
	{
		"id": "vn-school-3168",
		"name": "THPT Yên Bình số 2",
		"province": "Yên Bái",
		"stage": "high_school",
		"stages": [
			"high_school"
		],
		"isMultiLevel": false,
		"searchKey": "thpt yen binh so 2 yen bai"
	},
	{
		"id": "vn-school-3169",
		"name": "THCS Yên Bình",
		"province": "Yên Bái",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs yen binh yen bai"
	},
	{
		"id": "vn-school-3170",
		"name": "Tiểu học Yên Bình 1",
		"province": "Yên Bái",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc yen binh 1 yen bai"
	},
	{
		"id": "vn-school-3171",
		"name": "THCS Trọng điểm TP. Yên Bái",
		"province": "Yên Bái",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs trong diem tp yen bai yen bai"
	},
	{
		"id": "vn-school-3172",
		"name": "THCS Lê Quý Đôn - TP. Yên Bái",
		"province": "Yên Bái",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs le quy don - tp yen bai yen bai"
	},
	{
		"id": "vn-school-3173",
		"name": "THCS Nguyễn Du - TP. Yên Bái",
		"province": "Yên Bái",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs nguyen du - tp yen bai yen bai"
	},
	{
		"id": "vn-school-3174",
		"name": "THCS Trần Phú - TP. Yên Bái",
		"province": "Yên Bái",
		"stage": "middle",
		"stages": [
			"middle"
		],
		"isMultiLevel": false,
		"searchKey": "thcs tran phu - tp yen bai yen bai"
	},
	{
		"id": "vn-school-3175",
		"name": "Tiểu học Kim Đồng - TP. Yên Bái",
		"province": "Yên Bái",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc kim dong - tp yen bai yen bai"
	},
	{
		"id": "vn-school-3176",
		"name": "Tiểu học Lê Văn Tám - TP. Yên Bái",
		"province": "Yên Bái",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc le van tam - tp yen bai yen bai"
	},
	{
		"id": "vn-school-3177",
		"name": "Tiểu học Nguyễn Văn Trỗi - TP. Yên Bái",
		"province": "Yên Bái",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc nguyen van troi - tp yen bai yen bai"
	},
	{
		"id": "vn-school-3178",
		"name": "Tiểu học Trần Quốc Toản - TP. Yên Bái",
		"province": "Yên Bái",
		"stage": "primary",
		"stages": [
			"primary"
		],
		"isMultiLevel": false,
		"searchKey": "tieu hoc tran quoc toan - tp yen bai yen bai"
	}
]

export function deriveSchoolStageFromGradeTrack(
	gradeOrTrack: StudentGradeTrack
): VietnamSchoolStage {
	const stage = resolveEducationStageForGradeTrack(gradeOrTrack)
	return stage === "university" ? "high_school" : stage
}

export type TargetSchoolPickerMode =
	| {
			readonly kind: "k12_catalog"
			readonly targetStage: VietnamSchoolStage
	  }
	| {
			readonly kind: "university_free_text"
	  }

export function resolveTargetSchoolPickerMode(
	gradeOrTrack: StudentGradeTrack
): TargetSchoolPickerMode {
	const stage = resolveEducationStageForGradeTrack(gradeOrTrack)
	if (stage === "primary") {
		return { kind: "k12_catalog", targetStage: "middle" }
	}
	if (stage === "middle") {
		return { kind: "k12_catalog", targetStage: "high_school" }
	}
	// VIETNAM_SCHOOL_CATALOG only lists K-12 schools, so high school / university tracks use free text.
	return { kind: "university_free_text" }
}

export function doesVietnamSchoolMatchStage(
	school: VietnamSchoolEntry,
	stage: VietnamSchoolStage
): boolean {
	return school.stages.includes(stage)
}

export function inferVietnamProvinceFromSchoolName(
	schoolName: string
): string | undefined {
	const clean = schoolName.trim()
	if (clean.length === 0) {
		return undefined
	}
	const exact = VIETNAM_SCHOOL_CATALOG.find((entry) => entry.name === clean)
	if (exact !== undefined) {
		return exact.province
	}
	const normalized = normalizeVietnameseSchoolSearchText(clean)
	const matchedProvince = VIETNAM_PROVINCES.find((prov) =>
		normalized.includes(normalizeVietnameseSchoolSearchText(prov))
	)
	return matchedProvince
}

export interface SearchVietnamSchoolsOptions {
	readonly province?: string | undefined
	readonly stage?: VietnamSchoolStage | undefined
	readonly gradeOrTrack?: StudentGradeTrack | undefined
}

export function searchVietnamSchools(
	query: string,
	options?: SearchVietnamSchoolsOptions
): ReadonlyArray<VietnamSchoolEntry> {
	const normalizedQuery = normalizeVietnameseSchoolSearchText(query)
	const provinceFilter = options?.province?.trim()
	const normalizedProvince =
		provinceFilter !== undefined && provinceFilter.length > 0
			? normalizeVietnameseSchoolSearchText(provinceFilter)
			: undefined
	const stageFilter: VietnamSchoolStage | undefined =
		options?.stage ??
		(options?.gradeOrTrack !== undefined
			? deriveSchoolStageFromGradeTrack(options.gradeOrTrack)
			: undefined)

	const baseList = VIETNAM_SCHOOL_CATALOG.filter((entry) => {
		if (
			normalizedProvince !== undefined &&
			normalizedProvince.length > 0 &&
			normalizeVietnameseSchoolSearchText(entry.province) !== normalizedProvince
		) {
			return false
		}
		if (
			stageFilter !== undefined &&
			!doesVietnamSchoolMatchStage(entry, stageFilter)
		) {
			return false
		}
		return true
	})

	if (normalizedQuery.length === 0) {
		return baseList
	}

	const tokens = normalizedQuery.split(" ").filter((token) => token.length > 0)
	return baseList.filter((entry) =>
		tokens.every((token) => entry.searchKey.includes(token))
	)
}
