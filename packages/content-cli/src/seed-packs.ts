import {
	BackwardNodeId,
	ConceptId,
	ConceptPack
} from "@ahademy/domain"

export const HIGH_SCHOOL_SEED_PACKS: ReadonlyArray<ConceptPack> = [
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_10",
		subject: "chemistry",
		topicSlug: "luong-chat",
		title: "Tính khối lượng chất từ số mol và phản ứng",
		realWorldHook: {
			phenomenonQuestion:
				"Vì sao túi khí ô tô phải chứa đúng một lượng gram NaN3 chính xác đến từng miligam?",
			explanationMarkdown:
				"Khi va chạm, $NaN_3$ phân hủy tạo khí $N_2$ làm phồng túi khí trong $0.03\\text{ s}$. Nếu ít hơn, túi khí xẹp; nếu nhiều hơn, túi khí nổ quá căng gây chấn thương. Kỹ sư dùng số mol để quy đổi từ thể tích khí cần thiết về khối lượng bột hóa chất."
		},
		analogyBlock: {
			title: "Số mol giống như thùng nước ngọt đóng sẵn 24 lon",
			bodyMarkdown:
				"Nhà máy không đếm từng lon mà đếm theo thùng. Mỗi thùng luôn có đúng 24 lon, nhưng thùng sữa nặng hơn thùng nước khoáng. Trong hóa học, $1\\text{ mol}$ luôn chứa $6.022 \\times 10^{23}$ hạt, còn khối lượng mol $M$ chính là cân nặng của 1 thùng đó."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-mass"),
					targetSymbol: "m(Fe2O3)",
					promptQuestion:
						"Mục tiêu cuối cùng là tìm khối lượng m của Fe2O3. Công thức nào trực tiếp tạo ra m?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-mass-mol"),
					distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-gas-volume")]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-mass-mol"),
					formulaLatex: "m = n \\times M",
					explanation:
						"Muốn có khối lượng m, ta nhân số mol n với khối lượng mol M.",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-mol"),
						BackwardNodeId.makeUnsafe("given-molar-mass")
					],
					distractorHint: undefined
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-gas-volume"),
					formulaLatex: "V = n \\times 24.79",
					explanation: "Công thức tính thể tích khí ở điều kiện chuẩn.",
					requiredNodeIds: [],
					distractorHint:
						"Fe2O3 là chất rắn và đề bài hỏi khối lượng m chứ không hỏi thể tích khí V."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-mol"),
					factLabel: "Đề bài cho n(Fe2O3) = 0.25 mol",
					valueText: "0.25 mol"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-molar-mass"),
					factLabel:
						"Bảng tuần hoàn: Fe = 56, O = 16 nên M(Fe2O3) = 160 g/mol",
					valueText: "160 g/mol"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Tính khối lượng mol phân tử của Fe2O3.",
					latexExpression:
						"M_{Fe_2O_3} = 2 \\times 56 + 3 \\times 16 = 160\\text{ (g/mol)}"
				},
				{
					stepNumber: 2,
					description: "Tính khối lượng Fe2O3 từ số mol đã cho.",
					latexExpression:
						"m = n \\times M = 0.25 \\times 160 = 40\\text{ (g)}"
				}
			],
			finalAnswerText: "40 g"
		},
		problemTypes: [
			{
				typeId: "chem-type-1-mol-to-mass",
				title: "Dạng 1: Tính khối lượng hoặc số mol của một chất đơn lẻ",
				recognitionSignals:
					"Đề bài cho trực tiếp số mol n, thể tích khí V hoặc khối lượng m của một hợp chất cụ thể.",
				problemStatementMarkdown:
					"Cho $0.25\\text{ mol}$ sắt(III) oxit ($Fe_2O_3$). Tính khối lượng $m$ (gam) của lượng $Fe_2O_3$ này.",
				methods: [
					{
						methodId: "chem-m1-direct-formula",
						label: "Cách 1: Suy luận ngược từ công thức m = n × M",
						whenToUse:
							"Dùng khi bài toán hỏi khối lượng m của một chất đã biết công thức hóa học và số mol n.",
						comparisonNote:
							"Ưu điểm: Trực quan, chuẩn trình bày tự luận. Nhược điểm: Cần tính M từng bước nếu hợp chất phức tạp.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-mass"),
									targetSymbol: "m(Fe2O3)",
									promptQuestion:
										"Mục tiêu cuối cùng là tìm khối lượng m của Fe2O3. Công thức nào trực tiếp tạo ra m?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-mass-mol"),
									distractorRuleNodeIds: [
										BackwardNodeId.makeUnsafe("rule-gas-volume")
									]
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-mass-mol"),
									formulaLatex: "m = n \\times M",
									explanation:
										"Muốn có khối lượng m, ta nhân số mol n với khối lượng mol M.",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-mol"),
										BackwardNodeId.makeUnsafe("given-molar-mass")
									],
									distractorHint: undefined
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-gas-volume"),
									formulaLatex: "V = n \\times 24.79",
									explanation: "Công thức tính thể tích khí ở điều kiện chuẩn.",
									requiredNodeIds: [],
									distractorHint:
										"Fe2O3 là chất rắn và đề bài hỏi khối lượng m chứ không hỏi thể tích khí V."
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-mol"),
									factLabel: "Đề bài cho n(Fe2O3) = 0.25 mol",
									valueText: "0.25 mol"
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-molar-mass"),
									factLabel:
										"Bảng tuần hoàn: Fe = 56, O = 16 nên M(Fe2O3) = 160 g/mol",
									valueText: "160 g/mol"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Tính khối lượng mol phân tử của Fe2O3.",
									latexExpression:
										"M_{Fe_2O_3} = 2 \\times 56 + 3 \\times 16 = 160\\text{ (g/mol)}"
								},
								{
									stepNumber: 2,
									description: "Tính khối lượng Fe2O3 từ số mol đã cho.",
									latexExpression:
										"m = n \\times M = 0.25 \\times 160 = 40\\text{ (g)}"
								}
							],
							finalAnswerText: "40 g"
						}
					},
					{
						methodId: "chem-m2-element-conservation",
						label: "Cách 2: Bảo toàn nguyên tố (Tách khối lượng Fe và O)",
						whenToUse:
							"Dùng hiệu quả trong bài toán hỗn hợp nhiều oxit sắt (FeO, Fe2O3, Fe3O4) quy đổi về nguyên tố Fe và O.",
						comparisonNote:
							"Ưu điểm: Cực nhanh cho trắc nghiệm hỗn hợp oxit, không cần viết phương trình phản ứng.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-mass-elem"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-mass-elem"),
									targetSymbol: "m(Fe2O3)",
									promptQuestion:
										"Theo bảo toàn nguyên tố, khối lượng hợp chất Fe2O3 bằng tổng khối lượng những nguyên tố nào?",
									correctRuleNodeId:
										BackwardNodeId.makeUnsafe("rule-sum-fe-o"),
									distractorRuleNodeIds: [
										BackwardNodeId.makeUnsafe("rule-wrong-sub")
									]
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-sum-fe-o"),
									formulaLatex: "m = 56 \\cdot n_{Fe} + 16 \\cdot n_O",
									explanation:
										"Trong 1 phân tử Fe2O3 có 2 nguyên tử Fe và 3 nguyên tử O.",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-n-fe"),
										BackwardNodeId.makeUnsafe("given-n-o")
									]
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-wrong-sub"),
									formulaLatex: "m = 56 \\cdot n_{Fe} - 16 \\cdot n_O",
									explanation: "Hiệu khối lượng hai nguyên tố.",
									requiredNodeIds: [],
									distractorHint:
										"Khối lượng hợp chất bằng tổng khối lượng các nguyên tố cấu thành."
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-n-fe"),
									factLabel: "n(Fe) = 2 × 0.25 = 0.5 mol",
									valueText: "0.5 mol"
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-n-o"),
									factLabel: "n(O) = 3 × 0.25 = 0.75 mol",
									valueText: "0.75 mol"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Bảo toàn nguyên tố Fe và O từ số mol Fe2O3.",
									latexExpression:
										"n_{Fe} = 2 \\times 0.25 = 0.5\\text{ mol}, \\quad n_O = 3 \\times 0.25 = 0.75\\text{ mol}"
								},
								{
									stepNumber: 2,
									description: "Cộng khối lượng từng nguyên tố.",
									latexExpression:
										"m = 56 \\times 0.5 + 16 \\times 0.75 = 28 + 12 = 40\\text{ (g)}"
								}
							],
							finalAnswerText: "40 g"
						}
					}
				]
			},
			{
				typeId: "chem-type-2-redox-co",
				title: "Dạng 2: Khử oxit kim loại bằng khí CO / H2",
				recognitionSignals:
					"Đề bài dẫn khí CO dư qua hỗn hợp oxit nung nóng, thu được chất rắn và hỗn hợp khí CO2.",
				problemStatementMarkdown:
					"Khử hoàn toàn $16\\text{ g}$ $Fe_2O_3$ bằng khí $CO$ dư ở nhiệt độ cao. Tính khối lượng sắt $m_{Fe}$ thu được.",
				methods: [
					{
						methodId: "chem-type2-m1-stoichiometry",
						label: "Cách 1: Tính theo phương trình hóa học",
						whenToUse: "Khi bài toán chỉ có 1 oxit duy nhất và phản ứng hoàn toàn.",
						comparisonNote: "Ưu điểm: Dễ hiểu với học sinh mới bắt đầu.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-fe-mass"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-fe-mass"),
									targetSymbol: "m(Fe)",
									promptQuestion:
										"Để tính khối lượng Fe thu được, ta lấy số mol Fe nhân với nguyên tử khối 56. Hệ thức nào đúng?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-fe-mol"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-fe-mol"),
									formulaLatex: "m_{Fe} = 56 \\times 2 \\cdot n_{Fe_2O_3}",
									explanation: "1 mol Fe2O3 tạo ra 2 mol Fe.",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-fe2o3-mol")
									]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-fe2o3-mol"),
									factLabel: "n(Fe2O3) = 16 / 160 = 0.1 mol",
									valueText: "0.1 mol"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Tìm số mol Fe2O3 ban đầu.",
									latexExpression: "n_{Fe_2O_3} = \\frac{16}{160} = 0.1\\text{ mol}"
								},
								{
									stepNumber: 2,
									description: "Suy ra số mol và khối lượng Fe.",
									latexExpression:
										"m_{Fe} = 2 \\times 0.1 \\times 56 = 11.2\\text{ (g)}"
								}
							],
							finalAnswerText: "11.2 g"
						}
					}
				]
			}
		]
	}),
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("phys-10-free-fall"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_10",
		subject: "physics",
		topicSlug: "dong-hoc",
		title: "Sự rơi tự do và cách đo độ sâu giếng bằng đồng hồ bấm giây",
		realWorldHook: {
			phenomenonQuestion:
				"Làm sao đo độ sâu của một hang động hay giếng sâu khi bạn chỉ có một viên đá và điện thoại bấm giờ?",
			explanationMarkdown:
				"Khi thả viên đá rơi tự do, gia tốc trọng trường $g$ tăng vận tốc của viên đá đều đặn theo thời gian. Chỉ cần đếm số giây từ lúc thả đến khi viên đá chạm đáy, công thức rơi tự do cho biết chính xác độ sâu."
		},
		analogyBlock: {
			title: "Gia tốc g giống như xe tay ga tăng tốc đều mỗi giây thêm 9.8 m/s",
			bodyMarkdown:
				"Giây đầu tiên viên đá đi chậm. Mỗi giây trôi qua, Trái Đất kéo viên đá nhanh thêm $9.8\\text{ m/s}$. Vì vận tốc tăng dần nên quãng đường rơi tăng theo bình phương thời gian $t^2$."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-depth"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-depth"),
					targetSymbol: "h",
					promptQuestion:
						"Để tìm độ sâu h của giếng khi biết thời gian rơi t, ta dùng hệ thức nào?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-free-fall-height"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-uniform-motion")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-free-fall-height"),
					formulaLatex: "h = \\frac{1}{2} g t^2",
					explanation:
						"Quãng đường rơi tự do không vận tốc đầu phụ thuộc vào gia tốc g và bình phương thời gian t.",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-g"),
						BackwardNodeId.makeUnsafe("given-time")
					],
					distractorHint: undefined
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-uniform-motion"),
					formulaLatex: "s = v \\times t",
					explanation: "Quãng đường chuyển động thẳng đều.",
					requiredNodeIds: [],
					distractorHint:
						"Viên đá rơi nhanh dần đều dưới tác dụng của trọng lực chứ không đi với vận tốc không đổi."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-g"),
					factLabel: "Gia tốc rơi tự do g = 9.8 m/s^2",
					valueText: "9.8 m/s^2"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-time"),
					factLabel: "Thời gian viên đá chạm đáy t = 3 s",
					valueText: "3 s"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Xác định các đại lượng đã cho trong bài toán rơi tự do.",
					latexExpression: "g = 9.8\\text{ m/s}^2, \\quad t = 3\\text{ s}"
				},
				{
					stepNumber: 2,
					description: "Thay số vào công thức quãng đường rơi tự do.",
					latexExpression:
						"h = \\frac{1}{2} \\times 9.8 \\times 3^2 = 44.1\\text{ (m)}"
				}
			],
			finalAnswerText: "44.1 m"
		},
		problemTypes: [
			{
				typeId: "phys-type-1-fall-depth",
				title: "Dạng 1: Tính độ cao h và vận tốc chạm đất v khi biết thời gian rơi",
				recognitionSignals:
					"Đề bài cho vật rơi tự do không vận tốc đầu ($v_0 = 0$) và thời gian rơi $t$.",
				problemStatementMarkdown:
					"Thả một hòn đá rơi tự do từ miệng giếng xuống đáy mất $t = 3\\text{ s}$ với $g = 9.8\\text{ m/s}^2$. Tính độ sâu $h$ của giếng.",
				methods: [
					{
						methodId: "phys-m1-kinematics",
						label: "Cách 1: Phương pháp Động học (h = 1/2 g·t²)",
						whenToUse: "Dùng trực tiếp khi đề bài cho thời gian rơi t và gia tốc g.",
						comparisonNote: "Ưu điểm: Thay số 1 bước duy nhất.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-depth"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-depth"),
									targetSymbol: "h",
									promptQuestion:
										"Để tìm độ sâu h của giếng khi biết thời gian rơi t, ta dùng hệ thức nào?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe(
										"rule-free-fall-height"
									),
									distractorRuleNodeIds: [
										BackwardNodeId.makeUnsafe("rule-uniform-motion")
									]
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-free-fall-height"),
									formulaLatex: "h = \\frac{1}{2} g t^2",
									explanation:
										"Quãng đường rơi tự do không vận tốc đầu phụ thuộc vào gia tốc g và bình phương thời gian t.",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-g"),
										BackwardNodeId.makeUnsafe("given-time")
									]
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-uniform-motion"),
									formulaLatex: "s = v \\times t",
									explanation: "Quãng đường chuyển động thẳng đều.",
									requiredNodeIds: [],
									distractorHint:
										"Viên đá rơi nhanh dần đều dưới tác dụng của trọng lực."
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-g"),
									factLabel: "Gia tốc rơi tự do g = 9.8 m/s^2",
									valueText: "9.8 m/s^2"
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-time"),
									factLabel: "Thời gian viên đá chạm đáy t = 3 s",
									valueText: "3 s"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Thay g = 9.8 và t = 3 vào công thức động học.",
									latexExpression:
										"h = \\frac{1}{2} \\times 9.8 \\times 3^2 = 44.1\\text{ (m)}"
								}
							],
							finalAnswerText: "44.1 m"
						}
					},
					{
						methodId: "phys-m2-average-velocity",
						label: "Cách 2: Vận tốc trung bình (h = v_tb × t)",
						whenToUse:
							"Khi đã biết vận tốc chạm đất v hoặc muốn nhẩm nhanh trong chuyển động biến đổi đều.",
						comparisonNote:
							"Ưu điểm: Không cần bình phương thời gian, nhẩm cực nhanh: v_tb = (0 + v)/2.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-depth-vtb"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-depth-vtb"),
									targetSymbol: "h",
									promptQuestion:
										"Theo vận tốc trung bình trong chuyển động nhanh dần đều, độ sâu h tính thế nào?",
									correctRuleNodeId:
										BackwardNodeId.makeUnsafe("rule-vtb-height"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-vtb-height"),
									formulaLatex: "h = \\frac{v}{2} \\cdot t",
									explanation:
										"Với v0 = 0, vận tốc trung bình bằng nửa vận tốc chạm đất v = g·t.",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-v-final"),
										BackwardNodeId.makeUnsafe("given-t-vtb")
									]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-v-final"),
									factLabel: "Vận tốc chạm đất v = g·t = 9.8 × 3 = 29.4 m/s",
									valueText: "29.4 m/s"
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-t-vtb"),
									factLabel: "Thời gian rơi t = 3 s",
									valueText: "3 s"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Tính vận tốc lúc chạm đáy v = g·t.",
									latexExpression: "v = 9.8 \\times 3 = 29.4\\text{ m/s}"
								},
								{
									stepNumber: 2,
									description: "Nhân vận tốc trung bình v/2 với thời gian t.",
									latexExpression:
										"h = \\frac{29.4}{2} \\times 3 = 44.1\\text{ (m)}"
								}
							],
							finalAnswerText: "44.1 m"
						}
					}
				]
			}
		]
	}),
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("math-12-cubic-extrema"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_12",
		subject: "math",
		topicSlug: "cuc-tri-ham-so",
		title: "Cực trị của hàm số bậc ba và bài toán hàm hợp",
		realWorldHook: {
			phenomenonQuestion:
				"Làm sao nhà máy đóng gói tìm kích thước vỏ hộp tốn ít bìa carton nhất nhưng chứa được đúng 1 lít sữa?",
			explanationMarkdown:
				"Khi thay đổi chiều rộng đáy hộp, diện tích bìa giảm xuống rồi lại tăng lên. Tại điểm cực tiểu nơi đạo hàm $f'(x) = 0$, lượng giấy tiêu thụ đạt mức thấp nhất, giúp tiết kiệm hàng triệu đồng chi phí bao bì."
		},
		analogyBlock: {
			title: "Điểm cực trị giống như đỉnh đồi và đáy thung lũng trên cung đường đèo",
			bodyMarkdown:
				"Khi leo lên đỉnh đồi ($f'(x) > 0$) rồi bước sang sườn dốc xuống ($f'(x) < 0$), ngay tại đỉnh đồi mặt đất nằm ngang tức thời ($f'(x) = 0$). Đổi dấu từ dương sang âm là cực đại; từ âm sang dương là cực tiểu."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-extrema-count"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-extrema-count"),
					targetSymbol: "x_{CT}",
					promptQuestion:
						"Để tìm điểm cực tiểu của hàm bậc ba f(x) = x³ - 3x + 2, điều kiện nào phải thỏa mãn?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-deriv-sign"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-second-deriv-zero")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-deriv-sign"),
					formulaLatex: "f'(x) = 0 \\text{ và } f''(x) > 0",
					explanation:
						"Điểm cực tiểu của hàm bậc ba là nghiệm của f'(x) = 0 tại đó đạo hàm bậc hai dương.",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-f-prime"),
						BackwardNodeId.makeUnsafe("given-f-double-prime")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-second-deriv-zero"),
					formulaLatex: "f''(x) = 0",
					explanation: "Điều kiện tìm tâm đối xứng (điểm uốn) của đồ thị bậc ba.",
					requiredNodeIds: [],
					distractorHint:
						"f''(x) = 0 cho hoành độ điểm uốn chứ không phải điểm cực trị."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-f-prime"),
					factLabel: "f'(x) = 3x² - 3 = 0 có nghiệm x = 1 và x = -1",
					valueText: "x = ±1"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-f-double-prime"),
					factLabel: "f''(x) = 6x nên f''(1) = 6 > 0",
					valueText: "x = 1"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Tính đạo hàm bậc nhất và giải phương trình f'(x) = 0.",
					latexExpression: "f'(x) = 3x^2 - 3 = 0 \\iff x = 1 \\text{ hoặc } x = -1"
				},
				{
					stepNumber: 2,
					description: "Kiểm tra dấu của đạo hàm hoặc dùng f''(x) = 6x.",
					latexExpression: "f''(1) = 6 > 0 \\Rightarrow x_{CT} = 1, \\quad y_{CT} = 0"
				}
			],
			finalAnswerText: "x = 1"
		},
		problemTypes: [
			{
				typeId: "math-type-1-cubic-extrema",
				title: "Dạng 1: Tìm điểm cực đại, cực tiểu của hàm số tường minh",
				recognitionSignals:
					"Cho biểu thức hàm số $y = f(x)$ cụ thể và hỏi hoành độ hoặc giá trị cực trị.",
				problemStatementMarkdown:
					"Cho hàm số $f(x) = x^3 - 3x + 2$. Tìm điểm cực tiểu $x_{CT}$ của hàm số.",
				methods: [
					{
						methodId: "math-m1-second-derivative",
						label: "Cách 1: Quy tắc 2 (Dùng dấu của đạo hàm cấp hai f''(x))",
						whenToUse:
							"Dùng cho hàm đa thức bậc 3, bậc 4 hoặc hàm lượng giác khi tính f''(x) rất gọn.",
						comparisonNote:
							"Ưu điểm: Không cần kẻ bảng biến thiên, kết luận ngay cực tiểu khi f''(x0) > 0.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-extrema-count"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-extrema-count"),
									targetSymbol: "x_{CT}",
									promptQuestion:
										"Để tìm điểm cực tiểu của hàm bậc ba f(x) = x³ - 3x + 2, điều kiện nào phải thỏa mãn?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-deriv-sign"),
									distractorRuleNodeIds: [
										BackwardNodeId.makeUnsafe("rule-second-deriv-zero")
									]
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-deriv-sign"),
									formulaLatex: "f'(x) = 0 \\text{ và } f''(x) > 0",
									explanation:
										"Điểm cực tiểu là nghiệm của f'(x) = 0 tại đó đạo hàm bậc hai dương.",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-f-prime"),
										BackwardNodeId.makeUnsafe("given-f-double-prime")
									]
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-second-deriv-zero"),
									formulaLatex: "f''(x) = 0",
									explanation: "Điều kiện tìm điểm uốn.",
									requiredNodeIds: [],
									distractorHint:
										"f''(x) = 0 là điểm uốn chứ không phải cực trị."
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-f-prime"),
									factLabel: "f'(x) = 3x² - 3 = 0 có nghiệm x = 1 và x = -1",
									valueText: "x = ±1"
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-f-double-prime"),
									factLabel: "f''(x) = 6x nên f''(1) = 6 > 0",
									valueText: "x = 1"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Giải phương trình đạo hàm f'(x) = 0.",
									latexExpression: "f'(x) = 3x^2 - 3 = 0 \\iff x = \\pm 1"
								},
								{
									stepNumber: 2,
									description: "Thay vào f''(x) = 6x để kết luận cực tiểu.",
									latexExpression: "f''(1) = 6 > 0 \\Rightarrow x_{CT} = 1"
								}
							],
							finalAnswerText: "x = 1"
						}
					},
					{
						methodId: "math-m2-sign-chart",
						label: "Cách 2: Quy tắc 1 (Xét dấu đạo hàm f'(x) qua nghiệm đơn)",
						whenToUse:
							"Dùng tổng quát cho mọi hàm số, kể cả khi f''(x0) = 0 hoặc cho đồ thị của f'(x).",
						comparisonNote:
							"Ưu điểm: Áp dụng được cho cả bài toán đọc đồ thị và hàm hợp g(x) = f(u(x)).",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-sign-change"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-sign-change"),
									targetSymbol: "x_{CT}",
									promptQuestion:
										"Theo Quy tắc 1, hoành độ x0 là điểm cực tiểu khi f'(x) đổi dấu như thế nào qua x0?",
									correctRuleNodeId:
										BackwardNodeId.makeUnsafe("rule-neg-to-pos"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-neg-to-pos"),
									formulaLatex: "f'(x): (-) \\rightarrow 0 \\rightarrow (+)",
									explanation:
										"Hàm số đi xuống (nghịch biến) rồi đi lên (đồng biến) tạo thành đáy cực tiểu.",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-roots-sign")
									]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-roots-sign"),
									factLabel:
										"Tam thức 3x² - 3 âm trong khoảng (-1; 1) và dương khi x > 1",
									valueText: "Đổi dấu từ - sang + tại x = 1"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description:
										"Xét dấu tam thức bậc hai f'(x) = 3(x - 1)(x + 1): trong trái, ngoài cùng.",
									latexExpression:
										"f'(x) < 0 \\text{ trên } (-1; 1), \\quad f'(x) > 0 \\text{ trên } (1; +\\infty)"
								},
								{
									stepNumber: 2,
									description: "Kết luận điểm đổi dấu từ âm sang dương.",
									latexExpression: "x_{CT} = 1"
								}
							],
							finalAnswerText: "x = 1"
						}
					}
				]
			}
		]
	}),
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("bio-12-mendel-pedigree"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_12",
		subject: "biology",
		topicSlug: "quy-luat-di-truyen",
		title: "Quy luật phân li Mendel và bài toán xác suất phả hệ",
		realWorldHook: {
			phenomenonQuestion:
				"Vì sao bố mẹ đều bình thường nhưng con sinh ra vẫn có thể mắc bệnh bạch tạng hoặc tan máu bẩm sinh (Thalassemia)?",
			explanationMarkdown:
				"Gen gây bệnh nằm trên alen lặn $a$. Bố mẹ có kiểu gen dị hợp $Aa$ hoàn toàn khỏe mạnh vì alen trội $A$ lấn át, nhưng khi kết hôn có xác suất $\\frac{1}{4}$ tổ hợp hai giao tử $a$ tạo ra kiểu gen đồng hợp lặn $aa$ biểu hiện bệnh."
		},
		analogyBlock: {
			title: "Hai alen giống như cặp bóng đèn mắc song song có một bóng dự phòng",
			bodyMarkdown:
				"Chỉ cần 1 bóng đèn sáng ($A$), căn phòng vẫn sáng bình thường (kiểu hình trội $AA$ hoặc $Aa$). Căn phòng chỉ tối om khi cả 2 bóng đều hỏng cùng lúc ($aa$)."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-bio-prob"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-bio-prob"),
					targetSymbol: "P(aa)",
					promptQuestion:
						"Để sinh con mắc bệnh (kiểu gen aa) từ bố mẹ bình thường, xác suất P(aa) được tính như thế nào?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-mendel-cross"),
					distractorRuleNodeIds: []
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-mendel-cross"),
					formulaLatex: "P(aa) = P(\\text{Bố cho } a) \\times P(\\text{Mẹ cho } a)",
					explanation:
						"Mỗi bên bố và mẹ dị hợp Aa truyền giao tử a với xác suất 1/2.",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-parents-hetero")
					]
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-parents-hetero"),
					factLabel: "Bố mẹ đều dị hợp Aa nên tỉ lệ giao tử a là 1/2",
					valueText: "1/2 × 1/2 = 1/4"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Xác định kiểu gen của bố mẹ và tỉ lệ giao tử.",
					latexExpression: "P: Aa \\times Aa \\Rightarrow G: \\frac{1}{2}A : \\frac{1}{2}a"
				},
				{
					stepNumber: 2,
					description: "Nhân xác suất nhận giao tử lặn a từ cả bố và mẹ.",
					latexExpression: "P(aa) = \\frac{1}{2} \\times \\frac{1}{2} = \\frac{1}{4} = 25\\%"
				}
			],
			finalAnswerText: "25%"
		},
		problemTypes: [
			{
				typeId: "bio-type-1-pedigree",
				title: "Dạng 1: Tính xác suất sinh con mang tính trạng lặn từ phả hệ",
				recognitionSignals:
					"Bố mẹ kiểu hình bình thường nhưng có anh/chị/em ruột hoặc con đầu lòng mắc bệnh di truyền lặn.",
				problemStatementMarkdown:
					"Ở người, bệnh bạch tạng do gen lặn $a$ trên nhiễm sắc thể thường quy định. Một cặp vợ chồng đều có kiểu gen dị hợp $Aa$. Tính xác suất họ sinh một người con mắc bệnh ($aa$).",
				methods: [
					{
						methodId: "bio-m1-gamete-product",
						label: "Cách 1: Nhân xác suất giao tử trực tiếp (Nhanh nhất)",
						whenToUse:
							"Dùng cho mọi bài toán phả hệ hỏi xác suất 1 kiểu gen cụ thể mà không cần viết toàn bộ khung Punnett.",
						comparisonNote:
							"Ưu điểm: Rút gọn bài toán phả hệ nhiều thế hệ về tích xác suất giao tử của bố và mẹ.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-bio-prob"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-bio-prob"),
									targetSymbol: "P(aa)",
									promptQuestion:
										"Để sinh con mắc bệnh (kiểu gen aa) từ bố mẹ bình thường, xác suất P(aa) được tính như thế nào?",
									correctRuleNodeId:
										BackwardNodeId.makeUnsafe("rule-mendel-cross"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-mendel-cross"),
									formulaLatex:
										"P(aa) = P(\\text{Bố cho } a) \\times P(\\text{Mẹ cho } a)",
									explanation:
										"Mỗi bên bố và mẹ dị hợp Aa truyền giao tử a với xác suất 1/2.",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-parents-hetero")
									]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-parents-hetero"),
									factLabel: "Bố mẹ đều dị hợp Aa nên tỉ lệ giao tử a là 1/2",
									valueText: "1/2 × 1/2 = 1/4"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Tỉ lệ giao tử a của bố (Aa) và mẹ (Aa) đều là 1/2.",
									latexExpression: "P(a) = \\frac{1}{2}"
								},
								{
									stepNumber: 2,
									description: "Xác suất tổ hợp thành hợp tử aa.",
									latexExpression:
										"P(aa) = \\frac{1}{2} \\times \\frac{1}{2} = 25\\%"
								}
							],
							finalAnswerText: "25%"
						}
					}
				]
			}
		]
	}),
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("info-11-shortest-path-dp"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_11",
		subject: "informatics",
		topicSlug: "quy-hoach-dong",
		title: "Quy hoạch động và bài toán tối ưu chi phí bước nhảy",
		realWorldHook: {
			phenomenonQuestion:
				"Làm sao ứng dụng bản đồ GPS hay phần mềm so sánh mã nguồn Git tìm ra chuỗi thao tác ngắn nhất trong hàng triệu khả năng chỉ trong vài mili-giây?",
			explanationMarkdown:
				"Thay vì thử lại từ đầu mọi nhánh trùng lặp (độ phức tạp hàm mũ $O(2^N)$), thuật toán Quy hoạch động lưu kết quả tối ưu của từng bước con vào mảng $dp[i]$, giảm thời gian chạy xuống tuyến tính $O(N)$."
		},
		analogyBlock: {
			title: "Quy hoạch động giống như ghi sẵn kết quả phép tính ra nháp để không phải bấm máy lại",
			bodyMarkdown:
				"Nếu ai hỏi $1+1+1+1+1$ bằng mấy, bạn đếm ra $5$. Khi người đó viết thêm $+1$ vào cuối, bạn lấy ngay số $5$ đã nhớ cộng $1$ thành $6$ thay vì đếm lại từ đầu. Đó chính là công thức truy hồi $dp[i] = dp[i-1] + 1$."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-dp-n"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-dp-n"),
					targetSymbol: "dp[i]",
					promptQuestion:
						"Để tìm số cách bước lên bậc thang thứ i (mỗi lần bước 1 hoặc 2 bậc), ta truy hồi từ trạng thái nào ngay trước đó?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-dp-transition"),
					distractorRuleNodeIds: []
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-dp-transition"),
					formulaLatex: "dp[i] = dp[i-1] + dp[i-2]",
					explanation:
						"Để chạm bậc i, bước cuối cùng chỉ có thể xuất phát từ bậc i-1 (bước 1 bậc) hoặc bậc i-2 (bước 2 bậc).",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-dp-base")
					]
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-dp-base"),
					factLabel: "Trường hợp cơ sở: dp[1] = 1, dp[2] = 2",
					valueText: "dp[4] = 5"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Khởi tạo cơ sở quy hoạch động cho bậc 1 và bậc 2.",
					latexExpression: "dp[1] = 1, \\quad dp[2] = 2"
				},
				{
					stepNumber: 2,
					description: "Tính tuần tự từ dưới lên cho bậc 3 và bậc 4.",
					latexExpression: "dp[3] = 1 + 2 = 3, \\quad dp[4] = 2 + 3 = 5"
				}
			],
			finalAnswerText: "5 cách"
		},
		problemTypes: [
			{
				typeId: "info-type-1-stairs-dp",
				title: "Dạng 1: Đếm số cách hoặc chi phí tối thiểu trên dãy 1 chiều",
				recognitionSignals:
					"Tại mỗi vị trí i chỉ có hữu hạn lựa chọn di chuyển từ i-1, i-2... và bài toán có tính chất con tối ưu.",
				problemStatementMarkdown:
					"Một cầu thang có $n = 4$ bậc. Mỗi bước có thể bước $1$ hoặc $2$ bậc. Tính số cách khác nhau để lên tới bậc thứ $4$.",
				methods: [
					{
						methodId: "info-m1-bottom-up-dp",
						label: "Cách 1: Quy hoạch động từ dưới lên (O(N) thời gian, O(1) bộ nhớ)",
						whenToUse:
							"Dùng khi N lớn (tới 10^6) để tránh tràn ngăn xếp đệ quy và tối ưu bộ nhớ.",
						comparisonNote:
							"Độ phức tạp: Thời gian O(N), Bộ nhớ O(1) nếu chỉ lưu 2 biến trước đó.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-dp-n"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-dp-n"),
									targetSymbol: "dp[i]",
									promptQuestion:
										"Để tìm số cách bước lên bậc thang thứ i (mỗi lần bước 1 hoặc 2 bậc), ta truy hồi từ trạng thái nào ngay trước đó?",
									correctRuleNodeId:
										BackwardNodeId.makeUnsafe("rule-dp-transition"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-dp-transition"),
									formulaLatex: "dp[i] = dp[i-1] + dp[i-2]",
									explanation:
										"Bước cuối cùng xuất phát từ bậc i-1 hoặc bậc i-2.",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-dp-base")
									]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-dp-base"),
									factLabel: "Trường hợp cơ sở: dp[1] = 1, dp[2] = 2",
									valueText: "dp[4] = 5"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Khởi tạo cơ sở dp[1] = 1, dp[2] = 2.",
									latexExpression: "dp[1] = 1, \\quad dp[2] = 2"
								},
								{
									stepNumber: 2,
									description: "Cộng dồn tuyến tính tới dp[4].",
									latexExpression: "dp[3] = 3, \\quad dp[4] = 5"
								}
							],
							finalAnswerText: "5 cách"
						}
					}
				]
			}
		]
	})
]

export const HIGH_SCHOOL_SEED_PACKS_EN: ReadonlyArray<ConceptPack> = [
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_10",
		subject: "chemistry",
		topicSlug: "luong-chat",
		title: "Calculating Substance Mass from Moles and Stoichiometry",
		realWorldHook: {
			phenomenonQuestion:
				"Why must a car airbag contain an exact gram amount of NaN3 down to the milligram?",
			explanationMarkdown:
				"Upon impact, $NaN_3$ decomposes into $N_2$ gas to inflate the airbag within $0.03\\text{ s}$. Too little leaves the bag under-inflated; too much over-pressurizes it and causes injury. Engineers use moles to convert the required gas volume back into exact powder mass."
		},
		analogyBlock: {
			title: "A mole is like a factory-sealed 24-pack of beverage cans",
			bodyMarkdown:
				"Factories count by cases instead of individual cans. Every case holds 24 cans, yet a case of milk weighs more than a case of sparkling water. In chemistry, $1\\text{ mol}$ always holds $6.022 \\times 10^{23}$ particles, and molar mass $M$ is the weight of one full case."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-mass"),
					targetSymbol: "m(Fe2O3)",
					promptQuestion:
						"Our final goal is finding the mass m of Fe2O3. Which equation directly computes m?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-mass-mol"),
					distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-gas-volume")]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-mass-mol"),
					formulaLatex: "m = n \\times M",
					explanation:
						"To find mass m, multiply the number of moles n by the molar mass M.",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-mol"),
						BackwardNodeId.makeUnsafe("given-molar-mass")
					],
					distractorHint: undefined
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-gas-volume"),
					formulaLatex: "V = n \\times 24.79",
					explanation: "Standard molar gas volume equation.",
					requiredNodeIds: [],
					distractorHint:
						"Fe2O3 is a solid and the problem asks for mass m, not gas volume V."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-mol"),
					factLabel: "Given n(Fe2O3) = 0.25 mol",
					valueText: "0.25 mol"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-molar-mass"),
					factLabel:
						"Periodic table: Fe = 56, O = 16 so M(Fe2O3) = 160 g/mol",
					valueText: "160 g/mol"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Compute the molar mass of Fe2O3.",
					latexExpression:
						"M_{Fe_2O_3} = 2 \\times 56 + 3 \\times 16 = 160\\text{ (g/mol)}"
				},
				{
					stepNumber: 2,
					description: "Compute the mass of Fe2O3 from the given moles.",
					latexExpression:
						"m = n \\times M = 0.25 \\times 160 = 40\\text{ (g)}"
				}
			],
			finalAnswerText: "40 g"
		}
	}),
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("phys-10-free-fall"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_10",
		subject: "physics",
		topicSlug: "dong-hoc",
		title: "Free Fall and Measuring Well Depth with a Stopwatch",
		realWorldHook: {
			phenomenonQuestion:
				"How can you measure the depth of a cave shaft or deep well using only a stone and a phone stopwatch?",
			explanationMarkdown:
				"When a stone drops in free fall, gravitational acceleration $g$ increases its speed steadily every second. Counting the seconds until it hits the bottom lets the free-fall equation reveal the exact depth."
		},
		analogyBlock: {
			title: "Gravity g is like a scooter gaining 9.8 m/s of speed every second",
			bodyMarkdown:
				"In the first second the stone moves slowly. Each passing second, Earth pulls it $9.8\\text{ m/s}$ faster. Because speed grows linearly, the distance fallen grows with the square of time $t^2$."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-depth"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-depth"),
					targetSymbol: "h",
					promptQuestion:
						"To find the depth h of the well given fall time t, which relation applies?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-free-fall-height"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-uniform-motion")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-free-fall-height"),
					formulaLatex: "h = \\frac{1}{2} g t^2",
					explanation:
						"Free-fall displacement from rest depends on gravitational acceleration g and time squared t^2.",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-g"),
						BackwardNodeId.makeUnsafe("given-time")
					],
					distractorHint: undefined
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-uniform-motion"),
					formulaLatex: "s = v \\times t",
					explanation: "Uniform constant-velocity motion.",
					requiredNodeIds: [],
					distractorHint:
						"The stone accelerates under gravity rather than moving at constant velocity."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-g"),
					factLabel: "Gravitational acceleration g = 9.8 m/s^2",
					valueText: "9.8 m/s^2"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-time"),
					factLabel: "Time to reach bottom t = 3 s",
					valueText: "3 s"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Identify the known quantities in the free-fall problem.",
					latexExpression: "g = 9.8\\text{ m/s}^2, \\quad t = 3\\text{ s}"
				},
				{
					stepNumber: 2,
					description: "Substitute values into the free-fall displacement formula.",
					latexExpression:
						"h = \\frac{1}{2} \\times 9.8 \\times 3^2 = 44.1\\text{ (m)}"
				}
			],
			finalAnswerText: "44.1 m"
		}
	}),
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("math-12-cubic-extrema"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_12",
		subject: "math",
		topicSlug: "cuc-tri-ham-so",
		title: "Cubic Function Extrema and Composite Functions",
		realWorldHook: {
			phenomenonQuestion:
				"How does a packaging plant find the carton dimensions that use the least cardboard while holding exactly 1 liter of milk?",
			explanationMarkdown:
				"At the local minimum where $f'(x) = 0$, material usage reaches its lowest point."
		},
		analogyBlock: {
			title: "Extrema are like hilltops and valley floors on a mountain pass",
			bodyMarkdown:
				"At the exact peak or valley floor, the slope is momentarily flat ($f'(x) = 0$)."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-extrema-count"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-extrema-count"),
					targetSymbol: "x_{CT}",
					promptQuestion:
						"To find the local minimum of f(x) = x³ - 3x + 2, which condition holds?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-deriv-sign"),
					distractorRuleNodeIds: []
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-deriv-sign"),
					formulaLatex: "f'(x) = 0 \\text{ and } f''(x) > 0",
					explanation: "A local minimum occurs where f'(x) = 0 and f''(x) > 0.",
					requiredNodeIds: [BackwardNodeId.makeUnsafe("given-f-prime")]
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-f-prime"),
					factLabel: "f'(x) = 3x² - 3 = 0 and f''(1) = 6 > 0",
					valueText: "x = 1"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Solve f'(x) = 0 and check f''(x) > 0.",
					latexExpression: "x_{CT} = 1"
				}
			],
			finalAnswerText: "x = 1"
		}
	}),
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("bio-12-mendel-pedigree"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_12",
		subject: "biology",
		topicSlug: "quy-luat-di-truyen",
		title: "Mendelian Segregation and Pedigree Probability",
		realWorldHook: {
			phenomenonQuestion:
				"Why can two healthy parents have a child affected by a recessive genetic condition?",
			explanationMarkdown:
				"Heterozygous parents ($Aa$) each carry one recessive allele $a$, yielding a $1/4$ probability of $aa$."
		},
		analogyBlock: {
			title: "Two alleles act like two parallel lightbulbs with a backup",
			bodyMarkdown:
				"The room only goes dark when both bulbs fail simultaneously ($aa$)."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-bio-prob"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-bio-prob"),
					targetSymbol: "P(aa)",
					promptQuestion:
						"How is the probability P(aa) computed from heterozygous parents?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-mendel-cross"),
					distractorRuleNodeIds: []
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-mendel-cross"),
					formulaLatex: "P(aa) = \\frac{1}{2} \\times \\frac{1}{2}",
					explanation: "Multiply the gamete probabilities from both parents.",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("given-parents-hetero")
					]
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-parents-hetero"),
					factLabel: "Both parents are Aa so P(a) = 1/2",
					valueText: "25%"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Multiply gamete probabilities.",
					latexExpression: "P(aa) = \\frac{1}{4} = 25\\%"
				}
			],
			finalAnswerText: "25%"
		}
	}),
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("info-11-shortest-path-dp"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_11",
		subject: "informatics",
		topicSlug: "quy-hoach-dong",
		title: "Dynamic Programming and Optimal Step Cost",
		realWorldHook: {
			phenomenonQuestion:
				"How do GPS routing engines and Git diff find the shortest path in milliseconds?",
			explanationMarkdown:
				"Dynamic Programming memoizes optimal subproblems in $dp[i]$ to run in $O(N)$ time."
		},
		analogyBlock: {
			title: "Dynamic Programming is like writing intermediate totals on scratch paper",
			bodyMarkdown:
				"Reuse $dp[i-1]$ and $dp[i-2]$ instead of recomputing from scratch."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-dp-n"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-dp-n"),
					targetSymbol: "dp[i]",
					promptQuestion: "Which recurrence relation counts ways to reach step i?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-dp-transition"),
					distractorRuleNodeIds: []
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-dp-transition"),
					formulaLatex: "dp[i] = dp[i-1] + dp[i-2]",
					explanation: "Sum ways from step i-1 and step i-2.",
					requiredNodeIds: [BackwardNodeId.makeUnsafe("given-dp-base")]
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-dp-base"),
					factLabel: "Base cases dp[1] = 1, dp[2] = 2",
					valueText: "5"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Compute dp[3] = 3 and dp[4] = 5.",
					latexExpression: "dp[4] = 5"
				}
			],
			finalAnswerText: "5 ways"
		}
	})
]
