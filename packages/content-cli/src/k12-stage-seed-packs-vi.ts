import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	diversifyConceptPackOptions,
	QuestionId
} from "@ahademy/domain"

const RAW_PRIMARY_AND_MIDDLE_SEED_PACKS: ReadonlyArray<ConceptPack> = [
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("math-5-sum-ratio-bar-model"),
		version: 1,
		stage: "primary",
		gradeOrTrack: "grade_5",
		subject: "math",
		topicSlug: "tong-ti-so-do-doan-thang",
		title: "Bài toán Tổng - Tỉ bằng Sơ đồ đoạn thẳng (Ôn thi Lớp 6 CLC)",
		eli5Block: {
			summaryQuestion:
				"Giải thích cực dễ hiểu (ELI5): Vì sao vẽ các đoạn thẳng bằng nhau lại tìm được hai số khi chưa học phương trình?",
			bodyMarkdown:
				"Hãy tưởng tượng mỗi **phần bằng nhau** trên sơ đồ là một hộp quà đựng số viên bi y hệt nhau. Nếu An có 2 hộp và Bình có 3 hộp, cả hai bạn có tất cả $2 + 3 = 5$ hộp. Khi biết tổng số bi trong 5 hộp là 50 viên, ta chỉ cần chia đều 50 viên vào 5 hộp để biết **1 hộp có 10 viên**!"
		},
		realWorldHook: {
			phenomenonQuestion:
				"Làm thế nào các đầu bếp pha trà sữa hoặc kỹ sư trộn bê tông luôn giữ đúng tỉ lệ nguyên liệu dù nấu nồi nhỏ hay bồn khổng lồ?",
			explanationMarkdown:
				"Khi pha 500 ml trà sữa theo tỉ lệ 2 phần cốt trà và 3 phần sữa tươi, tổng cộng có $2 + 3 = 5$ phần bằng nhau. Mỗi phần ứng với $500 : 5 = 100\\text{ ml}$, nên cần đúng $200\\text{ ml}$ trà và $300\\text{ ml}$ sữa."
		},
		analogyBlock: {
			title: "Mỗi đoạn thẳng đơn vị là một viên gạch Lego cùng kích thước",
			bodyMarkdown:
				"Khi ghép 2 viên gạch của An nối tiếp 3 viên gạch của Bình, chiều dài cả thanh Lego gấp 5 lần 1 viên gạch. Biết tổng chiều dài cả thanh, phép chia cho tổng số phần sẽ mở khóa ngay độ dài 1 viên gạch đơn vị."
		},
		interactiveLab: {
			_tag: "BarModelManipulative",
			title: "Thao tác Sơ đồ đoạn thẳng: Chia 50 viên bi theo tỉ số 2:3",
			instructionMarkdown:
				"Hãy bấm nút **+ / -** để điều chỉnh số phần bằng nhau của An (2 phần) và Bình (3 phần) sao cho tổng số phần khớp với tỉ số 2:3 và tổng 50 viên bi.",
			prediction: {
				questionMarkdown:
					"Trước khi vẽ sơ đồ: Nếu An có 2 phần bằng nhau và Bình có 3 phần bằng nhau thì tổng 50 viên bi được chia đều thành mấy phần bằng nhau?",
				options: [
					"5 phần bằng nhau (mỗi phần 10 viên bi)",
					"6 phần bằng nhau (lấy 2 nhân 3)",
					"1 phần bằng nhau (lấy 3 trừ 2)"
				],
				correctOptionIndex: 0,
				explanationMarkdown:
					"Vì đề bài cho **tổng** số bi của hai bạn nên ta cộng số phần của An và Bình: $2 + 3 = 5$ phần bằng nhau. Giá trị 1 phần là $50 : 5 = 10$ viên bi."
			},
			totalLabel: "Tổng số bi của An và Bình",
			totalValue: 50,
			unitNoun: "viên bi",
			segments: [
				{
					segmentId: "an",
					label: "Số bi của An",
					initialPartsCount: 1,
					targetPartsCount: 2
				},
				{
					segmentId: "binh",
					label: "Số bi của Bình",
					initialPartsCount: 1,
					targetPartsCount: 3
				}
			],
			deductionTakeawayMarkdown:
				"**Quy tắc Vàng Sơ đồ Tổng - Tỉ:** Bước 1 tìm **Tổng số phần bằng nhau** ($a + b$). Bước 2 tìm **Giá trị 1 phần** ($\\text{Tổng} : \\text{Tổng số phần}$). Bước 3 nhân với số phần của từng đại lượng."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-an-marbles"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-an-marbles"),
					targetSymbol: "Số bi của An",
					promptQuestion:
						"Mục tiêu là tìm số bi của An (chiếm 2 phần bằng nhau). Quy tắc sơ đồ nào giúp tính trực tiếp số bi của An?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-find-part-value"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-wrong-diff-parts")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-find-part-value"),
					formulaLatex:
						"\\text{Số bi của An} = [\\text{Tổng} : (2 + 3)] \\times 2",
					explanation:
						"Lấy tổng số bi chia cho tổng số phần bằng nhau để tìm giá trị 1 phần, rồi nhân với 2 phần của An.",
					representationMode: "pictorial_bar",
					visualCueText: "An: [1 phần][1 phần] | Bình: [1 phần][1 phần][1 phần] (Tổng 5 phần = 50)",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-sum-50"),
						BackwardNodeId.makeUnsafe("given-ratio-2-3")
					],
					distractorHint: undefined
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-wrong-diff-parts"),
					formulaLatex:
						"\\text{Số bi của An} = [\\text{Tổng} : (3 - 2)] \\times 2",
					explanation: "Lấy tổng chia cho hiệu số phần bằng nhau.",
					representationMode: "pictorial_bar",
					visualCueText: "Nhầm bài toán Tổng - Tỉ sang Hiệu - Tỉ",
					requiredNodeIds: [],
					distractorHint:
						"Đề bài cho TỔNG số bi là 50 chứ không phải hiệu số bi, nên phải chia cho tổng số phần (2 + 3 = 5)."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-sum-50"),
					factLabel: "Tổng số bi của hai bạn là 50 viên",
					valueText: "50 viên"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-ratio-2-3"),
					factLabel: "Tỉ số bi của An và Bình là 2/3",
					valueText: "2 : 3"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Tính tổng số phần bằng nhau trên sơ đồ đoạn thẳng.",
					latexExpression: "2 + 3 = 5\\text{ (phần)}"
				},
				{
					stepNumber: 2,
					description: "Tính giá trị của 1 phần bằng nhau.",
					latexExpression: "50 : 5 = 10\\text{ (viên bi)}"
				},
				{
					stepNumber: 3,
					description: "Tính số viên bi của An (2 phần) và Bình (3 phần).",
					latexExpression:
						"\\text{An} = 10 \\times 2 = 20\\text{ (viên)};\\quad \\text{Bình} = 10 \\times 3 = 30\\text{ (viên)}"
				}
			],
			finalAnswerText: "An: 20 viên bi; Bình: 30 viên bi"
		},
		problemTypes: [
			{
				typeId: "type-primary-sum-ratio-standard",
				title: "Dạng 1: Bài toán Tổng - Tỉ chuẩn và biến đổi tổng ẩn (Thi vào Lớp 6 CLC)",
				recognitionSignals:
					"Đề bài cho biết Tổng (hoặc Chu vi hình chữ nhật = 2 lần Tổng chiều dài và chiều rộng, hoặc trung bình cộng) cùng với tỉ số giữa hai đại lượng.",
				problemStatementMarkdown:
					"Một mảnh vườn hình chữ nhật có chu vi $120\\text{ m}$, chiều rộng bằng $\\frac{2}{3}$ chiều dài. Tính diện tích mảnh vườn đó.",
				methods: [
					{
						methodId: "method-bar-model-unit",
						label: "Hướng 1: Sơ đồ đoạn thẳng & Giá trị 1 phần",
						whenToUse:
							"Dùng cho mọi bài toán Tổng - Tỉ trình bày tự luận hoặc kiểm tra từng bước rõ ràng.",
						comparisonNote:
							"Trực quan, không bao giờ nhầm thứ tự tử số và mẫu số.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-garden-area"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-garden-area"),
									targetSymbol: "Diện tích S",
									promptQuestion:
										"Muốn tính diện tích hình chữ nhật từ chu vi 120 m và tỉ số 2/3, ta quy về tổng nào trước?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe(
										"rule-half-perimeter-bar"
									),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-half-perimeter-bar"),
									formulaLatex:
										"\\text{Nửa chu vi} = 120 : 2 = 60\\text{ m (Tổng 5 phần)}",
									explanation:
										"Đổi chu vi về nửa chu vi (tổng chiều dài và chiều rộng) rồi chia cho 5 phần bằng nhau.",
									representationMode: "pictorial_bar",
									visualCueText: "Rộng (2 phần) + Dài (3 phần) = Nửa chu vi 60 m",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-perimeter-120")
									]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-perimeter-120"),
									factLabel: "Chu vi = 120 m, tỉ số rộng/dài = 2/3",
									valueText: "Rộng = 24 m, Dài = 36 m"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Tìm nửa chu vi (tổng chiều dài và chiều rộng).",
									latexExpression: "120 : 2 = 60\\text{ (m)}"
								},
								{
									stepNumber: 2,
									description:
										"Tổng số phần bằng nhau là 2 + 3 = 5 phần. Giá trị 1 phần là 60 : 5 = 12 m.",
									latexExpression:
										"\\text{Rộng} = 12 \\times 2 = 24\\text{ m};\\quad \\text{Dài} = 12 \\times 3 = 36\\text{ m}"
								},
								{
									stepNumber: 3,
									description: "Tính diện tích mảnh vườn.",
									latexExpression:
										"S = 24 \\times 36 = 864\\text{ (m}^2\\text{)}"
								}
							],
							finalAnswerText: "864 m²"
						}
					},
					{
						methodId: "method-fraction-of-sum",
						label: "Hướng 2: Quy về phân số so với Tổng (Giải nhanh trắc nghiệm CLC)",
						whenToUse:
							"Khi làm bài trắc nghiệm tốc độ cao trong đề khảo sát vào lớp 6.",
						comparisonNote:
							"Rút gọn bước tìm 1 phần bằng cách nhìn ngay chiều rộng chiếm 2/5 tổng.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-garden-fast"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-garden-fast"),
									targetSymbol: "Rộng & Dài",
									promptQuestion:
										"Nếu Rộng : Dài = 2 : 3 thì chiều rộng chiếm mấy phần của tổng (nửa chu vi)?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe(
										"rule-fraction-sum"
									),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-fraction-sum"),
									formulaLatex:
										"\\text{Rộng} = \\frac{2}{2+3} \\times 60 = 24\\text{ m}",
									explanation:
										"Chiều rộng chiếm 2/5 nửa chu vi, chiều dài chiếm 3/5 nửa chu vi.",
									representationMode: "pictorial_bar",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-half-p-60")
									]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-half-p-60"),
									factLabel: "Nửa chu vi = 60 m",
									valueText: "S = 864 m²"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description:
										"Tính ngay chiều rộng = (2/5) × 60 = 24 m và chiều dài = (3/5) × 60 = 36 m.",
									latexExpression: "S = 24 \\times 36 = 864\\text{ (m}^2\\text{)}"
								}
							],
							finalAnswerText: "864 m²"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "math5-sr-ex-basic",
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Tìm hai số khi biết tổng 72 và tỉ số 4/5",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math5-sr-basic"),
							promptMarkdown:
								"Tổng của hai số là $72$, tỉ số của số bé và số lớn là $\\frac{4}{5}$. Hãy tìm số bé.",
							expectedNumericAnswer: 32,
							tolerance: 0,
							explanationMarkdown:
								"Tổng số phần bằng nhau là $4 + 5 = 9$ (phần). Số bé là $(72 : 9) \\times 4 = 32$."
						},
						solutionMethods: [
							{
								methodId: "m1-math5-basic",
								label: "Hướng 1: Sơ đồ đoạn thẳng 9 phần",
								whenToUse: "Khi biết trực tiếp tổng và tỉ số.",
								comparisonNote: "Giá trị 1 phần là 72 : 9 = 8.",
								steps: [
									{
										stepNumber: 1,
										description: "Lấy 72 : (4 + 5) × 4 = 32.",
										latexExpression: "32"
									}
								]
							}
						]
					},
					{
						exerciseId: "math5-sr-ex-inter",
						difficulty: "intermediate",
						title: "Bài 2 (Vận dụng): Bài toán Trung bình cộng và Tỉ số",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-math5-sr-inter"),
							promptMarkdown:
								"Trung bình cộng số sách của hai ngăn là $45$ cuốn. Biết số sách ngăn trên bằng $\\frac{2}{3}$ số sách ngăn dưới. Hỏi ngăn dưới có bao nhiêu cuốn sách?",
							options: ["$54$ cuốn", "$27$ cuốn", "$36$ cuốn", "$60$ cuốn"],
							correctOptionIndex: 0,
							explanationMarkdown:
								"Tổng số sách hai ngăn là $45 \\times 2 = 90$ cuốn. Tổng số phần là $2 + 3 = 5$ phần. Ngăn dưới có $(90 : 5) \\times 3 = 54$ cuốn."
						},
						solutionMethods: [
							{
								methodId: "m1-math5-inter",
								label: "Hướng 1: Tìm tổng từ trung bình cộng rồi vẽ sơ đồ",
								whenToUse: "Khi đề bài ẩn tổng dưới dạng trung bình cộng.",
								comparisonNote: "Nhớ nhân đôi trung bình cộng trước khi chia số phần.",
								steps: [
									{
										stepNumber: 1,
										description: "Tổng = 45 × 2 = 90 cuốn; Ngăn dưới = (90 : 5) × 3 = 54 cuốn.",
										latexExpression: "54\\text{ cuốn}"
									}
								]
							}
						]
					},
					{
						exerciseId: "math5-sr-ex-adv",
						difficulty: "advanced",
						title: "Bài 3 (Nâng cao - Đề thi vào Lớp 6 CLC): Chuyển bi giữa hai túi nhưng tổng không đổi",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math5-sr-adv"),
							promptMarkdown:
								"Hai túi có tổng cộng $84$ viên bi. Nếu chuyển $6$ viên bi từ túi thứ nhất sang túi thứ hai thì số bi ở túi thứ nhất bằng $\\frac{3}{4}$ số bi ở túi thứ hai. Hỏi lúc đầu túi thứ nhất có bao nhiêu viên bi?",
							expectedNumericAnswer: 42,
							tolerance: 0,
							explanationMarkdown:
								"Khi chuyển bi giữa hai túi, **tổng số bi không đổi** và vẫn bằng $84$ viên. Sau khi chuyển, túi thứ nhất có $[84 : (3 + 4)] \\times 3 = 36$ viên. Vậy lúc đầu túi thứ nhất có $36 + 6 = 42$ viên."
						},
						solutionMethods: [
							{
								methodId: "m1-math5-adv",
								label: "Hướng 1: Bất biến Tổng khi chuyển đại lượng nội bộ",
								whenToUse: "Khi chuyển vật từ nhóm A sang nhóm B.",
								comparisonNote: "Tổng không đổi = 84 viên ở cả lúc đầu và lúc sau.",
								steps: [
									{
										stepNumber: 1,
										description: "Tìm số bi túi 1 lúc sau: (84 : 7) × 3 = 36 viên, rồi cộng trả lại 6 viên.",
										latexExpression: "36 + 6 = 42\\text{ (viên)}"
									}
								]
							}
						]
					}
				]
			}
		]
	}),
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("sci-5-circuit-conductors"),
		version: 1,
		stage: "primary",
		gradeOrTrack: "grade_5",
		subject: "natural_science",
		topicSlug: "mach-dien-vat-dan-dien",
		title: "Mạch điện đơn giản: Vật dẫn điện và Vật cách điện (Khoa học Lớp 5)",
		eli5Block: {
			summaryQuestion:
				"Giải thích cực dễ hiểu (ELI5): Vì sao dây điện bên trong làm bằng đồng nhưng vỏ bọc bên ngoài lại làm bằng nhựa?",
			bodyMarkdown:
				"Dòng điện giống như dòng xe chạy trên đường cao tốc. **Lõi đồng** là mặt đường nhẵn giúp dòng điện chạy qua dễ dàng để thắp sáng bóng đèn (**vật dẫn điện**). Còn **vỏ nhựa** là hàng rào chắn không cho dòng điện rò rỉ ra ngoài gây nguy hiểm khi ta chạm tay vào (**vật cách điện**)."
		},
		realWorldHook: {
			phenomenonQuestion:
				"Vì sao thợ điện luôn đeo găng tay cao su dày và đứng trên thảm nhựa khô khi sửa chữa đường dây?",
			explanationMarkdown:
				"Cao su và nhựa khô là vật cách điện nên ngăn không cho dòng điện truyền qua cơ thể người xuống đất, bảo vệ an toàn tuyệt đối cho người thợ."
		},
		analogyBlock: {
			title: "Mạch điện kín giống như đường ống nước tuần hoàn khép kín",
			bodyMarkdown:
				"Muốn cánh quạt nước quay, nước phải chảy liên tục từ máy bơm qua ống dẫn rồi quay về máy bơm. Nếu khóa van (ngắt công tắc) hoặc chèn một khúc gỗ đặc vào ống (vật cách điện), dòng chảy lập tức dừng lại và đèn tắt."
		},
		interactiveLab: {
			_tag: "LogicTileSorterManipulative",
			title: "Thí nghiệm Phân loại: Vật nào giúp bóng đèn phát sáng?",
			instructionMarkdown:
				"Hãy phân loại từng vật dụng vào đúng nhóm **Vật dẫn điện (Đèn sáng)** hoặc **Vật cách điện (Đèn tắt)** khi kẹp vào khe hở của mạch điện.",
			prediction: {
				questionMarkdown:
					"Dự đoán trước khi thí nghiệm: Điều kiện bắt buộc để bóng đèn trong mạch điện đơn giản phát sáng là gì?",
				options: [
					"Mạch điện phải là mạch kín và vật nối giữa hai đầu dây phải là vật dẫn điện",
					"Chỉ cần nối một dây từ cực dương của pin tới bóng đèn là đèn sáng",
					"Nối thêm thước nhựa vào giữa dây đồng để tăng độ sáng của đèn"
				],
				correctOptionIndex: 0,
				explanationMarkdown:
					"Dòng điện chỉ chạy trong **mạch điện kín** gồm nguồn điện (pin), dây dẫn và bóng đèn khi toàn bộ đường truyền đều là vật dẫn điện."
			},
			buckets: [
				{
					bucketId: "conductor",
					label: "Vật dẫn điện (Đèn sáng)"
				},
				{
					bucketId: "insulator",
					label: "Vật cách điện (Đèn tắt)"
				}
			],
			tiles: [
				{
					tileId: "tile-copper-key",
					label: "Chìa khóa đồng",
					correctBucketId: "conductor"
				},
				{
					tileId: "tile-plastic-ruler",
					label: "Thước kẻ nhựa khô",
					correctBucketId: "insulator"
				},
				{
					tileId: "tile-iron-clip",
					label: "Kẹp giấy bằng sắt",
					correctBucketId: "conductor"
				},
				{
					tileId: "tile-rubber-eraser",
					label: "Cục tẩy cao su",
					correctBucketId: "insulator"
				}
			],
			deductionTakeawayMarkdown:
				"**Kết luận thực nghiệm:** Các kim loại (đồng, nhôm, sắt) là **vật dẫn điện** cho dòng điện đi qua làm đèn sáng; nhựa khô, cao su, thủy tinh, gỗ khô là **vật cách điện** ngăn dòng điện."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-bulb-light"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-bulb-light"),
					targetSymbol: "Đèn phát sáng",
					promptQuestion:
						"Muốn bóng đèn trong mạch phát sáng, điều kiện nào của mạch điện phải được thỏa mãn?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-closed-conductor"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-open-insulator")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-closed-conductor"),
					formulaLatex:
						"\\text{Pin (Cực +)} \\rightarrow \\text{Vật dẫn điện} \\rightarrow \\text{Bóng đèn} \\rightarrow \\text{Pin (Cực -)}",
					explanation:
						"Dòng điện chạy thành vòng khép kín qua các vật dẫn điện từ cực dương qua bóng đèn về cực âm của pin.",
					representationMode: "concrete_visual",
					visualCueText: "[Pin +] ===(Dây đồng kín)===> (Bóng đèn sáng) ===> [Pin -]",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-battery-ok"),
						BackwardNodeId.makeUnsafe("given-copper-bridge")
					],
					distractorHint: undefined
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-open-insulator"),
					formulaLatex:
						"\\text{Pin} \\rightarrow \\text{Thanh nhựa cách điện} \\rightarrow \\text{Bóng đèn}",
					explanation: "Chèn vật cách điện vào mạch.",
					representationMode: "concrete_visual",
					visualCueText: "[Pin +] ===[Thanh nhựa chặn dòng]===> (Bóng đèn tắt)",
					requiredNodeIds: [],
					distractorHint:
						"Thanh nhựa là vật cách điện nên làm mạch bị hở, dòng điện không thể đi qua để làm sáng đèn."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-battery-ok"),
					factLabel: "Nguồn điện pin 1.5V còn điện và nối đúng hai cực",
					valueText: "Pin 1.5V"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-copper-bridge"),
					factLabel: "Khe thử được nối kín bằng thanh kim loại dẫn điện",
					valueText: "Mạch kín"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Kiểm tra nguồn điện (pin) và dây nối tới hai đầu bóng đèn.",
					latexExpression: "\\text{Nguồn điện + Dây dẫn nguyên vẹn}"
				},
				{
					stepNumber: 2,
					description:
						"Đóng công tắc hoặc nối khe hở bằng vật dẫn điện (đồng, sắt, nhôm) để tạo mạch kín cho đèn sáng.",
					latexExpression: "\\text{Mạch điện kín} \\Rightarrow \\text{Đèn sáng}"
				}
			],
			finalAnswerText: "Mạch điện kín với vật dẫn điện giúp bóng đèn phát sáng"
		},
		problemTypes: [
			{
				typeId: "type-primary-circuit-diagnosis",
				title: "Dạng 1: Kiểm tra mạch kín - mạch hở và an toàn điện thực tế",
				recognitionSignals:
					"Đề bài mô tả sơ đồ pin, công tắc, bóng đèn hoặc vật chèn vào mạch và hỏi khi nào đèn sáng, khi nào an toàn.",
				problemStatementMarkdown:
					"Bạn Lan lắp mạch điện gồm 1 cục pin, 1 bóng đèn và 2 sợi dây đồng nhưng quên gọt vỏ nhựa ở hai đầu dây nối vào đèn. Hỏi đèn có sáng không và vì sao?",
				methods: [
					{
						methodId: "method-circuit-loop-check",
						label: "Hướng 1: Kiểm tra tính liên tục của đường dẫn điện",
						whenToUse: "Khi tìm nguyên nhân đèn không sáng trong mạch thí nghiệm.",
						comparisonNote: "Kiểm tra từng điểm tiếp xúc xem có bị vật cách điện chặn không.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-lan-bulb"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-lan-bulb"),
									targetSymbol: "Trạng thái đèn",
									promptQuestion: "Vì sao chưa gọt vỏ nhựa ở đầu dây thì đèn không sáng?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-plastic-blocks"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-plastic-blocks"),
									formulaLatex: "\\text{Vỏ nhựa cách điện} \\Rightarrow \\text{Mạch hở}",
									explanation: "Lớp vỏ nhựa ngăn lõi đồng tiếp xúc với chốt kim loại của đèn.",
									representationMode: "concrete_visual",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-unstripped-wire")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-unstripped-wire"),
									factLabel: "Đầu dây còn bọc vỏ nhựa cách điện",
									valueText: "Đèn tắt"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Vỏ nhựa là vật cách điện nên chặn dòng điện tại đầu nối. Cần tuốt vỏ nhựa để lõi đồng chạm vào cực của đèn.",
									latexExpression: "\\text{Đèn không sáng (Mạch hở)}"
								}
							],
							finalAnswerText: "Đèn không sáng vì vỏ nhựa cách điện làm mạch hở"
						}
					},
					{
						methodId: "method-material-substitution",
						label: "Hướng 2: Đối chiếu bảng tính chất Dẫn điện / Cách điện",
						whenToUse: "Khi phân loại nhanh nhiều vật liệu trong câu hỏi trắc nghiệm.",
						comparisonNote: "Nhóm kim loại dẫn điện, nhóm nhựa/cao su/gỗ khô cách điện.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-mat-group"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-mat-group"),
									targetSymbol: "Nhóm vật liệu",
									promptQuestion: "Vật liệu nào cho dòng điện truyền qua tại điểm tiếp xúc?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-metal-contact"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-metal-contact"),
									formulaLatex: "\\text{Kim loại (Đồng, Nhôm, Sắt)} \\Rightarrow \\text{Dẫn điện}",
									explanation: "Chỉ lõi kim loại tiếp xúc trực tiếp mới dẫn điện.",
									representationMode: "concrete_visual",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-copper-core")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-copper-core"),
									factLabel: "Lõi đồng nằm bên trong vỏ nhựa",
									valueText: "Phải bóc vỏ nhựa ở hai đầu"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Cho lõi đồng tiếp xúc trực tiếp với cực đèn để mạch kín.",
									latexExpression: "\\text{Lõi đồng tiếp xúc} \\Rightarrow \\text{Đèn sáng}"
								}
							],
							finalAnswerText: "Cần bóc lớp vỏ nhựa ở đầu nối để lõi đồng tiếp xúc"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "sci5-circ-ex-basic",
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Nhận biết vật dẫn điện trong lớp học",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-sci5-circ-basic"),
							promptMarkdown:
								"Khi kẹp vật nào dưới đây vào hai đầu dây của mạch điện kín thì bóng đèn sẽ **phát sáng**?",
							options: [
								"Thanh nhôm nhỏ",
								"Ống hút nhựa khô",
								"Que kem bằng gỗ khô",
								"Dây thun cao su"
							],
							correctOptionIndex: 0,
							explanationMarkdown:
								"Nhôm là kim loại dẫn điện tốt nên cho dòng điện đi qua làm sáng bóng đèn."
						},
						solutionMethods: [
							{
								methodId: "m1-sci5-basic",
								label: "Hướng 1: Phân loại kim loại và phi kim cách điện",
								whenToUse: "Khi xét các đồ vật quen thuộc.",
								comparisonNote: "Nhôm là kim loại duy nhất trong 4 lựa chọn.",
								steps: [
									{
										stepNumber: 1,
										description: "Chọn Thanh nhôm nhỏ vì nhôm là vật dẫn điện.",
										latexExpression: "\\text{Thanh nhôm}"
									}
								]
							}
						]
					},
					{
						exerciseId: "sci5-circ-ex-inter",
						difficulty: "intermediate",
						title: "Bài 2 (Vận dụng): Vai trò của cái ngắt điện (công tắc)",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-sci5-circ-inter"),
							promptMarkdown:
								"Trên một công tắc điện gia đình, phần vỏ bên ngoài người dùng chạm tay vào và phần lá tiếp điểm bên trong lần lượt được làm bằng chất liệu gì?",
							options: [
								"Vỏ bằng nhựa cách điện; lá tiếp điểm bằng đồng dẫn điện",
								"Cả vỏ và lá tiếp điểm đều bằng đồng dẫn điện",
								"Cả vỏ và lá tiếp điểm đều bằng nhựa cách điện",
								"Vỏ bằng nhôm dẫn điện; lá tiếp điểm bằng cao su cách điện"
							],
							correctOptionIndex: 0,
							explanationMarkdown:
								"Vỏ công tắc phải làm bằng nhựa cách điện để an toàn cho tay người bấm, còn lá tiếp điểm bên trong phải bằng đồng dẫn điện để đóng mạch."
						},
						solutionMethods: [
							{
								methodId: "m1-sci5-inter",
								label: "Hướng 1: Phân tích chức năng an toàn vs dẫn dòng",
								whenToUse: "Khi giải thích cấu tạo thiết bị điện.",
								comparisonNote: "Bên ngoài cách điện bảo vệ người, bên trong dẫn điện nuôi mạch.",
								steps: [
									{
										stepNumber: 1,
										description: "Vỏ nhựa cách điện, lõi tiếp điểm đồng dẫn điện.",
										latexExpression: "\\text{Vỏ nhựa + Tiếp điểm đồng}"
									}
								]
							}
						]
					},
					{
						exerciseId: "sci5-circ-ex-adv",
						difficulty: "advanced",
						title: "Bài 3 (Nâng cao): Đếm số bóng đèn sáng trong mạch nối tiếp có vật cách điện",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-sci5-circ-adv"),
							promptMarkdown:
								"Một mạch điện mắc nối tiếp gồm 1 cục pin, 2 bóng đèn giống nhau và một miếng bìa giấy khô chèn vào giữa hai bóng đèn. Khi đóng công tắc, có bao nhiêu bóng đèn phát sáng?",
							expectedNumericAnswer: 0,
							tolerance: 0,
							explanationMarkdown:
								"Vì miếng bìa giấy khô là **vật cách điện**, mạch điện bị hở nên không có dòng điện chạy qua bất kỳ bóng đèn nào. Số bóng đèn sáng là $0$."
						},
						solutionMethods: [
							{
								methodId: "m1-sci5-adv",
								label: "Hướng 1: Quy tắc mạch nối tiếp bị hở",
								whenToUse: "Khi có vật cách điện nằm trên đường truyền duy nhất của mạch.",
								comparisonNote: "Mạch hở tại 1 điểm khiến toàn bộ vòng nối tiếp ngừng hoạt động.",
								steps: [
									{
										stepNumber: 1,
										description: "Bìa giấy khô làm mạch hở nên cả 2 đèn đều tắt (0 đèn sáng).",
										latexExpression: "0\\text{ bóng đèn}"
									}
								]
							}
						]
					}
				]
			}
		]
	}),
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("khtn-8-archimedes-buoyancy"),
		version: 1,
		stage: "middle",
		gradeOrTrack: "grade_8",
		subject: "natural_science",
		topicSlug: "luc-day-archimedes-khtn-8",
		title: "Khối lượng riêng và Lực đẩy Archimedes (Khoa học tự nhiên Lớp 8)",
		eli5Block: {
			summaryQuestion:
				"Giải thích cực dễ hiểu (ELI5): Vì sao tàu thủy bằng thép nặng hàng nghìn tấn lại nổi trên mặt biển trong khi một viên bi thép nhỏ xíu lại chìm nghỉm?",
			bodyMarkdown:
				"Nước luôn đẩy ngược mọi vật nhúng vào nó lên phía trên một lực đúng bằng **trọng lượng phần nước bị vật chiếm chỗ**. Viên bi thép đặc chiếm rất ít nước nên lực đẩy nhỏ. Tàu thủy được thiết kế rỗng ruột có thể tích phần chìm cực lớn, đẩy bật hàng nghìn tấn nước biển nên lực đẩy Archimedes nâng bổng cả con tàu!"
		},
		realWorldHook: {
			phenomenonQuestion:
				"Làm thế nào tàu ngầm có thể lặn sâu xuống đáy đại dương rồi lại tự nổi lên mặt nước mà không cần cánh quạt nâng?",
			explanationMarkdown:
				"Tàu ngầm có các khoang chứa nước dằn (*ballast tanks*). Khi bơm nước biển vào khoang, trọng lượng $P$ của tàu lớn hơn lực đẩy Archimedes $F_A$ nên tàu lặn xuống. Khi nén khí đẩy nước ra khỏi khoang, $P < F_A$ nên tàu tự nổi lên."
		},
		analogyBlock: {
			title: "Nhúng quả bóng nhựa xuống chậu nước đầy",
			bodyMarkdown:
				"Càng ấn quả bóng chìm sâu xuống chậu, nước tràn ra càng nhiều và tay bạn càng cảm thấy lực đẩy ngược lên mạnh hơn. Thể tích phần chìm $V$ càng lớn thì lực đẩy $F_A = d \\cdot V$ càng mạnh."
		},
		interactiveLab: {
			_tag: "ParameterSandboxManipulative",
			title: "Thí nghiệm KHTN 8: Điều chỉnh Thể tích phần chìm V để nâng khối hàng 20 N",
			instructionMarkdown:
				"Cho trọng lượng riêng của nước là $d = 10\\,000\\text{ N/m}^3$. Hãy kéo thanh trượt điều chỉnh thể tích phần chìm $V$ (đơn vị $\\text{dm}^3$, với $1\\text{ dm}^3 = 0.001\\text{ m}^3$ tạo ra $10\\text{ N}$ lực đẩy) để đạt đúng lực đẩy Archimedes $F_A = 20\\text{ N}$ giúp phao cân bằng.",
			prediction: {
				questionMarkdown:
					"Dự đoán trước khi kéo thanh trượt: Khi thể tích phần chìm $V$ của vật trong nước tăng gấp đôi thì độ lớn lực đẩy Archimedes $F_A = d \\cdot V$ thay đổi thế nào?",
				options: [
					"Tăng gấp đôi vì lực đẩy Archimedes tỉ lệ thuận với thể tích phần chất lỏng bị vật chiếm chỗ",
					"Không đổi vì lực đẩy chỉ phụ thuộc vào khối lượng của vật",
					"Giảm đi một nửa vì vật chìm sâu hơn"
				],
				correctOptionIndex: 0,
				explanationMarkdown:
					"Theo công thức $F_A = d_{\\text{lỏng}} \\cdot V_{\\text{chìm}}$, với cùng một chất lỏng ($d$ không đổi), khi $V_{\\text{chìm}}$ tăng gấp đôi thì $F_A$ tăng gấp đôi."
			},
			parameterSymbol: "V",
			parameterLabel: "Thể tích phần vật chìm trong nước",
			parameterUnit: "dm³",
			minValue: 0,
			maxValue: 5,
			stepValue: 1,
			initialValue: 1,
			targetValue: 2,
			outputLabel: "Lực đẩy Archimedes FA",
			outputUnit: "N",
			multiplier: 10,
			deductionTakeawayMarkdown:
				"**Định luật Archimedes (KHTN 8):** $F_A = d_{\\text{lỏng}} \\cdot V_{\\text{chìm}}$. Mỗi $1\\text{ dm}^3$ ($0.001\\text{ m}^3$) nước ($d = 10\\,000\\text{ N/m}^3$) bị chiếm chỗ sinh ra đúng $10\\text{ N}$ lực đẩy hướng thẳng đứng lên trên."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-buoyancy-force"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-buoyancy-force"),
					targetSymbol: "FA",
					promptQuestion:
						"Mục tiêu là tính lực đẩy Archimedes FA tác dụng lên vật nhúng trong nước. Công thức nào xác định trực tiếp FA?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-archimedes-dv"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-wrong-object-weight")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-archimedes-dv"),
					formulaLatex: "F_A = d_{\\text{lỏng}} \\cdot V_{\\text{chìm}}",
					explanation:
						"Lực đẩy Archimedes bằng trọng lượng riêng của chất lỏng nhân với thể tích phần chất lỏng bị vật chiếm chỗ.",
					representationMode: "symbolic_formula",
					visualCueText: "Mỗi 1 dm³ (0.001 m³) nước bị chiếm chỗ đẩy lên 10 N",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-water-d"),
						BackwardNodeId.makeUnsafe("given-submerged-v")
					],
					distractorHint: undefined
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-wrong-object-weight"),
					formulaLatex: "F_A = d_{\\text{vật}} \\cdot V_{\\text{toàn phần}}",
					explanation: "Nhân trọng lượng riêng của vật với thể tích toàn phần.",
					representationMode: "symbolic_formula",
					requiredNodeIds: [],
					distractorHint:
						"Sai lầm phổ biến: Phải dùng trọng lượng riêng của CHẤT LỎNG và thể tích PHẦN CHÌM chứ không phải trọng lượng riêng của vật."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-water-d"),
					factLabel: "Trọng lượng riêng của nước d = 10 000 N/m³",
					valueText: "10 000 N/m³"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-submerged-v"),
					factLabel: "Thể tích phần chìm V = 2 dm³ = 0.002 m³",
					valueText: "0.002 m³"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Đổi thể tích phần chìm từ dm³ sang đơn vị chuẩn m³.",
					latexExpression: "V_{\\text{chìm}} = 2\\text{ dm}^3 = 0.002\\text{ m}^3"
				},
				{
					stepNumber: 2,
					description: "Áp dụng công thức lực đẩy Archimedes.",
					latexExpression:
						"F_A = d_{\\text{nước}} \\cdot V_{\\text{chìm}} = 10\\,000 \\times 0.002 = 20\\text{ (N)}"
				}
			],
			finalAnswerText: "20 N"
		},
		problemTypes: [
			{
				typeId: "type-khtn8-archimedes-equilibrium",
				title: "Dạng 1: Tính lực đẩy Archimedes và điều kiện vật nổi - vật chìm",
				recognitionSignals:
					"Đề bài cho thể tích vật (cm³ hoặc dm³), trọng lượng riêng chất lỏng hoặc số chỉ lực kế khi treo vật ngoài không khí và khi nhúng chìm trong nước.",
				problemStatementMarkdown:
					"Một khối kim loại có thể tích $V = 400\\text{ cm}^3$ được nhúng chìm hoàn toàn trong nước có trọng lượng riêng $d = 10\\,000\\text{ N/m}^3$. Tính lực đẩy Archimedes tác dụng lên khối kim loại.",
				methods: [
					{
						methodId: "method-archimedes-direct-si",
						label: "Hướng 1: Đổi sang đơn vị chuẩn SI (m³) và áp dụng FA = d · V",
						whenToUse: "Khi đề bài cho thể tích V và trọng lượng riêng chất lỏng d.",
						comparisonNote: "Chuẩn xác tuyệt đối cho bài tự luận KHTN 8.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-fa-400"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-fa-400"),
									targetSymbol: "FA",
									promptQuestion: "Tính FA khi biết V = 400 cm³ và d = 10 000 N/m³?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-fa-si"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-fa-si"),
									formulaLatex: "F_A = 10\\,000 \\times (400 \\times 10^{-6}) = 4\\text{ N}",
									explanation: "Đổi 400 cm³ = 0.0004 m³ rồi nhân với 10 000 N/m³.",
									representationMode: "symbolic_formula",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-v-400cm3")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-v-400cm3"),
									factLabel: "V = 400 cm³ = 0.0004 m³, d = 10 000 N/m³",
									valueText: "4 N"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Đổi V = 400 cm³ = 0.0004 m³ và tính FA = 10 000 × 0.0004 = 4 N.",
									latexExpression: "F_A = 4\\text{ (N)}"
								}
							],
							finalAnswerText: "4 N"
						}
					},
					{
						methodId: "method-dynamometer-diff",
						label: "Hướng 2: Dùng độ giảm số chỉ lực kế FA = P - F_biểu_kiến",
						whenToUse: "Khi bài toán thực hành đo trọng lượng vật ngoài không khí P và khi nhúng trong chất lỏng F.",
						comparisonNote: "Tìm ngay FA bằng một phép trừ mà không cần biết thể tích trước.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-fa-spring"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-fa-spring"),
									targetSymbol: "FA",
									promptQuestion: "Khi nhúng vật vào nước, số chỉ lực kế giảm đi một lượng bằng đại lượng nào?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-spring-diff"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-spring-diff"),
									formulaLatex: "F_A = P_{\\text{không khí}} - F_{\\text{trong nước}}",
									explanation: "Độ hụt số chỉ lực kế chính là lực đẩy Archimedes.",
									representationMode: "pictorial_bar",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-spring-readings")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-spring-readings"),
									factLabel: "Hiệu số chỉ lực kế P - F = 4 N",
									valueText: "4 N"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Lấy trọng lượng ngoài không khí trừ số chỉ lực kế khi nhúng chìm.",
									latexExpression: "F_A = P - F = 4\\text{ (N)}"
								}
							],
							finalAnswerText: "4 N"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "khtn8-arch-ex-basic",
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Tính lực đẩy Archimedes từ số chỉ lực kế",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-khtn8-arch-basic"),
							promptMarkdown:
								"Treo một vật vào lực kế ngoài không khí thì lực kế chỉ $12\\text{ N}$. Khi nhúng chìm hoàn toàn vật vào nước thì lực kế chỉ $7\\text{ N}$. Độ lớn lực đẩy Archimedes tác dụng lên vật là bao nhiêu Newton?",
							expectedNumericAnswer: 5,
							tolerance: 0.01,
							explanationMarkdown:
								"$F_A = P - F = 12 - 7 = 5\\text{ N}$."
						},
						solutionMethods: [
							{
								methodId: "m1-khtn8-basic",
								label: "Hướng 1: Hiệu số chỉ lực kế",
								whenToUse: "Khi biết số chỉ lực kế ngoài không khí và trong nước.",
								comparisonNote: "Một phép trừ trực tiếp.",
								steps: [
									{
										stepNumber: 1,
										description: "FA = 12 - 7 = 5 N.",
										latexExpression: "F_A = 5\\text{ (N)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "khtn8-arch-ex-inter",
						difficulty: "intermediate",
						title: "Bài 2 (Vận dụng): So sánh lực đẩy lên hai vật cùng thể tích nhưng khác chất",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-khtn8-arch-inter"),
							promptMarkdown:
								"Một thỏi nhôm và một thỏi chì có **cùng thể tích** $V$ được nhúng chìm hoàn toàn trong cùng một bể nước. Nhận xét nào sau đây về lực đẩy Archimedes tác dụng lên hai thỏi là đúng?",
							options: [
								"Hai thỏi chịu lực đẩy Archimedes bằng nhau vì chiếm chỗ thể tích nước như nhau",
								"Thỏi chì chịu lực đẩy lớn hơn vì chì nặng hơn nhôm",
								"Thỏi nhôm chịu lực đẩy lớn hơn vì nhôm nhẹ hơn chì",
								"Không so sánh được vì chưa biết độ sâu"
							],
							correctOptionIndex: 0,
							explanationMarkdown:
								"Vì $F_A = d_{\\text{nước}} \\cdot V_{\\text{chìm}}$, cả hai thỏi cùng chìm hoàn toàn trong nước và có cùng thể tích $V$ nên chịu lực đẩy Archimedes bằng nhau."
						},
						solutionMethods: [
							{
								methodId: "m1-khtn8-inter",
								label: "Hướng 1: Phân tích biến độc lập trong công thức FA = d_lỏng · V_chìm",
								whenToUse: "Khi so sánh lực đẩy giữa các vật khác chất.",
								comparisonNote: "FA không phụ thuộc vào trọng lượng riêng của vật.",
								steps: [
									{
										stepNumber: 1,
										description: "Cùng d_nước và cùng V_chìm nên FA1 = FA2.",
										latexExpression: "F_{A1} = F_{A2}"
									}
								]
							}
						]
					},
					{
						exerciseId: "khtn8-arch-ex-adv",
						difficulty: "advanced",
						title: "Bài 3 (Nâng cao): Tính tỉ lệ phần thể tích chìm của khúc gỗ nổi cân bằng",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-khtn8-arch-adv"),
							promptMarkdown:
								"Một khối gỗ hình hộp có khối lượng riêng $D_{\\text{gỗ}} = 600\\text{ kg/m}^3$ thả nổi cân bằng trên mặt nước có khối lượng riêng $D_{\\text{nước}} = 1000\\text{ kg/m}^3$. Hỏi bao nhiêu phần trăm ($\\%$) thể tích của khối gỗ chìm dưới mặt nước?",
							expectedNumericAnswer: 60,
							tolerance: 0.1,
							explanationMarkdown:
								"Khi vật nổi cân bằng: $P = F_A \\Rightarrow D_{\\text{gỗ}} \\cdot V_{\\text{toàn phần}} = D_{\\text{nước}} \\cdot V_{\\text{chìm}} \\Rightarrow \\frac{V_{\\text{chìm}}}{V_{\\text{toàn phần}}} = \\frac{600}{1000} = 60\\%$."
						},
						solutionMethods: [
							{
								methodId: "m1-khtn8-adv",
								label: "Hướng 1: Cân bằng lực P = FA cho vật nổi",
								whenToUse: "Khi vật nổi lơ lửng hoặc nổi một phần trên mặt chất lỏng.",
								comparisonNote: "Tỉ số thể tích chìm đúng bằng tỉ số khối lượng riêng D_vật / D_lỏng.",
								steps: [
									{
										stepNumber: 1,
										description: "Lập tỉ số V_chìm / V = D_gỗ / D_nước = 600 / 1000 = 60%.",
										latexExpression: "60\\%"
									}
								]
							}
						]
					}
				]
			}
		]
	}),
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("math-9-vieta-entrance10"),
		version: 1,
		stage: "middle",
		gradeOrTrack: "grade_9",
		subject: "math",
		topicSlug: "he-thuc-viete-thi-vao-10",
		title: "Hệ thức Viète và Bài toán biểu thức đối xứng (Ôn thi vào Lớp 10)",
		eli5Block: {
			summaryQuestion:
				"Giải thích cực dễ hiểu (ELI5): Vì sao Hệ thức Viète giúp tính tổng và tích hai nghiệm trong 3 giây mà không cần tính căn thức Δ phức tạp?",
			bodyMarkdown:
				"Khi nhân hai nhân tử $(x - x_1)(x - x_2) = x^2 - (x_1 + x_2)x + x_1 x_2$, ta thấy hệ số đi với $x$ luôn chứa **tổng hai nghiệm** và số hạng tự do luôn chứa **tích hai nghiệm**. Vì vậy chỉ cần nhìn hệ số $a, b, c$ của phương trình bậc hai là đọc được ngay Tổng $S = x_1 + x_2 = -\\frac{b}{a}$ và Tích $P = x_1 x_2 = \\frac{c}{a}$!"
		},
		realWorldHook: {
			phenomenonQuestion:
				"Khi biết chu vi và diện tích của một mảnh đất hình chữ nhật, làm sao biết ngay tổng và tích hai cạnh mà chưa cần đo từng cạnh?",
			explanationMarkdown:
				"Nửa chu vi chính là tổng hai cạnh $S = x_1 + x_2$ và diện tích chính là tích hai cạnh $P = x_1 x_2$. Hai cạnh là hai nghiệm của phương trình $x^2 - Sx + P = 0$."
		},
		analogyBlock: {
			title: "Biến đổi biểu thức đối xứng giống như lắp ghép bằng hai khối Tổng S và Tích P",
			bodyMarkdown:
				"Mọi biểu thức đối xứng như $x_1^2 + x_2^2$ hay $\\frac{1}{x_1} + \\frac{1}{x_2}$ đều có thể viết lại hoàn toàn theo hai viên gạch cơ bản là Tổng $S = x_1 + x_2$ và Tích $P = x_1 x_2$, chẳng hạn $x_1^2 + x_2^2 = S^2 - 2P$."
		},
		interactiveLab: {
			_tag: "BalanceScaleManipulative",
			title: "Cân thăng bằng Đại số Lớp 9: Khớp biểu thức x₁² + x₂² = S² - 2P",
			instructionMarkdown:
				"Cho phương trình $x^2 - 5x + 3 = 0$ có $S = x_1 + x_2 = 5$ và $P = x_1 x_2 = 3$, suy ra vế trái $x_1^2 + x_2^2 = 5^2 - 2 \\times 3 = 19$. Hãy điều chỉnh giá trị trên đĩa cân bên phải để cân thăng bằng ở mức **19**.",
			prediction: {
				questionMarkdown:
					"Dự đoán trước khi cân: Biểu thức $x_1^2 + x_2^2$ được biến đổi theo Tổng $S = x_1 + x_2$ và Tích $P = x_1 x_2$ theo hằng đẳng thức nào?",
				options: [
					"x₁² + x₂² = (x₁ + x₂)² - 2x₁x₂ = S² - 2P",
					"x₁² + x₂² = (x₁ + x₂)² = S²",
					"x₁² + x₂² = (x₁ + x₂)² + 2x₁x₂ = S² + 2P"
				],
				correctOptionIndex: 0,
				explanationMarkdown:
					"Vì $(x_1 + x_2)^2 = x_1^2 + 2x_1x_2 + x_2^2$ nên muốn giữ lại $x_1^2 + x_2^2$ ta phải trừ đi $2x_1x_2$, tức là $S^2 - 2P$."
			},
			leftPanLabel: "Vế trái: x₁² + x₂² (với S = 5, P = 3)",
			rightPanLabel: "Đĩa cân phải: Giá trị S² - 2P",
			initialRightWeight: 25,
			targetRightWeight: 19,
			stepWeight: 2,
			unitLabel: "đơn vị",
			deductionTakeawayMarkdown:
				"**Kỹ thuật cốt lõi thi vào Lớp 10:** Luôn kiểm tra điều kiện có nghiệm $\\Delta \\ge 0$ trước, sau đó thay $S = x_1 + x_2 = -\\frac{b}{a}$ và $P = x_1 x_2 = \\frac{c}{a}$ vào $x_1^2 + x_2^2 = S^2 - 2P$."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-viete-sum-sq"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-viete-sum-sq"),
					targetSymbol: "A = x₁² + x₂²",
					promptQuestion:
						"Mục tiêu là tính A = x₁² + x₂² không cần giải nghiệm. Hằng đẳng thức nào đưa A về Tổng S và Tích P?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-viete-s2-2p"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-wrong-viete-s2")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-viete-s2-2p"),
					formulaLatex: "x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2 = S^2 - 2P",
					explanation:
						"Thêm bớt 2x₁x₂ để tạo bình phương của một tổng S² rồi trừ 2P.",
					representationMode: "symbolic_formula",
					visualCueText: "S = -b/a = 5, P = c/a = 3 => S² - 2P = 25 - 6 = 19",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-viete-sum"),
						BackwardNodeId.makeUnsafe("given-viete-prod")
					],
					distractorHint: undefined
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-wrong-viete-s2"),
					formulaLatex: "x_1^2 + x_2^2 = (x_1 + x_2)^2 = S^2",
					explanation: "Bình phương tổng bằng tổng hai bình phương.",
					representationMode: "symbolic_formula",
					requiredNodeIds: [],
					distractorHint:
						"Thiếu lượng -2x₁x₂! Nhớ rằng (x₁ + x₂)² = x₁² + 2x₁x₂ + x₂²."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-viete-sum"),
					factLabel: "Theo Viète: S = x₁ + x₂ = -b/a = 5",
					valueText: "S = 5"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-viete-prod"),
					factLabel: "Theo Viète: P = x₁ · x₂ = c/a = 3",
					valueText: "P = 3"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description:
						"Kiểm tra biệt thức Δ = (-5)² - 4·1·3 = 13 > 0 nên phương trình có 2 nghiệm phân biệt.",
					latexExpression: "\\Delta = 25 - 12 = 13 > 0"
				},
				{
					stepNumber: 2,
					description: "Áp dụng hệ thức Viète tính tổng và tích hai nghiệm.",
					latexExpression: "S = x_1 + x_2 = 5;\\quad P = x_1 x_2 = 3"
				},
				{
					stepNumber: 3,
					description: "Thay S và P vào biểu thức đối xứng.",
					latexExpression:
						"A = x_1^2 + x_2^2 = S^2 - 2P = 5^2 - 2 \\cdot 3 = 19"
				}
			],
			finalAnswerText: "19"
		},
		problemTypes: [
			{
				typeId: "type-math9-viete-symmetric",
				title: "Dạng 1: Biểu thức đối xứng giữa hai nghiệm trong đề thi vào Lớp 10",
				recognitionSignals:
					"Đề bài cho phương trình bậc hai ax² + bx + c = 0 và yêu cầu tính hoặc tìm tham số m thỏa mãn hệ thức đối xứng như x₁² + x₂², 1/x₁ + 1/x₂, |x₁ - x₂|.",
				problemStatementMarkdown:
					"Cho phương trình $x^2 - 6x + m = 0$. Tìm giá trị của tham số $m$ để phương trình có hai nghiệm $x_1, x_2$ thỏa mãn $x_1^2 + x_2^2 = 20$.",
				methods: [
					{
						methodId: "method-viete-standard-sp",
						label: "Hướng 1: Đưa về Tổng S, Tích P kết hợp điều kiện Δ ≥ 0",
						whenToUse: "Áp dụng cho mọi bài toán biểu thức đối xứng hai nghiệm.",
						comparisonNote: "An toàn, ăn trọn điểm trình bày tự luận thi vào 10.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-find-m-viete"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-find-m-viete"),
									targetSymbol: "Tham số m",
									promptQuestion: "Làm sao tìm m từ hệ thức x₁² + x₂² = 20 và S = 6, P = m?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-sub-sp-m"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-sub-sp-m"),
									formulaLatex: "S^2 - 2P = 20 \\Leftrightarrow 6^2 - 2m = 20 \\Rightarrow m = 8",
									explanation: "Thay S = 6, P = m và đối chiếu điều kiện Δ' = 9 - m ≥ 0 (m ≤ 9).",
									representationMode: "symbolic_formula",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-s6-pm")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-s6-pm"),
									factLabel: "S = 6, P = m và Δ' = 9 - m ≥ 0",
									valueText: "m = 8"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Điều kiện có nghiệm: Δ' = 9 - m ≥ 0 ⇔ m ≤ 9.",
									latexExpression: "m \\le 9"
								},
								{
									stepNumber: 2,
									description: "Thay S = 6, P = m vào S² - 2P = 20 tìm được m = 8 (thỏa mãn).",
									latexExpression: "36 - 2m = 20 \\Leftrightarrow m = 8"
								}
							],
							finalAnswerText: "m = 8"
						}
					},
					{
						methodId: "method-viete-diff-square",
						label: "Hướng 2: Biến đổi thông qua bình phương hiệu (x₁ - x₂)² = S² - 4P",
						whenToUse: "Khi đề bài xuất hiện hiệu hai nghiệm |x₁ - x₂| hoặc khoảng cách giữa hai hoành độ giao điểm Parabol - Đường thẳng.",
						comparisonNote: "Tránh phải chia trường hợp dấu giá trị tuyệt đối nhờ bình phương hai vế.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-diff-roots"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-diff-roots"),
									targetSymbol: "(x₁ - x₂)²",
									promptQuestion: "Biểu diễn (x₁ - x₂)² theo S và P như thế nào?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-s2-4p"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-s2-4p"),
									formulaLatex: "(x_1 - x_2)^2 = (x_1 + x_2)^2 - 4x_1x_2 = S^2 - 4P",
									explanation: "Với S = 6, m = 8 thì (x₁ - x₂)² = 36 - 32 = 4.",
									representationMode: "symbolic_formula",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-s6-p8")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-s6-p8"),
									factLabel: "S = 6, P = 8",
									valueText: "m = 8"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Áp dụng S² - 2P = 20 suy ra m = 8.",
									latexExpression: "m = 8"
								}
							],
							finalAnswerText: "m = 8"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "math9-viete-ex-basic",
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Tính tổng bình phương hai nghiệm",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math9-viete-basic"),
							promptMarkdown:
								"Gọi $x_1, x_2$ là hai nghiệm của phương trình $x^2 - 7x + 10 = 0$. Tính giá trị biểu thức $A = x_1^2 + x_2^2$.",
							expectedNumericAnswer: 29,
							tolerance: 0,
							explanationMarkdown:
								"Theo hệ thức Viète: $S = x_1 + x_2 = 7, P = x_1 x_2 = 10$. Ta có $A = S^2 - 2P = 7^2 - 2 \\times 10 = 29$."
						},
						solutionMethods: [
							{
								methodId: "m1-math9-basic",
								label: "Hướng 1: Thay trực tiếp vào S² - 2P",
								whenToUse: "Khi phương trình có hệ số tường minh.",
								comparisonNote: "Không cần tìm từng nghiệm lẻ.",
								steps: [
									{
										stepNumber: 1,
										description: "A = 7² - 2·10 = 29.",
										latexExpression: "A = 29"
									}
								]
							}
						]
					},
					{
						exerciseId: "math9-viete-ex-inter",
						difficulty: "intermediate",
						title: "Bài 2 (Vận dụng): Tính tổng nghịch đảo hai nghiệm 1/x₁ + 1/x₂",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-math9-viete-inter"),
							promptMarkdown:
								"Cho phương trình $x^2 - 8x + 4 = 0$ có hai nghiệm dương $x_1, x_2$. Giá trị của biểu thức $B = \\frac{1}{x_1} + \\frac{1}{x_2}$ bằng bao nhiêu?",
							options: ["$2$", "$4$", "$\\frac{1}{2}$", "$12$"],
							correctOptionIndex: 0,
							explanationMarkdown:
								"Quy đồng mẫu số: $B = \\frac{x_1 + x_2}{x_1 x_2} = \\frac{S}{P} = \\frac{8}{4} = 2$."
						},
						solutionMethods: [
							{
								methodId: "m1-math9-inter",
								label: "Hướng 1: Quy đồng mẫu số đưa về S / P",
								whenToUse: "Khi gặp biểu thức phân thức đối xứng.",
								comparisonNote: "Tử số là S = 8, mẫu số là P = 4.",
								steps: [
									{
										stepNumber: 1,
										description: "B = S / P = 8 / 4 = 2.",
										latexExpression: "B = 2"
									}
								]
							}
						]
					},
					{
						exerciseId: "math9-viete-ex-adv",
						difficulty: "advanced",
						title: "Bài 3 (Nâng cao - Bẫy điều kiện Δ thi vào 10): Tìm tham số m",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math9-viete-adv"),
							promptMarkdown:
								"Cho phương trình $x^2 - 4x + m - 1 = 0$. Tìm giá trị của $m$ để phương trình có hai nghiệm $x_1, x_2$ thỏa mãn $x_1^2 + x_2^2 = 10$.",
							expectedNumericAnswer: 4,
							tolerance: 0,
							explanationMarkdown:
								"Điều kiện $\\Delta' = 4 - (m - 1) = 5 - m \\ge 0 \\Leftrightarrow m \\le 5$. Theo Viète: $S = 4, P = m - 1$. Từ $S^2 - 2P = 10 \\Rightarrow 16 - 2(m - 1) = 10 \\Rightarrow m - 1 = 3 \\Rightarrow m = 4$ (thỏa mãn $m \\le 5$)."
						},
						solutionMethods: [
							{
								methodId: "m1-math9-adv",
								label: "Hướng 1: Kiểm tra Δ' ≥ 0 kết hợp S² - 2P = 10",
								whenToUse: "Bài toán tìm tham số m trong câu cuối bài Hàm số - Phương trình thi vào 10.",
								comparisonNote: "Luôn đối chiếu điều kiện m ≤ 5 ở bước cuối.",
								steps: [
									{
										stepNumber: 1,
										description: "Giải 16 - 2(m - 1) = 10 được m = 4 ≤ 5.",
										latexExpression: "m = 4"
									}
								]
							}
						]
					}
				]
			}
		]
	})
]

export const PRIMARY_AND_MIDDLE_SEED_PACKS: ReadonlyArray<ConceptPack> =
	RAW_PRIMARY_AND_MIDDLE_SEED_PACKS.map(diversifyConceptPackOptions)

