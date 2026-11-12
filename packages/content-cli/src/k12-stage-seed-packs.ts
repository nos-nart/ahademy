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

const RAW_PRIMARY_AND_MIDDLE_SEED_PACKS_EN: ReadonlyArray<ConceptPack> = [
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("math-5-sum-ratio-bar-model"),
		version: 1,
		stage: "primary",
		gradeOrTrack: "grade_5",
		subject: "math",
		topicSlug: "tong-ti-so-do-doan-thang",
		title: "Sum-Ratio Word Problems with Visual Bar Models (Grade 6 Magnet Prep)",
		eli5Block: {
			summaryQuestion:
				"ELI5: How does drawing equal bar segments solve for two unknown numbers without using algebra?",
			bodyMarkdown:
				"Imagine each **equal bar unit** is a gift box holding the exact same number of marbles. If An has 2 boxes and Binh has 3 boxes, together they have $2 + 3 = 5$ identical boxes. When we know all 5 boxes hold 50 marbles in total, dividing 50 equally among 5 boxes immediately tells us **1 box holds 10 marbles**!"
		},
		realWorldHook: {
			phenomenonQuestion:
				"How do bubble-tea chefs or civil engineers keep exact ingredient ratios whether mixing a single cup or a giant tank?",
			explanationMarkdown:
				"When mixing 500 ml of milk tea at a 2-to-3 ratio of tea base to fresh milk, there are $2 + 3 = 5$ equal parts in total. Each unit part equals $500 : 5 = 100\\text{ ml}$, giving $200\\text{ ml}$ of tea and $300\\text{ ml}$ of milk."
		},
		analogyBlock: {
			title: "Each unit bar segment is a Lego brick of identical length",
			bodyMarkdown:
				"Joining An's 2 Lego bricks end-to-end with Binh's 3 Lego bricks forms a single bar 5 bricks long. Knowing the total length lets you divide by the total number of bricks to find the length of 1 unit brick."
		},
		interactiveLab: {
			_tag: "BarModelManipulative",
			title: "Interactive Bar Model: Split 50 Marbles in a 2:3 Ratio",
			instructionMarkdown:
				"Click **+ / -** to adjust the equal bar segments for An (2 parts) and Binh (3 parts) so the bar model matches the 2:3 ratio and 50 total marbles.",
			prediction: {
				questionMarkdown:
					"Predict before building the bar model: If An has 2 equal parts and Binh has 3 equal parts, into how many equal parts is the total of 50 marbles divided?",
				options: [
					"5 equal parts (10 marbles per part)",
					"6 equal parts (multiplying 2 by 3)",
					"1 equal part (subtracting 2 from 3)"
				],
				correctOptionIndex: 0,
				explanationMarkdown:
					"Because we know the **sum** of both quantities, we add An's parts and Binh's parts: $2 + 3 = 5$ equal parts. One unit part is $50 : 5 = 10$ marbles."
			},
			totalLabel: "Total marbles of An and Binh",
			totalValue: 50,
			unitNoun: "marbles",
			segments: [
				{
					segmentId: "an",
					label: "An's marbles",
					initialPartsCount: 1,
					targetPartsCount: 2
				},
				{
					segmentId: "binh",
					label: "Binh's marbles",
					initialPartsCount: 1,
					targetPartsCount: 3
				}
			],
			deductionTakeawayMarkdown:
				"**Golden Rule for Sum-Ratio Bar Models:** Step 1 finds the **Total Equal Parts** ($a + b$). Step 2 finds the **Value of 1 Unit Part** ($\\text{Sum} : \\text{Total Parts}$). Step 3 multiplies by each person's number of parts."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-an-marbles"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-an-marbles"),
					targetSymbol: "An's Marbles",
					promptQuestion:
						"Our goal is finding An's marbles (2 equal parts). Which bar-model rule computes An's quantity directly?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-find-part-value"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-wrong-diff-parts")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-find-part-value"),
					formulaLatex:
						"\\text{An's Marbles} = [\\text{Sum} : (2 + 3)] \\times 2",
					explanation:
						"Divide the total sum by the total number of equal parts to find 1 unit part, then multiply by An's 2 parts.",
					representationMode: "pictorial_bar",
					visualCueText: "An: [1 part][1 part] | Binh: [1 part][1 part][1 part] (Total 5 parts = 50)",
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
						"\\text{An's Marbles} = [\\text{Sum} : (3 - 2)] \\times 2",
					explanation: "Divide the total sum by the difference of parts.",
					representationMode: "pictorial_bar",
					visualCueText: "Confusing Sum-Ratio with Difference-Ratio",
					requiredNodeIds: [],
					distractorHint:
						"The problem gives the SUM (50 marbles), not the difference, so you must divide by the sum of parts (2 + 3 = 5)."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-sum-50"),
					factLabel: "Total marbles of both friends = 50",
					valueText: "50 marbles"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-ratio-2-3"),
					factLabel: "Ratio of An's marbles to Binh's marbles = 2/3",
					valueText: "2 : 3"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Find the total number of equal parts on the bar model.",
					latexExpression: "2 + 3 = 5\\text{ (parts)}"
				},
				{
					stepNumber: 2,
					description: "Find the value of 1 unit part.",
					latexExpression: "50 : 5 = 10\\text{ (marbles)}"
				},
				{
					stepNumber: 3,
					description: "Compute An's marbles (2 parts) and Binh's marbles (3 parts).",
					latexExpression:
						"\\text{An} = 10 \\times 2 = 20\\text{ (marbles)};\\quad \\text{Binh} = 10 \\times 3 = 30\\text{ (marbles)}"
				}
			],
			finalAnswerText: "An: 20 marbles; Binh: 30 marbles"
		},
		problemTypes: [
			{
				typeId: "type-primary-sum-ratio-standard",
				title: "Type 1: Standard and Hidden-Sum Bar Model Problems (Grade 6 CLC Entrance)",
				recognitionSignals:
					"The problem states a sum (or rectangle perimeter = 2 × sum of length and width, or average) together with a ratio between two quantities.",
				problemStatementMarkdown:
					"A rectangular garden has a perimeter of $120\\text{ m}$, and its width is $\\frac{2}{3}$ of its length. Find the area of the garden.",
				methods: [
					{
						methodId: "method-bar-model-unit",
						label: "Method 1: Equal-Part Bar Model & Unit Value",
						whenToUse:
							"Best for clear step-by-step written solutions on Grade 5 and Grade 6 entrance exams.",
						comparisonNote:
							"Visual and prevents mixing up numerator and denominator parts.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-garden-area"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-garden-area"),
									targetSymbol: "Area S",
									promptQuestion:
										"To find the rectangle's area from perimeter 120 m and ratio 2/3, which sum do we compute first?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe(
										"rule-half-perimeter-bar"
									),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-half-perimeter-bar"),
									formulaLatex:
										"\\text{Semi-perimeter} = 120 : 2 = 60\\text{ m (5 equal parts)}",
									explanation:
										"Convert perimeter to semi-perimeter (width + length) and divide into 5 equal parts.",
									representationMode: "pictorial_bar",
									visualCueText: "Width (2 parts) + Length (3 parts) = 60 m",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-perimeter-120")
									]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-perimeter-120"),
									factLabel: "Perimeter = 120 m, width/length ratio = 2/3",
									valueText: "Width = 24 m, Length = 36 m"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Find the semi-perimeter (sum of length and width).",
									latexExpression: "120 : 2 = 60\\text{ (m)}"
								},
								{
									stepNumber: 2,
									description:
										"Total equal parts = 2 + 3 = 5. Value of 1 part = 60 : 5 = 12 m.",
									latexExpression:
										"\\text{Width} = 12 \\times 2 = 24\\text{ m};\\quad \\text{Length} = 12 \\times 3 = 36\\text{ m}"
								},
								{
									stepNumber: 3,
									description: "Compute the area of the garden.",
									latexExpression:
										"S = 24 \\times 36 = 864\\text{ (m}^2\\text{)}"
								}
							],
							finalAnswerText: "864 m²"
						}
					},
					{
						methodId: "method-fraction-of-sum",
						label: "Method 2: Fraction-of-Total Shortcut (Rapid Sprint Mode)",
						whenToUse:
							"When solving timed multiple-choice or short-response sprint questions.",
						comparisonNote:
							"Directly computes width as 2/5 of the semi-perimeter.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-garden-fast"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-garden-fast"),
									targetSymbol: "Width & Length",
									promptQuestion:
										"If Width : Length = 2 : 3, what fraction of the semi-perimeter does the width represent?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe(
										"rule-fraction-sum"
									),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-fraction-sum"),
									formulaLatex:
										"\\text{Width} = \\frac{2}{2+3} \\times 60 = 24\\text{ m}",
									explanation:
										"Width is 2/5 of the sum and length is 3/5 of the sum.",
									representationMode: "pictorial_bar",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-half-p-60")
									]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-half-p-60"),
									factLabel: "Semi-perimeter = 60 m",
									valueText: "S = 864 m²"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description:
										"Compute Width = (2/5) × 60 = 24 m and Length = (3/5) × 60 = 36 m.",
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
						title: "Exercise 1 (Basic): Two Numbers with Sum 72 and Ratio 4/5",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math5-sr-basic"),
							promptMarkdown:
								"The sum of two numbers is $72$, and the ratio of the smaller number to the larger number is $\\frac{4}{5}$. Find the smaller number.",
							expectedNumericAnswer: 32,
							tolerance: 0,
							explanationMarkdown:
								"Total equal parts = $4 + 5 = 9$ parts. Smaller number = $(72 : 9) \\times 4 = 32$."
						},
						solutionMethods: [
							{
								methodId: "m1-math5-basic",
								label: "Method 1: 9-Part Bar Model",
								whenToUse: "When sum and ratio are given directly.",
								comparisonNote: "1 unit part = 72 : 9 = 8.",
								steps: [
									{
										stepNumber: 1,
										description: "Compute 72 : (4 + 5) × 4 = 32.",
										latexExpression: "32"
									}
								]
							}
						]
					},
					{
						exerciseId: "math5-sr-ex-inter",
						difficulty: "intermediate",
						title: "Exercise 2 (Intermediate): Hidden Sum from Average and Ratio",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-math5-sr-inter"),
							promptMarkdown:
								"The average number of books on two shelves is $45$. The top shelf has $\\frac{2}{3}$ as many books as the bottom shelf. How many books are on the bottom shelf?",
							options: ["$54$ books", "$27$ books", "$36$ books", "$60$ books"],
							correctOptionIndex: 0,
							explanationMarkdown:
								"Total books = $45 \\times 2 = 90$. Total equal parts = $2 + 3 = 5$. Bottom shelf = $(90 : 5) \\times 3 = 54$ books."
						},
						solutionMethods: [
							{
								methodId: "m1-math5-inter",
								label: "Method 1: Recover Sum from Average then Apply Bar Model",
								whenToUse: "When the sum is given indirectly via the arithmetic mean.",
								comparisonNote: "Multiply average by 2 before dividing by total parts.",
								steps: [
									{
										stepNumber: 1,
										description: "Sum = 45 × 2 = 90; Bottom shelf = (90 : 5) × 3 = 54.",
										latexExpression: "54\\text{ books}"
									}
								]
							}
						]
					},
					{
						exerciseId: "math5-sr-ex-adv",
						difficulty: "advanced",
						title: "Exercise 3 (Advanced - Grade 6 CLC Entrance): Internal Transfer Invariant Sum",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math5-sr-adv"),
							promptMarkdown:
								"Two bags contain $84$ marbles in total. If $6$ marbles are moved from the first bag to the second bag, the first bag then has $\\frac{3}{4}$ as many marbles as the second bag. How many marbles were in the first bag initially?",
							expectedNumericAnswer: 42,
							tolerance: 0,
							explanationMarkdown:
								"Moving marbles between the two bags leaves the **total sum unchanged** at $84$. After the transfer, the first bag has $[84 : (3 + 4)] \\times 3 = 36$ marbles, so initially it had $36 + 6 = 42$ marbles."
						},
						solutionMethods: [
							{
								methodId: "m1-math5-adv",
								label: "Method 1: Conservation of Total Sum Under Internal Transfer",
								whenToUse: "When items are transferred from one group to another.",
								comparisonNote: "Total sum stays 84 before and after the transfer.",
								steps: [
									{
										stepNumber: 1,
										description: "Compute final count in Bag 1: (84 : 7) × 3 = 36, then add back 6.",
										latexExpression: "36 + 6 = 42\\text{ (marbles)}"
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
		title: "Simple Electric Circuits: Conductors and Insulators (Grade 5 Science)",
		eli5Block: {
			summaryQuestion:
				"ELI5: Why are electrical wires made of copper on the inside but wrapped in plastic on the outside?",
			bodyMarkdown:
				"Electric current is like traffic flowing along a highway. **Copper** is a smooth open highway that lets electricity flow easily to light up a bulb (**conductor**). **Plastic** is a safety barrier that keeps electricity from leaking out when you touch the cord (**insulator**)."
		},
		realWorldHook: {
			phenomenonQuestion:
				"Why do electricians wear thick rubber gloves and stand on dry insulating mats when repairing power lines?",
			explanationMarkdown:
				"Rubber and dry plastic are electrical insulators that block current from passing through the electrician's body to the ground."
		},
		analogyBlock: {
			title: "A closed circuit works like a continuous looping water pipe",
			bodyMarkdown:
				"For a waterwheel to spin, water must flow in a complete loop from the pump through the pipe and back. If a valve is closed (open switch) or a solid wooden plug blocks the pipe (insulator), the flow stops immediately."
		},
		interactiveLab: {
			_tag: "LogicTileSorterManipulative",
			title: "Hands-On Classification Lab: Which Objects Light the Bulb?",
			instructionMarkdown:
				"Sort each test object into **Electrical Conductor (Bulb Lights)** or **Electrical Insulator (Bulb Off)** when clipped across the test gap of a circuit.",
			prediction: {
				questionMarkdown:
					"Predict before testing: What condition is required for the bulb in a simple circuit to light up?",
				options: [
					"The circuit must form a closed loop and the test object bridging the gap must be an electrical conductor",
					"Connecting just one wire from the positive battery terminal to the bulb is enough",
					"Inserting a dry plastic ruler between the copper wires boosts bulb brightness"
				],
				correctOptionIndex: 0,
				explanationMarkdown:
					"Electric current only flows through a **closed circuit** from the battery through conducting materials and the bulb back to the other terminal."
			},
			buckets: [
				{
					bucketId: "conductor",
					label: "Electrical Conductor (Bulb Lights)"
				},
				{
					bucketId: "insulator",
					label: "Electrical Insulator (Bulb Off)"
				}
			],
			tiles: [
				{
					tileId: "tile-copper-key",
					label: "Copper key",
					correctBucketId: "conductor"
				},
				{
					tileId: "tile-plastic-ruler",
					label: "Dry plastic ruler",
					correctBucketId: "insulator"
				},
				{
					tileId: "tile-iron-clip",
					label: "Steel paperclip",
					correctBucketId: "conductor"
				},
				{
					tileId: "tile-rubber-eraser",
					label: "Rubber eraser",
					correctBucketId: "insulator"
				}
			],
			deductionTakeawayMarkdown:
				"**Experimental Conclusion:** Metals (copper, aluminum, iron) are **electrical conductors** that complete the loop and light the bulb; dry plastic, rubber, glass, and dry wood are **electrical insulators** that block current."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-bulb-light"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-bulb-light"),
					targetSymbol: "Bulb Lights Up",
					promptQuestion:
						"For the bulb in our test circuit to light up, which circuit condition must hold?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-closed-conductor"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-open-insulator")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-closed-conductor"),
					formulaLatex:
						"\\text{Battery (+)} \\rightarrow \\text{Conductor} \\rightarrow \\text{Bulb} \\rightarrow \\text{Battery (-)}",
					explanation:
						"Current flows in an unbroken closed loop through conductors from the positive terminal through the bulb to the negative terminal.",
					representationMode: "concrete_visual",
					visualCueText: "[Battery +] ===(Closed Copper Loop)===> (Lit Bulb) ===> [Battery -]",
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
						"\\text{Battery} \\rightarrow \\text{Plastic Insulator} \\rightarrow \\text{Bulb}",
					explanation: "Bridging the gap with an insulating plastic bar.",
					representationMode: "concrete_visual",
					visualCueText: "[Battery +] ===[Plastic Blocks Flow]===> (Bulb Off)",
					requiredNodeIds: [],
					distractorHint:
						"Plastic is an electrical insulator, leaving the circuit open so current cannot reach the bulb."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-battery-ok"),
					factLabel: "1.5V battery is charged and connected to both terminals",
					valueText: "1.5V Battery"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-copper-bridge"),
					factLabel: "Test gap is bridged by a conducting metal bar",
					valueText: "Closed loop"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Verify the battery source and wire connections to both bulb terminals.",
					latexExpression: "\\text{Intact Battery + Conducting Wires}"
				},
				{
					stepNumber: 2,
					description:
						"Close the switch or bridge the gap with a metal conductor so current flows in a closed loop.",
					latexExpression: "\\text{Closed Circuit} \\Rightarrow \\text{Bulb Lights Up}"
				}
			],
			finalAnswerText: "A closed circuit bridged by a conductor lights the bulb"
		},
		problemTypes: [
			{
				typeId: "type-primary-circuit-diagnosis",
				title: "Type 1: Diagnosing Open vs Closed Circuits and Electrical Safety",
				recognitionSignals:
					"The problem describes a battery, switch, bulb, or inserted material and asks whether the bulb lights up or why an electrical part is safe.",
				problemStatementMarkdown:
					"Lan connects a battery, a bulb, and two copper wires, but forgets to strip the plastic insulation off the wire ends touching the bulb. Does the bulb light up, and why?",
				methods: [
					{
						methodId: "method-circuit-loop-check",
						label: "Method 1: Continuous Conducting Path Inspection",
						whenToUse: "When troubleshooting why a test circuit fails to light.",
						comparisonNote: "Checks every contact point for insulating barriers.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-lan-bulb"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-lan-bulb"),
									targetSymbol: "Bulb State",
									promptQuestion: "Why does leaving the plastic coating on the wire ends keep the bulb off?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-plastic-blocks"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-plastic-blocks"),
									formulaLatex: "\\text{Plastic Insulation} \\Rightarrow \\text{Open Circuit}",
									explanation: "The plastic jacket prevents the inner copper core from touching the bulb's metal contacts.",
									representationMode: "concrete_visual",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-unstripped-wire")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-unstripped-wire"),
									factLabel: "Wire ends are still covered in plastic insulation",
									valueText: "Bulb Off"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Plastic is an insulator that breaks the circuit at the contact point. Strip the ends so bare copper touches the bulb.",
									latexExpression: "\\text{Bulb Off (Open Circuit)}"
								}
							],
							finalAnswerText: "The bulb stays off because the plastic insulation creates an open circuit"
						}
					},
					{
						methodId: "method-material-substitution",
						label: "Method 2: Conductor vs Insulator Material Lookup",
						whenToUse: "When rapidly classifying everyday materials in multiple-choice questions.",
						comparisonNote: "Metals conduct; plastics, rubber, and dry wood insulate.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-mat-group"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-mat-group"),
									targetSymbol: "Material Group",
									promptQuestion: "Which material allows electric current to cross the contact junction?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-metal-contact"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-metal-contact"),
									formulaLatex: "\\text{Metals (Copper, Aluminum, Iron)} \\Rightarrow \\text{Conductor}",
									explanation: "Only direct metal-to-metal contact conducts current.",
									representationMode: "concrete_visual",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-copper-core")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-copper-core"),
									factLabel: "Copper core is inside the plastic jacket",
									valueText: "Strip plastic at both ends"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Expose the bare copper core at the terminals to complete the conducting loop.",
									latexExpression: "\\text{Direct Copper Contact} \\Rightarrow \\text{Bulb Lights}"
								}
							],
							finalAnswerText: "Strip the plastic coating at the wire ends so the copper core makes contact"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "sci5-circ-ex-basic",
						difficulty: "basic",
						title: "Exercise 1 (Basic): Identifying Classroom Conductors",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-sci5-circ-basic"),
							promptMarkdown:
								"Clipping which object below across the gap of a closed test circuit will make the bulb **light up**?",
							options: [
								"A small aluminum strip",
								"A dry plastic drinking straw",
								"A dry wooden popsicle stick",
								"A rubber band"
							],
							correctOptionIndex: 0,
							explanationMarkdown:
								"Aluminum is a metal conductor that allows electric current to pass through and light the bulb."
						},
						solutionMethods: [
							{
								methodId: "m1-sci5-basic",
								label: "Method 1: Metal vs Non-Metal Insulator Check",
								whenToUse: "When testing everyday classroom objects.",
								comparisonNote: "Aluminum is the only metal among the four choices.",
								steps: [
									{
										stepNumber: 1,
										description: "Select the aluminum strip because aluminum is an electrical conductor.",
										latexExpression: "\\text{Aluminum strip}"
									}
								]
							}
						]
					},
					{
						exerciseId: "sci5-circ-ex-inter",
						difficulty: "intermediate",
						title: "Exercise 2 (Intermediate): Inside and Outside of a Wall Switch",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-sci5-circ-inter"),
							promptMarkdown:
								"In a household light switch, what materials are used for the outer button touched by your hand and the inner contact blades?",
							options: [
								"Outer button of insulating plastic; inner contact blades of conducting copper",
								"Both outer button and inner blades made of conducting copper",
								"Both outer button and inner blades made of insulating plastic",
								"Outer button of aluminum; inner blades of rubber"
							],
							correctOptionIndex: 0,
							explanationMarkdown:
								"The outer cover must be insulating plastic to protect the user's hand, while the inner blades must be conducting copper to close the circuit."
						},
						solutionMethods: [
							{
								methodId: "m1-sci5-inter",
								label: "Method 1: Safety Insulation vs Current Conduction Roles",
								whenToUse: "When analyzing household electrical components.",
								comparisonNote: "Insulate the outside for human touch; conduct on the inside for the loop.",
								steps: [
									{
										stepNumber: 1,
										description: "Plastic outer cover + copper inner contact blades.",
										latexExpression: "\\text{Plastic Cover + Copper Contacts}"
									}
								]
							}
						]
					},
					{
						exerciseId: "sci5-circ-ex-adv",
						difficulty: "advanced",
						title: "Exercise 3 (Advanced): Counting Lit Bulbs in a Series Loop with an Insulator",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-sci5-circ-adv"),
							promptMarkdown:
								"A series circuit contains 1 battery, 2 identical bulbs, and a piece of dry cardboard inserted between the two bulbs. When the switch is closed, how many bulbs light up?",
							expectedNumericAnswer: 0,
							tolerance: 0,
							explanationMarkdown:
								"Because dry cardboard is an **electrical insulator**, the series loop is broken (open circuit) and no current flows through either bulb. Exactly $0$ bulbs light up."
						},
						solutionMethods: [
							{
								methodId: "m1-sci5-adv",
								label: "Method 1: Open Series Loop Rule",
								whenToUse: "When an insulator interrupts a single-loop series circuit.",
								comparisonNote: "An open break anywhere in a series loop stops current everywhere.",
								steps: [
									{
										stepNumber: 1,
										description: "Dry cardboard opens the loop so both bulbs stay off (0 bulbs lit).",
										latexExpression: "0\\text{ bulbs}"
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
		title: "Density and Archimedes Buoyancy Force (Grade 8 Natural Science)",
		eli5Block: {
			summaryQuestion:
				"ELI5: Why does a steel cargo ship weighing thousands of tons float on the ocean while a tiny steel marble sinks right to the bottom?",
			bodyMarkdown:
				"Water pushes upward on any submerged object with a force equal to the **weight of the water displaced by the object**. A solid steel marble displaces only a tiny drop of water, so the upward push is small. A hollow ship hull displaces thousands of tons of seawater, generating an enormous Archimedes buoyant force that holds the entire ship afloat!"
		},
		realWorldHook: {
			phenomenonQuestion:
				"How can a submarine dive deep into the ocean and resurface without using upward propellers?",
			explanationMarkdown:
				"Submarines use ballast tanks. Flooding the tanks with seawater increases the submarine's weight $P$ above the buoyant force $F_A$, making it dive. Pumping compressed air into the tanks expels the water so $P < F_A$, and the submarine rises."
		},
		analogyBlock: {
			title: "Pushing an inflated beach ball into a full bucket of water",
			bodyMarkdown:
				"The deeper you push the ball into the bucket, the more water spills over the rim and the harder the water pushes back against your hand. Larger submerged volume $V$ produces a larger buoyant force $F_A = d \\cdot V$."
		},
		interactiveLab: {
			_tag: "ParameterSandboxManipulative",
			title: "Grade 8 KHTN Lab: Tune Submerged Volume V to Balance a 20 N Load",
			instructionMarkdown:
				"Given water's specific weight $d = 10\\,000\\text{ N/m}^3$, drag the slider for submerged volume $V$ (in $\\text{dm}^3$, where $1\\text{ dm}^3 = 0.001\\text{ m}^3$ produces $10\\text{ N}$ of buoyancy) to reach an Archimedes buoyant force of $F_A = 20\\text{ N}$.",
			prediction: {
				questionMarkdown:
					"Predict before moving the slider: If the submerged volume $V$ of an object in water doubles, how does the Archimedes buoyant force $F_A = d \\cdot V$ change?",
				options: [
					"It doubles because buoyant force is directly proportional to the volume of displaced liquid",
					"It stays unchanged because buoyancy only depends on the object's mass",
					"It halves because the object is deeper"
				],
				correctOptionIndex: 0,
				explanationMarkdown:
					"From $F_A = d_{\\text{liquid}} \\cdot V_{\\text{submerged}}$, in the same liquid ($d$ constant), doubling $V_{\\text{submerged}}$ doubles $F_A$."
			},
			parameterSymbol: "V",
			parameterLabel: "Submerged volume in water",
			parameterUnit: "dm³",
			minValue: 0,
			maxValue: 5,
			stepValue: 1,
			initialValue: 1,
			targetValue: 2,
			outputLabel: "Archimedes Buoyant Force FA",
			outputUnit: "N",
			multiplier: 10,
			deductionTakeawayMarkdown:
				"**Archimedes' Principle (Grade 8 KHTN):** $F_A = d_{\\text{liquid}} \\cdot V_{\\text{submerged}}$. Every $1\\text{ dm}^3$ ($0.001\\text{ m}^3$) of water ($d = 10\\,000\\text{ N/m}^3$) displaced generates $10\\text{ N}$ of upward buoyant force."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-buoyancy-force"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-buoyancy-force"),
					targetSymbol: "FA",
					promptQuestion:
						"Our goal is computing the Archimedes buoyant force FA on an object in water. Which formula directly determines FA?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-archimedes-dv"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-wrong-object-weight")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-archimedes-dv"),
					formulaLatex: "F_A = d_{\\text{liquid}} \\cdot V_{\\text{submerged}}",
					explanation:
						"Archimedes buoyant force equals the specific weight of the liquid multiplied by the volume of liquid displaced.",
					representationMode: "symbolic_formula",
					visualCueText: "Each 1 dm³ (0.001 m³) of displaced water pushes upward with 10 N",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-water-d"),
						BackwardNodeId.makeUnsafe("given-submerged-v")
					],
					distractorHint: undefined
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-wrong-object-weight"),
					formulaLatex: "F_A = d_{\\text{object}} \\cdot V_{\\text{total}}",
					explanation: "Multiply the object's specific weight by its total volume.",
					representationMode: "symbolic_formula",
					requiredNodeIds: [],
					distractorHint:
						"Common trap: Use the specific weight of the LIQUID and the SUBMERGED volume, not the object's own specific weight."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-water-d"),
					factLabel: "Specific weight of water d = 10 000 N/m³",
					valueText: "10 000 N/m³"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-submerged-v"),
					factLabel: "Submerged volume V = 2 dm³ = 0.002 m³",
					valueText: "0.002 m³"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Convert the submerged volume from dm³ to SI units (m³).",
					latexExpression: "V_{\\text{submerged}} = 2\\text{ dm}^3 = 0.002\\text{ m}^3"
				},
				{
					stepNumber: 2,
					description: "Apply the Archimedes buoyancy formula.",
					latexExpression:
						"F_A = d_{\\text{water}} \\cdot V_{\\text{submerged}} = 10\\,000 \\times 0.002 = 20\\text{ (N)}"
				}
			],
			finalAnswerText: "20 N"
		},
		problemTypes: [
			{
				typeId: "type-khtn8-archimedes-equilibrium",
				title: "Type 1: Calculating Buoyant Force and Floating vs Sinking Equilibrium",
				recognitionSignals:
					"The problem gives object volume (cm³ or dm³), liquid specific weight, or spring scale readings in air vs submerged in water.",
				problemStatementMarkdown:
					"A metal block of volume $V = 400\\text{ cm}^3$ is completely submerged in water of specific weight $d = 10\\,000\\text{ N/m}^3$. Calculate the Archimedes buoyant force acting on the block.",
				methods: [
					{
						methodId: "method-archimedes-direct-si",
						label: "Method 1: Convert to SI (m³) and Apply FA = d · V",
						whenToUse: "When volume V and liquid specific weight d are given.",
						comparisonNote: "Standard written method for Grade 8 Natural Science.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-fa-400"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-fa-400"),
									targetSymbol: "FA",
									promptQuestion: "How do we compute FA from V = 400 cm³ and d = 10 000 N/m³?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-fa-si"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-fa-si"),
									formulaLatex: "F_A = 10\\,000 \\times (400 \\times 10^{-6}) = 4\\text{ N}",
									explanation: "Convert 400 cm³ = 0.0004 m³ and multiply by 10 000 N/m³.",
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
									description: "Convert V = 400 cm³ = 0.0004 m³ and compute FA = 10 000 × 0.0004 = 4 N.",
									latexExpression: "F_A = 4\\text{ (N)}"
								}
							],
							finalAnswerText: "4 N"
						}
					},
					{
						methodId: "method-dynamometer-diff",
						label: "Method 2: Spring Scale Reading Difference FA = P - F_apparent",
						whenToUse: "When lab measurements give weight in air P and apparent weight in liquid F.",
						comparisonNote: "Finds FA in a single subtraction without needing volume first.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-fa-spring"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-fa-spring"),
									targetSymbol: "FA",
									promptQuestion: "When an object is submerged in water, what does the drop in spring scale reading equal?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-spring-diff"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-spring-diff"),
									formulaLatex: "F_A = P_{\\text{air}} - F_{\\text{water}}",
									explanation: "The apparent weight loss equals the upward buoyant force.",
									representationMode: "pictorial_bar",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-spring-readings")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-spring-readings"),
									factLabel: "Spring scale difference P - F = 4 N",
									valueText: "4 N"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Subtract the submerged scale reading from the weight in air.",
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
						title: "Exercise 1 (Basic): Buoyant Force from Spring Scale Readings",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-khtn8-arch-basic"),
							promptMarkdown:
								"An object hung on a spring scale reads $12\\text{ N}$ in air. When completely submerged in water, the scale reads $7\\text{ N}$. What is the magnitude of the Archimedes buoyant force (in Newtons)?",
							expectedNumericAnswer: 5,
							tolerance: 0.01,
							explanationMarkdown:
								"$F_A = P - F = 12 - 7 = 5\\text{ N}$."
						},
						solutionMethods: [
							{
								methodId: "m1-khtn8-basic",
								label: "Method 1: Apparent Weight Loss",
								whenToUse: "When scale readings in air and water are given.",
								comparisonNote: "Direct subtraction.",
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
						title: "Exercise 2 (Intermediate): Comparing Buoyancy on Equal Volumes of Different Metals",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-khtn8-arch-inter"),
							promptMarkdown:
								"An aluminum block and a lead block of the **exact same volume** $V$ are completely submerged in the same tank of water. Which statement comparing their Archimedes buoyant forces is correct?",
							options: [
								"Both blocks experience the exact same buoyant force because they displace equal volumes of water",
								"The lead block experiences a larger buoyant force because lead is denser",
								"The aluminum block experiences a larger buoyant force because aluminum is lighter",
								"Cannot be compared without knowing the depth"
							],
							correctOptionIndex: 0,
							explanationMarkdown:
								"Since $F_A = d_{\\text{water}} \\cdot V_{\\text{submerged}}$, both blocks are fully submerged in the same water with equal volume $V$, so they experience equal buoyant forces."
						},
						solutionMethods: [
							{
								methodId: "m1-khtn8-inter",
								label: "Method 1: Independent Variable Check in FA = d_liquid · V_submerged",
								whenToUse: "When comparing buoyant forces across objects of different materials.",
								comparisonNote: "FA does not depend on the object's own density.",
								steps: [
									{
										stepNumber: 1,
										description: "Equal d_water and equal V_submerged imply FA1 = FA2.",
										latexExpression: "F_{A1} = F_{A2}"
									}
								]
							}
						]
					},
					{
						exerciseId: "khtn8-arch-ex-adv",
						difficulty: "advanced",
						title: "Exercise 3 (Advanced): Percentage of Submerged Volume for a Floating Wooden Block",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-khtn8-arch-adv"),
							promptMarkdown:
								"A wooden block of density $D_{\\text{wood}} = 600\\text{ kg/m}^3$ floats in equilibrium on water of density $D_{\\text{water}} = 1000\\text{ kg/m}^3$. What percentage ($\\%$) of the block's volume is submerged below the waterline?",
							expectedNumericAnswer: 60,
							tolerance: 0.1,
							explanationMarkdown:
								"At floating equilibrium: $P = F_A \\Rightarrow D_{\\text{wood}} \\cdot V_{\\text{total}} = D_{\\text{water}} \\cdot V_{\\text{submerged}} \\Rightarrow \\frac{V_{\\text{submerged}}}{V_{\\text{total}}} = \\frac{600}{1000} = 60\\%$."
						},
						solutionMethods: [
							{
								methodId: "m1-khtn8-adv",
								label: "Method 1: Floating Force Balance P = FA",
								whenToUse: "When an object floats partially submerged at the surface.",
								comparisonNote: "Submerged volume fraction equals D_object / D_liquid.",
								steps: [
									{
										stepNumber: 1,
										description: "Compute V_submerged / V = D_wood / D_water = 600 / 1000 = 60%.",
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
		title: "Viète's Formulas and Symmetric Root Expressions (Grade 10 Entrance Prep)",
		eli5Block: {
			summaryQuestion:
				"ELI5: How do Viète's formulas give us the sum and product of two roots in 3 seconds without computing square roots of Δ?",
			bodyMarkdown:
				"Expanding $(x - x_1)(x - x_2) = x^2 - (x_1 + x_2)x + x_1 x_2$ shows that the coefficient of $x$ always holds the **sum of the roots** and the constant term always holds the **product of the roots**. So reading $a, b, c$ directly gives Sum $S = x_1 + x_2 = -\\frac{b}{a}$ and Product $P = x_1 x_2 = \\frac{c}{a}$!"
		},
		realWorldHook: {
			phenomenonQuestion:
				"If you know the perimeter and area of a rectangular plot, how do you immediately know the sum and product of its sides?",
			explanationMarkdown:
				"The semi-perimeter is the sum of the two sides $S = x_1 + x_2$ and the area is their product $P = x_1 x_2$. The two sides are the roots of $x^2 - Sx + P = 0$."
		},
		analogyBlock: {
			title: "Rewriting symmetric expressions is like building with two Lego blocks: Sum S and Product P",
			bodyMarkdown:
				"Every symmetric root expression such as $x_1^2 + x_2^2$ or $\\frac{1}{x_1} + \\frac{1}{x_2}$ can be rewritten purely in terms of Sum $S = x_1 + x_2$ and Product $P = x_1 x_2$, for example $x_1^2 + x_2^2 = S^2 - 2P$."
		},
		interactiveLab: {
			_tag: "BalanceScaleManipulative",
			title: "Grade 9 Algebra Balance: Match x₁² + x₂² = S² - 2P",
			instructionMarkdown:
				"For $x^2 - 5x + 3 = 0$, we have $S = x_1 + x_2 = 5$ and $P = x_1 x_2 = 3$, so the left pan $x_1^2 + x_2^2 = 5^2 - 2 \\times 3 = 19$. Adjust the right pan weight until the scale balances at **19**.",
			prediction: {
				questionMarkdown:
					"Predict before balancing: How is $x_1^2 + x_2^2$ expressed in terms of Sum $S = x_1 + x_2$ and Product $P = x_1 x_2$?",
				options: [
					"x₁² + x₂² = (x₁ + x₂)² - 2x₁x₂ = S² - 2P",
					"x₁² + x₂² = (x₁ + x₂)² = S²",
					"x₁² + x₂² = (x₁ + x₂)² + 2x₁x₂ = S² + 2P"
				],
				correctOptionIndex: 0,
				explanationMarkdown:
					"Since $(x_1 + x_2)^2 = x_1^2 + 2x_1x_2 + x_2^2$, isolating $x_1^2 + x_2^2$ requires subtracting $2x_1x_2$, giving $S^2 - 2P$."
			},
			leftPanLabel: "Left Pan: x₁² + x₂² (with S = 5, P = 3)",
			rightPanLabel: "Right Pan: Value of S² - 2P",
			initialRightWeight: 25,
			targetRightWeight: 19,
			stepWeight: 2,
			unitLabel: "units",
			deductionTakeawayMarkdown:
				"**Core Grade 10 Entrance Technique:** First verify root existence $\\Delta \\ge 0$, then substitute $S = x_1 + x_2 = -\\frac{b}{a}$ and $P = x_1 x_2 = \\frac{c}{a}$ into $x_1^2 + x_2^2 = S^2 - 2P$."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-viete-sum-sq"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-viete-sum-sq"),
					targetSymbol: "A = x₁² + x₂²",
					promptQuestion:
						"Our goal is computing A = x₁² + x₂² without solving for individual roots. Which identity rewrites A in terms of Sum S and Product P?",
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
						"Complete the square of the sum S² and subtract 2P.",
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
					explanation: "Square of the sum equals the sum of squares.",
					representationMode: "symbolic_formula",
					requiredNodeIds: [],
					distractorHint:
						"Missing the -2x₁x₂ term! Remember (x₁ + x₂)² = x₁² + 2x₁x₂ + x₂²."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-viete-sum"),
					factLabel: "By Viète: S = x₁ + x₂ = -b/a = 5",
					valueText: "S = 5"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-viete-prod"),
					factLabel: "By Viète: P = x₁ · x₂ = c/a = 3",
					valueText: "P = 3"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description:
						"Check discriminant Δ = (-5)² - 4·1·3 = 13 > 0 so two distinct real roots exist.",
					latexExpression: "\\Delta = 25 - 12 = 13 > 0"
				},
				{
					stepNumber: 2,
					description: "Apply Viète's formulas for the sum and product of the roots.",
					latexExpression: "S = x_1 + x_2 = 5;\\quad P = x_1 x_2 = 3"
				},
				{
					stepNumber: 3,
					description: "Substitute S and P into the symmetric identity.",
					latexExpression:
						"A = x_1^2 + x_2^2 = S^2 - 2P = 5^2 - 2 \\cdot 3 = 19"
				}
			],
			finalAnswerText: "19"
		},
		problemTypes: [
			{
				typeId: "type-math9-viete-symmetric",
				title: "Type 1: Symmetric Root Expressions in Grade 10 Entrance Exams",
				recognitionSignals:
					"The problem gives a quadratic equation ax² + bx + c = 0 and asks to evaluate or find parameter m satisfying symmetric relations like x₁² + x₂², 1/x₁ + 1/x₂, or |x₁ - x₂|.",
				problemStatementMarkdown:
					"Given the equation $x^2 - 6x + m = 0$, find the parameter $m$ so that the equation has two real roots $x_1, x_2$ satisfying $x_1^2 + x_2^2 = 20$.",
				methods: [
					{
						methodId: "method-viete-standard-sp",
						label: "Method 1: Rewrite via Sum S and Product P with Δ ≥ 0 Check",
						whenToUse: "Standard method for all symmetric root problems.",
						comparisonNote: "Earns full marks on written Grade 10 entrance solutions.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-find-m-viete"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-find-m-viete"),
									targetSymbol: "Parameter m",
									promptQuestion: "How do we solve for m from x₁² + x₂² = 20 with S = 6 and P = m?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-sub-sp-m"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-sub-sp-m"),
									formulaLatex: "S^2 - 2P = 20 \\Leftrightarrow 6^2 - 2m = 20 \\Rightarrow m = 8",
									explanation: "Substitute S = 6, P = m and verify Δ' = 9 - m ≥ 0 (m ≤ 9).",
									representationMode: "symbolic_formula",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-s6-pm")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-s6-pm"),
									factLabel: "S = 6, P = m and Δ' = 9 - m ≥ 0",
									valueText: "m = 8"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Root existence condition: Δ' = 9 - m ≥ 0 ⇔ m ≤ 9.",
									latexExpression: "m \\le 9"
								},
								{
									stepNumber: 2,
									description: "Substitute S = 6, P = m into S² - 2P = 20 to get m = 8 (valid).",
									latexExpression: "36 - 2m = 20 \\Leftrightarrow m = 8"
								}
							],
							finalAnswerText: "m = 8"
						}
					},
					{
						methodId: "method-viete-diff-square",
						label: "Method 2: Squared Root Difference Identity (x₁ - x₂)² = S² - 4P",
						whenToUse: "When the problem involves root distance |x₁ - x₂| or parabola-line chord length.",
						comparisonNote: "Avoids case-splitting on absolute values by squaring both sides.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-diff-roots"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-diff-roots"),
									targetSymbol: "(x₁ - x₂)²",
									promptQuestion: "How is (x₁ - x₂)² expressed in terms of S and P?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-s2-4p"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-s2-4p"),
									formulaLatex: "(x_1 - x_2)^2 = (x_1 + x_2)^2 - 4x_1x_2 = S^2 - 4P",
									explanation: "With S = 6 and m = 8, (x₁ - x₂)² = 36 - 32 = 4.",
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
									description: "Apply S² - 2P = 20 to obtain m = 8.",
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
						title: "Exercise 1 (Basic): Sum of Squares of Two Roots",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math9-viete-basic"),
							promptMarkdown:
								"Let $x_1, x_2$ be the roots of $x^2 - 7x + 10 = 0$. Compute $A = x_1^2 + x_2^2$.",
							expectedNumericAnswer: 29,
							tolerance: 0,
							explanationMarkdown:
								"By Viète's formulas: $S = x_1 + x_2 = 7, P = x_1 x_2 = 10$. Thus $A = S^2 - 2P = 7^2 - 2 \\times 10 = 29$."
						},
						solutionMethods: [
							{
								methodId: "m1-math9-basic",
								label: "Method 1: Direct Substitution into S² - 2P",
								whenToUse: "When quadratic coefficients are explicit.",
								comparisonNote: "No need to solve for individual roots.",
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
						title: "Exercise 2 (Intermediate): Sum of Reciprocals 1/x₁ + 1/x₂",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-math9-viete-inter"),
							promptMarkdown:
								"Given $x^2 - 8x + 4 = 0$ with positive roots $x_1, x_2$, what is the value of $B = \\frac{1}{x_1} + \\frac{1}{x_2}$?",
							options: ["$2$", "$4$", "$\\frac{1}{2}$", "$12$"],
							correctOptionIndex: 0,
							explanationMarkdown:
								"Combine over a common denominator: $B = \\frac{x_1 + x_2}{x_1 x_2} = \\frac{S}{P} = \\frac{8}{4} = 2$."
						},
						solutionMethods: [
							{
								methodId: "m1-math9-inter",
								label: "Method 1: Common Denominator S / P",
								whenToUse: "For symmetric rational root expressions.",
								comparisonNote: "Numerator is S = 8, denominator is P = 4.",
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
						title: "Exercise 3 (Advanced - Δ Trap on Grade 10 Entrance): Solve for Parameter m",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math9-viete-adv"),
							promptMarkdown:
								"Given $x^2 - 4x + m - 1 = 0$, find $m$ so that the equation has two real roots $x_1, x_2$ satisfying $x_1^2 + x_2^2 = 10$.",
							expectedNumericAnswer: 4,
							tolerance: 0,
							explanationMarkdown:
								"Condition $\\Delta' = 4 - (m - 1) = 5 - m \\ge 0 \\Leftrightarrow m \\le 5$. By Viète: $S = 4, P = m - 1$. From $S^2 - 2P = 10 \\Rightarrow 16 - 2(m - 1) = 10 \\Rightarrow m - 1 = 3 \\Rightarrow m = 4$ (satisfies $m \\le 5$)."
						},
						solutionMethods: [
							{
								methodId: "m1-math9-adv",
								label: "Method 1: Combine Δ' ≥ 0 with S² - 2P = 10",
								whenToUse: "For parameter quadratic problems on Grade 10 entrance exams.",
								comparisonNote: "Always verify m ≤ 5 at the final step.",
								steps: [
									{
										stepNumber: 1,
										description: "Solve 16 - 2(m - 1) = 10 to get m = 4 ≤ 5.",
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

export const PRIMARY_AND_MIDDLE_SEED_PACKS_EN: ReadonlyArray<ConceptPack> =
	RAW_PRIMARY_AND_MIDDLE_SEED_PACKS_EN.map(diversifyConceptPackOptions)
