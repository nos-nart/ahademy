import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	diversifyConceptPackOptions,
	QuestionId
} from "@ahademy/domain"
import {
	PRIMARY_AND_MIDDLE_SEED_PACKS,
	PRIMARY_AND_MIDDLE_SEED_PACKS_EN
} from "./k12-stage-seed-packs"

const RAW_HIGH_SCHOOL_SEED_PACKS: ReadonlyArray<ConceptPack> = [
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_10",
		subject: "chemistry",
		topicSlug: "luong-chat",
		title: "Tính khối lượng chất từ số mol và phản ứng",
		eli5Block: {
			summaryQuestion: "Giải thích cực dễ hiểu (ELI5): Số mol là gì mà bài Hóa nào cũng phải đổi ra mol?",
			bodyMarkdown:
				"Nguyên tử quá nhỏ nên ta không thể cân từng hạt. Các nhà hóa học gom đúng $6.022 \\times 10^{23}$ hạt vào một túi gọi là **1 mol** (giống như 1 tá trứng luôn có 12 quả). Khi phản ứng, các chất kết hợp theo tỉ lệ số túi (số mol) chứ không theo số gam."
		},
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
		interactiveLab: {
			_tag: "BalanceScaleManipulative",
			title: "Cân thăng bằng Lượng chất: Cân 0.25 mol Fe₂O₃ (M = 160 g/mol)",
			instructionMarkdown:
				"Trên đĩa cân trái có $0.25\\text{ mol Fe}_2\\text{O}_3$ với khối lượng mol $M = 160\\text{ g/mol}$. Hãy bấm nút điều chỉnh quả cân bên phải (mỗi bước $10\\text{ g}$) cho đến khi cân thăng bằng ở đúng khối lượng $m = n \\times M = 40\\text{ g}$.",
			prediction: {
				questionMarkdown:
					"Dự đoán trước khi đặt quả cân: Nếu $1\\text{ mol Fe}_2\\text{O}_3$ nặng $160\\text{ g}$ thì $0.25\\text{ mol}$ (tức $\\frac{1}{4}\\text{ mol}$) sẽ nặng bao nhiêu gam?",
				options: [
					"40 g (vì m = 0.25 × 160)",
					"80 g (vì lấy 160 chia 2)",
					"160 g (vì khối lượng không phụ thuộc số mol)"
				],
				correctOptionIndex: 0,
				explanationMarkdown:
					"Áp dụng $m = n \\times M = 0.25 \\times 160 = 40\\text{ g}$."
			},
			leftPanLabel: "Đĩa trái: 0.25 mol Fe₂O₃ (M = 160 g/mol)",
			rightPanLabel: "Đĩa phải: Khối lượng quả cân m",
			initialRightWeight: 20,
			targetRightWeight: 40,
			stepWeight: 10,
			unitLabel: "g",
			deductionTakeawayMarkdown:
				"**Công thức quy đổi cốt lõi:** $m = n \\times M$. Muốn tìm khối lượng $m$ (gam), ta luôn nhân số mol $n$ với khối lượng mol $M$ (g/mol)."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-mass"),
					targetSymbol: "m(Fe_2O_3)",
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
						BackwardNodeId.makeUnsafe("goal-molar-mass")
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
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-molar-mass"),
					targetSymbol: "M(Fe_2O_3)",
					promptQuestion:
						"Chưa biết khối lượng mol M(Fe2O3) — biểu thức nào tính đúng M từ nguyên tử khối?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-molar-mass-sum"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-molar-mass-no-sub")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-molar-mass-sum"),
					formulaLatex: "M_{Fe_2O_3} = 2M_{Fe} + 3M_O",
					explanation:
						"Nhân nguyên tử khối mỗi nguyên tố với chỉ số nguyên tử tương ứng rồi cộng lại.",
					requiredNodeIds: [BackwardNodeId.makeUnsafe("given-molar-mass")],
					distractorHint: undefined
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-molar-mass-no-sub"),
					formulaLatex: "M_{Fe_2O_3} = M_{Fe} + M_O",
					explanation: "Cộng trực tiếp nguyên tử khối hai nguyên tố Fe và O.",
					requiredNodeIds: [],
					distractorHint:
						"Phân tử Fe2O3 có 2 nguyên tử Fe và 3 nguyên tử O nên phải nhân đúng chỉ số 2 và 3."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-molar-mass"),
					factLabel:
						"Bảng tuần hoàn: Fe = 56, O = 16",
					valueText: "Fe = 56, O = 16"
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
				],
				practiceExercises: [
					{
						exerciseId: "chem-mol-ex-1-basic",
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Tính khối lượng Al2O3 từ số mol",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-mol-basic-1"),
							promptMarkdown:
								"Cho $0.2\\text{ mol}$ nhôm oxit ($\\text{Al}_2\\text{O}_3$, biết $\\text{Al}=27, \\text{O}=16$). Tính khối lượng $m$ (gam) của lượng $\\text{Al}_2\\text{O}_3$ trên.",
							expectedNumericAnswer: 20.4,
							tolerance: 0.05,
							explanationMarkdown: "$M_{\\text{Al}_2\\text{O}_3} = 2 \\times 27 + 3 \\times 16 = 102\\text{ g/mol} \\Rightarrow m = 0.2 \\times 102 = 20.4\\text{ g}$."
						},
						checkpointSteps: [
							{
								stepId: "mol-step-1",
								promptMarkdown: "Khối lượng mol phân tử $M$ của $\\text{Al}_2\\text{O}_3$ bằng bao nhiêu?",
								options: [
									"$102\\text{ g/mol}$",
									"$43\\text{ g/mol}$",
									"$86\\text{ g/mol}$",
									"$150\\text{ g/mol}$"
								],
								correctOptionIndex: 0,
								explanationMarkdown: "Trong $\\text{Al}_2\\text{O}_3$ có 2 nguyên tử Al ($2 \\times 27 = 54$) và 3 nguyên tử O ($3 \\times 16 = 48$), tổng là $102\\text{ g/mol}$."
							}
						],
						solutionMethods: [
							{
								methodId: "sol-mol-m1",
								label: "Cách 1: Dùng công thức trực tiếp m = n × M",
								whenToUse: "Khi chỉ có một hợp chất tinh khiết đã biết công thức phân tử.",
								comparisonNote: "Ngắn gọn, chuẩn trình bày tự luận.",
								steps: [
									{
										stepNumber: 1,
										description: "Tính khối lượng mol của Al2O3.",
										latexExpression: "M_{\\text{Al}_2\\text{O}_3} = 2 \\times 27 + 3 \\times 16 = 102\\text{ (g/mol)}"
									},
									{
										stepNumber: 2,
										description: "Nhân số mol với khối lượng mol.",
										latexExpression: "m = 0.2 \\times 102 = 20.4\\text{ (g)}"
									}
								]
							},
							{
								methodId: "sol-mol-m2",
								label: "Cách 2: Bảo toàn nguyên tố Al và O",
								whenToUse: "Khi muốn luyện phản xạ tách nguyên tố cho bài toán hỗn hợp oxit.",
								comparisonNote: "Không cần nhớ M của cả phân tử, cộng trực tiếp m(Al) + m(O).",
								steps: [
									{
										stepNumber: 1,
										description: "Xác định số mol từng nguyên tố Al và O.",
										latexExpression: "n_{\\text{Al}} = 2 \\times 0.2 = 0.4\\text{ mol}, \\quad n_{\\text{O}} = 3 \\times 0.2 = 0.6\\text{ mol}"
									},
									{
										stepNumber: 2,
										description: "Cộng khối lượng hai nguyên tố.",
										latexExpression: "m = 27 \\times 0.4 + 16 \\times 0.6 = 10.8 + 9.6 = 20.4\\text{ (g)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-mol-ex-2-inter",
						difficulty: "intermediate",
						title: "Bài 2 (Vận dụng): Tính khối lượng kết tủa thu được từ phản ứng",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-mol-inter-1"),
							promptMarkdown:
								"Dẫn hoàn toàn $0.15\\text{ mol}$ khí $\\text{CO}_2$ vào dung dịch $\\text{Ca(OH)}_2$ dư. Khối lượng kết tủa $\\text{CaCO}_3$ ($\\text{Ca}=40, \\text{C}=12, \\text{O}=16$) thu được là bao nhiêu?",
							options: ["$15\\text{ g}$", "$10\\text{ g}$", "$20\\text{ g}$", "$12.5\\text{ g}$"],
							correctOptionIndex: 0,
							explanationMarkdown: "Bảo toàn nguyên tố C: $n_{\\text{CaCO}_3} = n_{\\text{CO}_2} = 0.15\\text{ mol} \\Rightarrow m = 0.15 \\times 100 = 15\\text{ g}$."
						},
						solutionMethods: [
							{
								methodId: "sol-mol-inter-m1",
								label: "Cách 1: Bảo toàn nguyên tố Cacbon (Nhẩm 5 giây)",
								whenToUse: "Khi kiềm dư, toàn bộ C trong CO2 chuyển hết vào kết tủa CaCO3.",
								comparisonNote: "Nhanh nhất cho trắc nghiệm, không cần viết phương trình.",
								steps: [
									{
										stepNumber: 1,
										description: "Bảo toàn nguyên tố C.",
										latexExpression: "n_{\\text{CaCO}_3} = n_{\\text{CO}_2} = 0.15\\text{ mol}"
									},
									{
										stepNumber: 2,
										description: "Nhân với M(CaCO3) = 100.",
										latexExpression: "m_{\\text{CaCO}_3} = 0.15 \\times 100 = 15\\text{ (g)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-mol-ex-3-adv",
						difficulty: "advanced",
						title: "Bài 3 (Nâng cao): Quy đổi hỗn hợp oxit sắt FeO, Fe2O3, Fe3O4",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-mol-adv-1"),
							promptMarkdown:
								"Một hỗn hợp $X$ gồm $\\text{FeO}$, $\\text{Fe}_2\\text{O}_3$ và $\\text{Fe}_3\\text{O}_4$ trong đó tổng số mol nguyên tử $\\text{Fe}$ là $0.6\\text{ mol}$ và số mol nguyên tử $\\text{O}$ là $0.8\\text{ mol}$. Tính tổng khối lượng $m$ (gam) của hỗn hợp $X$.",
							expectedNumericAnswer: 46.4,
							tolerance: 0.05,
							explanationMarkdown: "Quy đổi hỗn hợp về hai nguyên tố $\\text{Fe}$ và $\\text{O}$: $m_X = m_{\\text{Fe}} + m_{\\text{O}} = 56 \\times 0.6 + 16 \\times 0.8 = 33.6 + 12.8 = 46.4\\text{ g}$."
						},
						solutionMethods: [
							{
								methodId: "sol-mol-adv-m1",
								label: "Cách 1: Quy đổi nguyên tố kết hợp Bảo toàn khối lượng",
								whenToUse: "Bài toán hỗn hợp nhiều oxit của cùng một kim loại nhiều hóa trị.",
								comparisonNote: "Giải quyết bài toán chỉ bằng 1 dòng mà không cần tìm số mol từng oxit.",
								steps: [
									{
										stepNumber: 1,
										description: "Áp dụng định luật bảo toàn khối lượng theo nguyên tố.",
										latexExpression: "m_X = m_{\\text{Fe}} + m_{\\text{O}} = 56 \\times 0.6 + 16 \\times 0.8 = 46.4\\text{ (g)}"
									}
								]
							}
						]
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
				],
				practiceExercises: [
					{
						exerciseId: "chem-redox-ex-basic",
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Khử CuO bằng khí CO dư",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-redox-basic"),
							promptMarkdown:
								"Khử hoàn toàn $8\\text{ g}$ $\\text{CuO}$ ($\\text{Cu}=64, \\text{O}=16$) bằng khí $\\text{CO}$ dư ở nhiệt độ cao. Tính khối lượng kim loại $\\text{Cu}$ (gam) thu được.",
							expectedNumericAnswer: 6.4,
							tolerance: 0.05,
							explanationMarkdown:
								"$n_{\\text{CuO}} = \\frac{8}{80} = 0.1\\text{ mol} \\Rightarrow m_{\\text{Cu}} = 0.1 \\times 64 = 6.4\\text{ g}$."
						},
						solutionMethods: [
							{
								methodId: "m1-cuo-co",
								label: "Cách 1: Bảo toàn nguyên tố Cu",
								whenToUse: "Khi khử hoàn toàn 1 oxit kim loại thành kim loại.",
								comparisonNote: "Nhẩm 1 bước n(Cu) = n(CuO).",
								steps: [
									{
										stepNumber: 1,
										description: "Tính số mol CuO và suy ra khối lượng Cu.",
										latexExpression: "m_{\\text{Cu}} = \\frac{8}{80} \\times 64 = 6.4\\text{ (g)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-redox-ex-inter",
						difficulty: "intermediate",
						title: "Bài 2 (Vận dụng): Tính khối lượng kim loại bằng định luật tách nguyên tử Oxi",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-redox-inter"),
							promptMarkdown:
								"Dẫn khí $\\text{CO}$ dư qua $24\\text{ g}$ hỗn hợp $\\text{Fe}_2\\text{O}_3$ và $\\text{CuO}$ nung nóng, sau phản ứng hoàn toàn thu được $0.4\\text{ mol}$ khí $\\text{CO}_2$. Tính khối lượng hỗn hợp kim loại (gam) thu được.",
							expectedNumericAnswer: 17.6,
							tolerance: 0.05,
							explanationMarkdown:
								"Bản chất $\\text{CO} + [\\text{O}] \\rightarrow \\text{CO}_2 \\Rightarrow n_{\\text{O (trong oxit)}} = n_{\\text{CO}_2} = 0.4\\text{ mol} \\Rightarrow m_{\\text{kim loại}} = m_{\\text{oxit}} - m_{\\text{O}} = 24 - 16 \\times 0.4 = 17.6\\text{ g}$."
						},
						solutionMethods: [
							{
								methodId: "m1-oxygen-transfer",
								label: "Cách 1: Bản chất CO lấy O trong oxit (n_O = n_CO2)",
								whenToUse: "Bài toán hỗn hợp nhiều oxit bị khử bởi CO/H2.",
								comparisonNote: "Không cần viết bất kỳ phương trình phản ứng nào.",
								steps: [
									{
										stepNumber: 1,
										description: "Trừ khối lượng nguyên tử O đã chuyển sang CO2.",
										latexExpression: "m_{\\text{KL}} = 24 - 16 \\times 0.4 = 17.6\\text{ (g)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-redox-ex-adv",
						difficulty: "advanced",
						title: "Bài 3 (Nâng cao): Bảo toàn khối lượng kết hợp kết tủa CaCO3",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-redox-adv"),
							promptMarkdown:
								"Khử hoàn toàn $32\\text{ g}$ hỗn hợp gồm $\\text{FeO}, \\text{Fe}_2\\text{O}_3, \\text{Fe}_3\\text{O}_4$ bằng $\\text{CO}$ dư, toàn bộ khí $\\text{CO}_2$ sinh ra dẫn vào dung dịch $\\text{Ca(OH)}_2$ dư thu được $50\\text{ g}$ kết tủa $\\text{CaCO}_3$. Tính khối lượng sắt $m_{\\text{Fe}}$ (gam) thu được.",
							expectedNumericAnswer: 24,
							tolerance: 0.05,
							explanationMarkdown:
								"$n_{\\text{O}} = n_{\\text{CO}_2} = n_{\\text{CaCO}_3} = \\frac{50}{100} = 0.5\\text{ mol} \\Rightarrow m_{\\text{Fe}} = 32 - 16 \\times 0.5 = 24\\text{ g}$."
						},
						solutionMethods: [
							{
								methodId: "m1-chain-conservation",
								label: "Cách 1: Chuỗi bảo toàn n(O) = n(CO2) = n(CaCO3)",
								whenToUse: "Khi đề bài nối bài toán khử oxit với bài toán hấp thụ CO2 vào kiềm dư.",
								comparisonNote: "Giải quyết trong 10 giây bằng 1 phép trừ.",
								steps: [
									{
										stepNumber: 1,
										description: "Suy ra số mol O trong oxit từ số mol CaCO3 và trừ khối lượng O.",
										latexExpression: "m_{\\text{Fe}} = 32 - 16 \\times \\frac{50}{100} = 24\\text{ (g)}"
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
		conceptId: ConceptId.makeUnsafe("phys-10-free-fall"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_10",
		subject: "physics",
		topicSlug: "dong-hoc",
		title: "Sự rơi tự do và cách đo độ sâu giếng bằng đồng hồ bấm giây",
		eli5Block: {
			summaryQuestion:
				"Giải thích cực dễ hiểu (ELI5): Vì sao trong chân không chiếc lông vũ và quả tạ sắt lại chạm đất cùng một lúc?",
			bodyMarkdown:
				"Khi không có sức cản không khí làm 'phanh', Trái Đất tăng tốc cho **mọi vật** với cùng một nhịp gia tốc $g \\approx 9.8\\text{ m/s}^2$ bất kể vật nặng hay nhẹ. Vì cùng xuất phát từ đứng yên và cùng tăng tốc như nhau mỗi giây, cả hai luôn rơi song song và chạm đất cùng lúc."
		},
		realWorldHook: {
			phenomenonQuestion:
				"Làm sao đo độ sâu của một hang động hay giếng sâu khi bạn chỉ có một viên đá và điện thoại bấm giờ?",
			explanationMarkdown:
				"Khi thả viên đá rơi tự do, gia tốc trọng trường $g$ tăng vận tốc của viên đá đều đặn theo thời gian. Chỉ cần đếm số giây từ lúc thả đến khi viên đá chạm đáy, công thức rơi tự do cho biết chính xác độ sâu.",
			articleMarkdown: [
				"## Cơ chế vật lí đằng sau sự rơi tự do",
				"",
				"Khi một viên đá được thả nhẹ từ trạng thái đứng yên và lực cản không khí không đáng kể, lực duy nhất chi phối chuyển động là trọng lực của Trái Đất. Thay vì rơi với vận tốc cố định, viên đá tăng tốc đều đặn thêm khoảng $9.8\\text{ m/s}$ sau mỗi giây trôi qua.",
				"",
				"$$",
				"h = \\frac{1}{2} g t^2",
				"$$",
				"",
				"Bởi vận tốc lớn dần theo từng khoảnh khắc, quãng đường viên đá đi được không tăng tuyến tính mà tăng theo **bình phương thời gian** $t^2$. Chỉ cần thời gian rơi tăng gấp đôi, độ sâu tương ứng đã tăng gấp bốn lần.",
				"",
				"> Trong chân không, mọi vật đều rơi với cùng một gia tốc $g \\approx 9.8\\text{ m/s}^2$ — bất kể đó là chiếc lông vũ nhẹ bẫng hay một quả tạ sắt nặng hàng chục kilôgam.",
				"",
				"## Đo độ sâu giếng bằng đồng hồ bấm giây",
				"",
				"Giả sử bạn thả một viên sỏi gọn, nặng từ miệng giếng và bấm giờ thấy sau $t = 3\\text{ s}$ thì nghe thấy tiếng chạm đáy. Các bước ước lượng độ sâu thực hiện như sau:",
				"",
				"1. **Xác định thông số đầu vào** — gia tốc rơi tự do tại mặt đất $g = 9.8\\text{ m/s}^2$ và thời gian rơi đo được $t = 3\\text{ s}$.",
				"2. **Thay vào phương trình quãng đường** — $h = \\frac{1}{2} \\times 9.8 \\times 3^2 = 44.1\\text{ m}$.",
				"3. **Kiểm tra tốc độ chạm đáy** — $v = g t = 9.8 \\times 3 = 29.4\\text{ m/s}$ (tương đương hơn $105\\text{ km/h}$).",
				"",
				"Bảng dưới đây cho thấy quãng đường rơi tăng vọt nhanh thế nào chỉ trong vài giây đầu tiên:",
				"",
				"| Thời gian rơi $t$ | Vận tốc chạm đáy $v = gt$ | Độ sâu ước lượng $h = \\frac{1}{2}gt^2$ |",
				"| --- | --- | --- |",
				"| $1\\text{ s}$ | $9.8\\text{ m/s}$ | $4.9\\text{ m}$ |",
				"| $2\\text{ s}$ | $19.6\\text{ m/s}$ | $19.6\\text{ m}$ |",
				"| $3\\text{ s}$ | $29.4\\text{ m/s}$ | $44.1\\text{ m}$ |",
				"| $4\\text{ s}$ | $39.2\\text{ m/s}$ | $78.4\\text{ m}$ |",
				"",
				"## Khi nào phép đo thực tế cần hiệu chỉnh?",
				"",
				"Phương pháp thả đá cho sai số dưới $5\\%$ với giếng nông dưới $50\\text{ m}$, nhưng ở các hố sụt sâu hơn, hai yếu tố thực tế bắt đầu lộ rõ:",
				"",
				"- **Độ trễ truyền âm**: Âm thanh truyền ngược từ đáy lên miệng giếng với tốc độ khoảng $343\\text{ m/s}$. Ở độ sâu $44.1\\text{ m}$, tiếng vọng mất thêm khoảng $0.13\\text{ s}$ mới đến tai bạn, khiến thời gian bấm giờ hơi lớn hơn thời gian rơi thực.",
				"- **Lực cản không khí**: Viên đá quá nhỏ hoặc góc cạnh sẽ bị không khí hãm lại đáng kể khi vận tốc vượt quá $25\\text{ m/s}$; vì thế các nhà thám hiểm hang động luôn chọn viên sỏi tròn, đặc hoặc chuyển sang máy đo khoảng cách laser.",
				"",
				"> [!TIP]",
				"> Khi không có sức cản không khí làm phanh, Trái Đất tăng tốc cho **mọi vật** với cùng nhịp $g \\approx 9.8\\text{ m/s}^2$ bất kể khối lượng. Nắm chắc mối quan hệ tỉ lệ với $t^2$ giúp bạn ước lượng nhanh độ cao chỉ bằng phép nhẩm $h \\approx 5 t^2$."
			].join("\n")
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
				],
				practiceExercises: [
					{
						exerciseId: "phys-fall-ex-basic",
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Tính quãng đường rơi tự do trong 2 giây",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-phys-fall-basic"),
							promptMarkdown:
								"Một vật rơi tự do không vận tốc đầu tại nơi có $g = 10\\text{ m/s}^2$. Tính quãng đường $h$ (mét) vật rơi được trong $t = 2\\text{ s}$ đầu tiên.",
							expectedNumericAnswer: 20,
							tolerance: 0.1,
							explanationMarkdown:
								"$h = \\frac{1}{2} g t^2 = \\frac{1}{2} \\times 10 \\times 2^2 = 20\\text{ m}$."
						},
						solutionMethods: [
							{
								methodId: "m1-phys-basic",
								label: "Cách 1: Công thức động học h = 1/2 g·t²",
								whenToUse: "Khi đã biết gia tốc g và thời gian rơi t.",
								comparisonNote: "Thay số trực tiếp 1 dòng.",
								steps: [
									{
										stepNumber: 1,
										description: "Thay g = 10 và t = 2 vào công thức.",
										latexExpression: "h = \\frac{1}{2} \\times 10 \\times 2^2 = 20\\text{ (m)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "phys-fall-ex-inter",
						difficulty: "intermediate",
						title: "Bài 2 (Vận dụng): Tính vận tốc chạm đất từ độ cao h",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-phys-fall-inter"),
							promptMarkdown:
								"Thả một vật rơi tự do từ độ cao $h = 45\\text{ m}$ xuống đất tại nơi có $g = 10\\text{ m/s}^2$. Tính vận tốc $v$ ($\\text{m/s}$) của vật ngay trước khi chạm đất.",
							expectedNumericAnswer: 30,
							tolerance: 0.1,
							explanationMarkdown:
								"$v = \\sqrt{2gh} = \\sqrt{2 \\times 10 \\times 45} = \\sqrt{900} = 30\\text{ m/s}$."
						},
						solutionMethods: [
							{
								methodId: "m1-phys-inter",
								label: "Cách 1: Hệ thức độc lập thời gian v = √(2gh)",
								whenToUse: "Khi đề bài cho độ cao h và hỏi vận tốc v mà không cho thời gian t.",
								comparisonNote: "Bỏ qua bước tìm thời gian trung gian t.",
								steps: [
									{
										stepNumber: 1,
										description: "Áp dụng công thức v² = 2gh.",
										latexExpression: "v = \\sqrt{2 \\times 10 \\times 45} = 30\\text{ (m/s)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "phys-fall-ex-adv",
						difficulty: "advanced",
						title: "Bài 3 (Nâng cao): Quãng đường rơi trong giây cuối cùng",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-phys-fall-adv"),
							promptMarkdown:
								"Một vật rơi tự do từ độ cao $h$ trong tổng thời gian $t = 4\\text{ s}$ ($g = 10\\text{ m/s}^2$). Tính quãng đường $\\Delta h$ (mét) vật rơi được chỉ tính riêng trong **giây cuối cùng** (giây thứ 4).",
							expectedNumericAnswer: 35,
							tolerance: 0.1,
							explanationMarkdown:
								"Quãng đường trong $4\\text{ s}$ là $h_4 = \\frac{1}{2} \\cdot 10 \\cdot 4^2 = 80\\text{ m}$. Quãng đường trong $3\\text{ s}$ đầu là $h_3 = \\frac{1}{2} \\cdot 10 \\cdot 3^2 = 45\\text{ m}$. Vậy $\\Delta h = 80 - 45 = 35\\text{ m}$."
						},
						solutionMethods: [
							{
								methodId: "m1-phys-adv-diff",
								label: "Cách 1: Hiệu quãng đường Δh = h(t) - h(t-1)",
								whenToUse: "Khi bài toán hỏi quãng đường trong giây thứ n hoặc giây cuối cùng.",
								comparisonNote: "Trực quan, áp dụng công thức rút gọn Δh = g(t - 0.5).",
								steps: [
									{
										stepNumber: 1,
										description: "Lấy quãng đường 4 giây trừ quãng đường 3 giây đầu.",
										latexExpression: "\\Delta h = \\frac{1}{2}g(4^2 - 3^2) = 5 \\times 7 = 35\\text{ (m)}"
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
		conceptId: ConceptId.makeUnsafe("math-12-cubic-extrema"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_12",
		subject: "math",
		topicSlug: "cuc-tri-ham-so",
		title: "Cực trị của hàm số bậc ba và bài toán hàm hợp",
		eli5Block: {
			summaryQuestion:
				"Giải thích cực dễ hiểu (ELI5): Vì sao tại điểm cực đại hay cực tiểu của đồ thị, đạo hàm f'(x) lại bằng 0?",
			bodyMarkdown:
				"Đạo hàm $f'(x)$ chính là **độ dốc** của con đường. Khi đang leo lên dốc thì độ dốc dương ($f'(x) > 0$), khi xuống dốc thì độ dốc âm ($f'(x) < 0$). Ngay tại khoảnh khắc chuyển từ lên dốc sang xuống dốc ở đỉnh đồi (hoặc từ xuống dốc sang lên dốc ở đáy thung lũng), mặt đất phải nằm ngang tức thời — tức là độ dốc bằng $0$ ($f'(x) = 0$)."
		},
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
				],
				practiceExercises: [
					{
						exerciseId: "math-extrema-ex-basic",
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Tìm hoành độ điểm cực đại của hàm bậc ba",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math-ext-basic"),
							promptMarkdown:
								"Cho hàm số $f(x) = x^3 - 3x + 2$. Tìm hoành độ điểm **cực đại** $x_{\\text{CĐ}}$ của hàm số.",
							expectedNumericAnswer: -1,
							tolerance: 0.01,
							explanationMarkdown:
								"$f'(x) = 3x^2 - 3 = 0 \\iff x = \\pm 1$. Vì $f''(-1) = -6 < 0$ nên $x_{\\text{CĐ}} = -1$."
						},
						solutionMethods: [
							{
								methodId: "m1-math-basic",
								label: "Cách 1: Dùng dấu của đạo hàm bậc hai f''(x)",
								whenToUse: "Khi hàm số là đa thức bậc 3 tường minh.",
								comparisonNote: "Ngắn gọn, không cần lập bảng biến thiên.",
								steps: [
									{
										stepNumber: 1,
										description: "Giải f'(x) = 0 và kiểm tra f''(-1) = -6 < 0.",
										latexExpression: "x_{\\text{CĐ}} = -1"
									}
								]
							}
						]
					},
					{
						exerciseId: "math-extrema-ex-inter",
						difficulty: "intermediate",
						title: "Bài 2 (Vận dụng): Tính giá trị cực tiểu y_CT của hàm số bậc ba",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math-ext-inter"),
							promptMarkdown:
								"Cho hàm số $y = x^3 - 3x^2 + 4$. Giá trị cực tiểu $y_{\\text{CT}}$ của hàm số bằng bao nhiêu?",
							expectedNumericAnswer: 0,
							tolerance: 0.01,
							explanationMarkdown:
								"$y' = 3x^2 - 6x = 0 \\iff x = 0$ hoặc $x = 2$. Tại $x = 2$ có $y''(2) = 12 - 6 = 6 > 0$ nên $y_{\\text{CT}} = y(2) = 8 - 12 + 4 = 0$."
						},
						solutionMethods: [
							{
								methodId: "m1-math-inter",
								label: "Cách 1: Tìm nghiệm đạo hàm và thay vào hàm số y(x)",
								whenToUse: "Khi đề bài hỏi giá trị cực trị (tung độ y) thay vì điểm cực trị x.",
								comparisonNote: "Chú ý phân biệt rõ điểm cực tiểu x = 2 và giá trị cực tiểu y = 0.",
								steps: [
									{
										stepNumber: 1,
										description: "Tìm điểm cực tiểu x = 2 và tính y(2).",
										latexExpression: "y_{\\text{CT}} = 2^3 - 3(2^2) + 4 = 0"
									}
								]
							}
						]
					},
					{
						exerciseId: "math-extrema-ex-adv",
						difficulty: "advanced",
						title: "Bài 3 (Nâng cao): Đếm số điểm cực trị của hàm hợp g(x) = f(x² - 2x)",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math-ext-adv"),
							promptMarkdown:
								"Cho hàm số bậc ba $y = f(x)$ có đạo hàm $f'(x) = x^2 - 1$. Hàm số hợp $g(x) = f(x^2 - 2x)$ có bao nhiêu điểm cực trị?",
							expectedNumericAnswer: 3,
							tolerance: 0,
							explanationMarkdown:
								"$g'(x) = (2x - 2)f'(x^2 - 2x) = 0 \\iff x = 1$, hoặc $x^2 - 2x = 1$ (2 nghiệm phân biệt), hoặc $x^2 - 2x = -1 \\iff (x - 1)^2 = 0$ (nghiệm kép $x = 1$). Tổng hợp lại $x = 1$ là nghiệm bội 3 (bội lẻ nên đổi dấu) cùng 2 nghiệm đơn của $x^2 - 2x = 1$, vậy có **3** điểm cực trị."
						},
						solutionMethods: [
							{
								methodId: "m1-math-adv",
								label: "Cách 1: Đếm số nghiệm bội lẻ của phương trình g'(x) = 0",
								whenToUse: "Bài toán đếm số điểm cực trị của hàm hợp g(x) = f(u(x)).",
								comparisonNote: "Chỉ giữ lại nghiệm đơn và nghiệm bội lẻ.",
								steps: [
									{
										stepNumber: 1,
										description: "Giải u'(x) = 0 và f'(u(x)) = 0, gộp bội của nghiệm trùng x = 1.",
										latexExpression: "g'(x) = 2(x - 1)^3(x^2 - 2x - 1) \\Rightarrow 3\\text{ nghiệm bội lẻ}"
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
		conceptId: ConceptId.makeUnsafe("bio-12-mendel-pedigree"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_12",
		subject: "biology",
		topicSlug: "quy-luat-di-truyen",
		title: "Quy luật phân li Mendel và bài toán xác suất phả hệ",
		eli5Block: {
			summaryQuestion:
				"Giải thích cực dễ hiểu (ELI5): Vì sao bố mẹ không mắc bệnh di truyền mà con sinh ra vẫn có 25% nguy cơ mắc bệnh?",
			bodyMarkdown:
				"Mỗi người nhận 1 bản sao gen từ bố và 1 bản sao từ mẹ. Alen lành $A$ giống như người bảo vệ khỏe mạnh, còn alen bệnh $a$ là bản sao lỗi. Khi bố mẹ đều mang $Aa$, cả hai vẫn khỏe mạnh nhưng mỗi người có xác suất $50\\%$ trao bản sao $a$ cho con; xác suất cả bố và mẹ cùng trao $a$ là $50\\% \\times 50\\% = 25\\%$."
		},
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
				],
				practiceExercises: [
					{
						exerciseId: "bio-mendel-ex-basic",
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Xác suất sinh con kiểu hình lặn từ phép lai Aa × Aa",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-bio-mendel-basic"),
							promptMarkdown:
								"Cho phép lai $P: Aa \\times Aa$ (alen $A$ trội hoàn toàn so với $a$). Tính tỉ lệ phần trăm ($\\%$) đời con $F_1$ có kiểu gen đồng hợp lặn $aa$.",
							expectedNumericAnswer: 25,
							tolerance: 0.1,
							explanationMarkdown:
								"$P(aa) = \\frac{1}{2} \\times \\frac{1}{2} = \\frac{1}{4} = 25\\%$."
						},
						solutionMethods: [
							{
								methodId: "m1-bio-basic",
								label: "Cách 1: Tích xác suất giao tử a từ hai bên bố mẹ",
								whenToUse: "Khi đã biết kiểu gen dị hợp Aa của cả bố và mẹ.",
								comparisonNote: "Nhẩm nhanh 1/2 × 1/2 = 25%.",
								steps: [
									{
										stepNumber: 1,
										description: "Nhân xác suất giao tử a của bố (1/2) với mẹ (1/2).",
										latexExpression: "P(aa) = 25\\%"
									}
								]
							}
						]
					},
					{
						exerciseId: "bio-mendel-ex-inter",
						difficulty: "intermediate",
						title: "Bài 2 (Vận dụng): Xác suất sinh con bình thường mang alen bệnh (Aa)",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-bio-mendel-inter"),
							promptMarkdown:
								"Một cặp vợ chồng đều dị hợp $Aa$ sinh được một người con có kiểu hình **bình thường** ($A-$). Xác suất để người con bình thường này mang alen bệnh (kiểu gen $Aa$, làm tròn đến hàng phần trăm theo $\\%$ như $66.67$) là bao nhiêu $\\%$?",
							expectedNumericAnswer: 66.67,
							tolerance: 0.1,
							explanationMarkdown:
								"Trong số các cá thể bình thường ($\\frac{1}{4}AA : \\frac{2}{4}Aa$), tỉ lệ kiểu gen dị hợp $Aa$ là $\\frac{2}{3} \\approx 66.67\\%$."
						},
						solutionMethods: [
							{
								methodId: "m1-bio-inter",
								label: "Cách 1: Xác suất có điều kiện trên tập kiểu hình trội (1/3 AA : 2/3 Aa)",
								whenToUse: "Khi đề bài khẳng định cá thể có kiểu hình bình thường và hỏi xác suất mang gen dị hợp.",
								comparisonNote: "Nhớ tỉ lệ vàng: trong nhóm A- của phép lai Aa × Aa luôn có 1/3 AA và 2/3 Aa.",
								steps: [
									{
										stepNumber: 1,
										description: "Loại bỏ tổ hợp aa vì cá thể đã biết là bình thường.",
										latexExpression: "P(Aa \\mid A-) = \\frac{2}{3} \\approx 66.67\\%"
									}
								]
							}
						]
					},
					{
						exerciseId: "bio-mendel-ex-adv",
						difficulty: "advanced",
						title: "Bài 3 (Nâng cao): Xác suất phả hệ kết hợp giới tính",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-bio-mendel-adv"),
							promptMarkdown:
								"Bố mẹ đều dị hợp $Aa$ về bệnh bạch tạng (nằm trên NST thường). Tính xác suất (theo $\\%$) để họ sinh được một người **con gái không mắc bệnh**.",
							expectedNumericAnswer: 37.5,
							tolerance: 0.1,
							explanationMarkdown:
								"Xác suất sinh con gái là $\\frac{1}{2}$, xác suất không mắc bệnh ($A-$) là $\\frac{3}{4} \\Rightarrow P = \\frac{1}{2} \\times \\frac{3}{4} = \\frac{3}{8} = 37.5\\%$."
						},
						solutionMethods: [
							{
								methodId: "m1-bio-adv",
								label: "Cách 1: Nhân xác suất giới tính (1/2) với xác suất kiểu hình trội (3/4)",
								whenToUse: "Khi gen nằm trên NST thường và câu hỏi kèm điều kiện con trai/con gái.",
								comparisonNote: "Hai biến cố giới tính và kiểu hình NST thường độc lập với nhau.",
								steps: [
									{
										stepNumber: 1,
										description: "Nhân P(con gái) = 1/2 với P(A-) = 3/4.",
										latexExpression: "P = \\frac{1}{2} \\times \\frac{3}{4} = 37.5\\%"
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
		conceptId: ConceptId.makeUnsafe("info-11-shortest-path-dp"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_11",
		subject: "informatics",
		topicSlug: "quy-hoach-dong",
		title: "Quy hoạch động và bài toán tối ưu chi phí bước nhảy",
		eli5Block: {
			summaryQuestion:
				"Giải thích cực dễ hiểu (ELI5): Quy hoạch động khác gì với việc thử từng cách từ đầu?",
			bodyMarkdown:
				"Thử lại từ đầu giống như mỗi lần muốn biết bậc thang thứ 5 có mấy cách leo thì bạn lại chạy xuống tầng trệt đếm lại bậc 1, 2, 3, 4. **Quy hoạch động** là cầm tờ giấy ghi kết quả của bậc 3 và bậc 4 lại; khi lên bậc 5 chỉ cần cộng hai số đã ghi sẵn trong 1 giây."
		},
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
				],
				practiceExercises: [
					{
						exerciseId: "info-dp-ex-basic",
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Tính số cách bước lên bậc thang thứ 5",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-info-dp-basic"),
							promptMarkdown:
								"Một cầu thang có $n = 5$ bậc, mỗi bước đi $1$ hoặc $2$ bậc ($dp[1] = 1, dp[2] = 2$). Có bao nhiêu cách khác nhau để bước lên tới bậc thứ $5$?",
							expectedNumericAnswer: 8,
							tolerance: 0,
							explanationMarkdown:
								"$dp[3] = 3, dp[4] = 5, dp[5] = dp[4] + dp[3] = 5 + 3 = 8$."
						},
						solutionMethods: [
							{
								methodId: "m1-info-basic",
								label: "Cách 1: Truy hồi tuyến tính dp[i] = dp[i-1] + dp[i-2]",
								whenToUse: "Khi mỗi bước được phép tiến 1 hoặc 2 bậc.",
								comparisonNote: "Chính là dãy số Fibonacci.",
								steps: [
									{
										stepNumber: 1,
										description: "Tính dp[5] = dp[4] + dp[3].",
										latexExpression: "dp[5] = 5 + 3 = 8"
									}
								]
							}
						]
					},
					{
						exerciseId: "info-dp-ex-inter",
						difficulty: "intermediate",
						title: "Bài 2 (Vận dụng): Cầu thang có bậc bị hỏng",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-info-dp-inter"),
							promptMarkdown:
								"Một cầu thang có $n = 4$ bậc, mỗi lần bước $1$ hoặc $2$ bậc, nhưng **bậc thứ 2 bị hỏng** không được dẫm lên ($dp[2] = 0$). Hỏi có bao nhiêu cách bước từ chân cầu thang ($dp[0] = 1$) lên bậc thứ $4$?",
							expectedNumericAnswer: 1,
							tolerance: 0,
							explanationMarkdown:
								"$dp[0] = 1, dp[1] = 1, dp[2] = 0$ (bị hỏng) $\\Rightarrow dp[3] = dp[2] + dp[1] = 1 \\Rightarrow dp[4] = dp[3] + dp[2] = 1 + 0 = 1$."
						},
						solutionMethods: [
							{
								methodId: "m1-info-inter",
								label: "Cách 1: Gán dp[k] = 0 tại các bậc bị cấm",
								whenToUse: "Khi có các trạng thái chướng ngại vật không được phép đi vào.",
								comparisonNote: "Giữ nguyên công thức truy hồi, chỉ ép dp[bậc hỏng] = 0.",
								steps: [
									{
										stepNumber: 1,
										description: "Đặt dp[2] = 0 rồi tính dp[3] = 1 và dp[4] = 1.",
										latexExpression: "dp[4] = dp[3] + dp[2] = 1 + 0 = 1"
									}
								]
							}
						]
					},
					{
						exerciseId: "info-dp-ex-adv",
						difficulty: "advanced",
						title: "Bài 3 (Nâng cao): Chi phí tối thiểu leo cầu thang (Frog Jump)",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-info-dp-adv"),
							promptMarkdown:
								"Cho 4 hòn đá có độ cao $h = [10, 30, 40, 20]$. Từ đá $i$ nhảy sang $j$ ($j \\in \\{i+1, i+2\\}$) tốn chi phí $|h_i - h_j|$. Tính tổng chi phí nhỏ nhất để nhảy từ đá 1 đến đá 4.",
							expectedNumericAnswer: 30,
							tolerance: 0,
							explanationMarkdown:
								"$dp[1] = 0$, $dp[2] = |30 - 10| = 20$, $dp[3] = \\min(dp[2] + |40 - 30|, dp[1] + |40 - 10|) = 30$, $dp[4] = \\min(dp[3] + |20 - 40|, dp[2] + |20 - 30|) = \\min(50, 20 + 10) = 30$."
						},
						solutionMethods: [
							{
								methodId: "m1-info-adv",
								label: "Cách 1: Quy hoạch động cực tiểu dp[i] = min(dp[i-1] + cost, dp[i-2] + cost)",
								whenToUse: "Bài toán tối ưu hóa chi phí đường đi trên DAG hoặc mảng 1 chiều.",
								comparisonNote: "Thời gian O(N), chọn phương án nhảy từ đá 1 -> đá 2 -> đá 4.",
								steps: [
									{
										stepNumber: 1,
										description: "Tính lần lượt dp[2] = 20, dp[3] = 30, dp[4] = min(50, 30) = 30.",
										latexExpression: "dp[4] = \\min(30 + 20, 20 + 10) = 30"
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
		conceptId: ConceptId.makeUnsafe("chem-11-chemical-equilibrium"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_11",
		subject: "chemistry",
		topicSlug: "can-bang-hoa-hoc",
		title: "Cân bằng hóa học và Nguyên lý chuyển dịch Le Chatelier",
		eli5Block: {
			summaryQuestion:
				"Giải thích cực dễ hiểu (ELI5): Vì sao phản ứng hóa học lại 'đứng yên' ở trạng thái cân bằng dù các chất vẫn chưa hết?",
			bodyMarkdown:
				"Hãy tưởng tượng hai đội học sinh đứng ở hai bên sân và ném bóng qua lại cho nhau. Lúc đầu đội A có rất nhiều bóng nên ném sang đội B rất nhanh. Khi đội B cũng có nhiều bóng và ném trả lại với tốc độ **bằng hệt** tốc độ đội A ném sang ($v_t = v_n$), số bóng ở mỗi bên sân không thay đổi nữa dù bóng vẫn bay vèo vèo trên không. Đó chính là **cân bằng động** trong hóa học."
		},
		realWorldHook: {
			phenomenonQuestion:
				"Làm sao các nhà máy sản xuất phân đạm tổng hợp được hàng trăm triệu tấn NH3 từ khí N2 và H2 vốn rất lì lợm và luôn muốn phân hủy ngược lại?",
			explanationMarkdown:
				"Phản ứng Haber-Bosch $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)$ ($\\Delta_r H^\\circ_{298} = -92\\text{ kJ}$) là phản ứng thuận nghịch tỏa nhiệt và giảm số mol khí từ $4\\text{ mol}$ xuống $2\\text{ mol}$. Nhờ nguyên lý Le Chatelier, kỹ sư nén áp suất lên khoảng $200\\text{ atm}$ và hóa lỏng tách $\\text{NH}_3$ liên tục để ép cân bằng luôn chuyển dịch theo chiều thuận tạo thêm phân đạm."
		},
		analogyBlock: {
			title: "Cân bằng hóa học giống như bạn bước đi bộ ngược chiều trên thang cuốn",
			bodyMarkdown:
				"Thang cuốn chạy xuống với vận tốc $v_n$, còn bạn bước lên với vận tốc $v_t$. Khi $v_t = v_n$, người đứng ngoài nhìn vào thấy bạn đứng yên tại một tầng không đổi (nồng độ các chất giữ nguyên). Nếu thang cuốn bỗng tăng tốc (tác động từ bên ngoài như thay đổi áp suất, nhiệt độ), bạn phải bước nhanh hơn để lập lại vị trí cân bằng mới — đó là nguyên lý Le Chatelier."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-chem-kc"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-chem-kc"),
					targetSymbol: "K_c",
					promptQuestion:
						"Để tính hằng số cân bằng Kc của phản ứng H2(g) + I2(g) ⇌ 2HI(g), ta dùng biểu thức nào?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-chem-kc-law"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-chem-kc-wrong")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-chem-kc-law"),
					formulaLatex: "K_c = \\frac{[\\text{HI}]^2}{[\\text{H}_2] \\cdot [\\text{I}_2]}",
					explanation:
						"Hằng số cân bằng Kc bằng tích nồng độ cân bằng của sản phẩm chia tích nồng độ chất tham gia, với số mũ bằng hệ số tỉ lượng.",
					requiredNodeIds: [
						BackwardNodeId.makeUnsafe("goal-chem-hi-eq")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-chem-kc-wrong"),
					formulaLatex: "K_c = \\frac{2[\\text{HI}]}{[\\text{H}_2] + [\\text{I}_2]}",
					explanation: "Biểu thức tỉ lệ bậc nhất theo hệ số và tổng nồng độ chất tham gia.",
					requiredNodeIds: [],
					distractorHint:
						"Trong biểu thức Kc, hệ số cân bằng là số mũ lũy thừa và nồng độ các chất được nhân với nhau."
				},
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-chem-hi-eq"),
					targetSymbol: "[\\text{HI}]_{cb}",
					promptQuestion:
						"Khi 0.4 M H2 phản ứng hết sang sản phẩm theo H2 + I2 ⇌ 2HI, nồng độ [HI] sinh ra ở cân bằng tính thế nào?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-chem-hi-stoich"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-chem-hi-one-to-one")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-chem-hi-stoich"),
					formulaLatex: "[\\text{HI}]_{cb} = 2x",
					explanation:
						"Theo hệ số tỉ lượng 1 : 1 : 2, cứ x mol/L H2 phản ứng thì tạo ra 2x mol/L HI.",
					requiredNodeIds: [BackwardNodeId.makeUnsafe("given-chem-eq-conc")]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-chem-hi-one-to-one"),
					formulaLatex: "[\\text{HI}]_{cb} = x",
					explanation: "Lấy nồng độ sản phẩm bằng đúng lượng chất tham gia phản ứng.",
					requiredNodeIds: [],
					distractorHint:
						"Hệ số của HI ở vế phải là 2 nên lượng HI tạo thành gấp đôi lượng H2 phản ứng."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-chem-eq-conc"),
					factLabel: "Ban đầu 0.5 M H2 và 0.5 M I2; lượng phản ứng x = 0.4 M nên còn [H2] = [I2] = 0.1 M",
					valueText: "x = 0.4 M, [H2] = [I2] = 0.1 M"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Viết biểu thức hằng số cân bằng Kc theo định luật tác dụng khối lượng.",
					latexExpression: "K_c = \\frac{[\\text{HI}]^2}{[\\text{H}_2][\\text{I}_2]}"
				},
				{
					stepNumber: 2,
					description: "Thay các giá trị nồng độ ở trạng thái cân bằng vào biểu thức.",
					latexExpression: "K_c = \\frac{0.8^2}{0.1 \\times 0.1} = 64"
				}
			],
			finalAnswerText: "Kc = 64"
		},
		problemTypes: [
			{
				typeId: "chem-eq-type-1-le-chatelier",
				title: "Dạng 1: Dự đoán chiều chuyển dịch cân bằng theo nguyên lý Le Chatelier",
				recognitionSignals:
					"Đề bài cho phương trình phản ứng thuận nghịch kèm dấu của ΔrH°298 và hỏi chiều chuyển dịch khi thay đổi nhiệt độ, áp suất hoặc nồng độ.",
				problemStatementMarkdown:
					"Xét cân bằng tổng hợp amoniac: $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)$ có $\\Delta_r H^\\circ_{298} = -92\\text{ kJ} < 0$. Cân bằng chuyển dịch theo chiều nào khi **tăng áp suất chung** của hệ ở nhiệt độ không đổi?",
				methods: [
					{
						methodId: "chem-eq-t1-m1-le-chatelier-rule",
						label: "Cách 1: Suy luận theo nguyên lý chống lại tác động (Tăng giảm — Giảm tăng)",
						whenToUse:
							"Dùng cho mọi câu hỏi định tính về ảnh hưởng của nhiệt độ, áp suất, nồng độ trong đề thi THPT.",
						comparisonNote:
							"Ưu điểm: Nhẩm ra đáp án trong 5 giây bằng cách đếm tổng số mol khí hai vế.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-shift-dir"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-shift-dir"),
									targetSymbol: "\\text{Chiều chuyển dịch}",
									promptQuestion:
										"Khi tăng áp suất chung của hệ khí, cân bằng chuyển dịch theo chiều nào để chống lại sự tăng áp suất đó?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-shift-mol-gas"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-shift-mol-gas"),
									formulaLatex: "P \\uparrow \\Rightarrow \\text{Chuyển dịch về phía } n_{\\text{khí}} \\text{ nhỏ hơn}",
									explanation:
										"Tăng áp suất thì hệ tự làm giảm áp suất bằng cách chuyển dịch theo chiều làm giảm số mol khí.",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-gas-moles")
									]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-gas-moles"),
									factLabel: "Vế trái có 1 + 3 = 4 mol khí; vế phải có 2 mol khí NH3",
									valueText: "Chiều thuận (4 mol khí → 2 mol khí)"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Đếm tổng hệ số tỉ lượng của các chất khí ở hai vế.",
									latexExpression: "n_{\\text{khí (trái)}} = 1 + 3 = 4\\text{ mol} > n_{\\text{khí (phải)}} = 2\\text{ mol}"
								},
								{
									stepNumber: 2,
									description: "Áp dụng nguyên lý Le Chatelier khi tăng áp suất.",
									latexExpression: "P \\uparrow \\Rightarrow \\text{Cân bằng chuyển dịch theo chiều giảm số mol khí (chiều thuận)}"
								}
							],
							finalAnswerText: "Chiều thuận"
						}
					},
					{
						methodId: "chem-eq-t1-m2-reaction-quotient",
						label: "Cách 2: So sánh thương số phản ứng Qc với hằng số cân bằng Kc",
						whenToUse:
							"Dùng khi đề bài thay đổi đồng thời nồng độ nhiều chất hoặc giảm thể tích bình đi k lần.",
						comparisonNote:
							"Ưu điểm: Chính xác tuyệt đối cả về mặt định lượng khi nhiều yếu tố nồng độ biến đổi cùng lúc.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-qc-kc"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-qc-kc"),
									targetSymbol: "Q_c \\text{ vs } K_c",
									promptQuestion:
										"Khi nén giảm thể tích bình đi 2 lần (nồng độ mọi khí tăng gấp đôi), thương số phản ứng Qc thay đổi như thế nào so với Kc?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-qc-compare"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-qc-compare"),
									formulaLatex: "Q_c = \\frac{(2[\\text{NH}_3])^2}{(2[\\text{N}_2])(2[\\text{H}_2])^3} = \\frac{1}{4} K_c < K_c",
									explanation:
										"Vì Qc < Kc nên hệ phải tăng nồng độ sản phẩm và giảm chất tham gia, tức là chuyển dịch theo chiều thuận.",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-qc-lt-kc")
									]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-qc-lt-kc"),
									factLabel: "Qc = K_c / 4 < K_c",
									valueText: "Chiều thuận để Qc tiến về Kc"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Tăng áp suất bằng cách giảm thể tích bình k lần (k > 1) làm nồng độ mọi khí nhân với k.",
									latexExpression: "Q_c = \\frac{(k[\\text{NH}_3])^2}{(k[\\text{N}_2])(k[\\text{H}_2])^3} = \\frac{K_c}{k^2} < K_c"
								},
								{
									stepNumber: 2,
									description: "Do Qc < Kc nên phản ứng diễn ra theo chiều thuận để tăng tử số.",
									latexExpression: "Q_c < K_c \\Rightarrow \\text{Chiều thuận}"
								}
							],
							finalAnswerText: "Chiều thuận"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "chem-eq-t1-ex-basic",
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Ảnh hưởng của nhiệt độ đến cân bằng tỏa nhiệt",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-eq-t1-basic"),
							promptMarkdown:
								"Cho cân bằng hóa học: $2\\text{SO}_2(g) + \\text{O}_2(g) \\rightleftharpoons 2\\text{SO}_3(g)$ có $\\Delta_r H^\\circ_{298} = -198\\text{ kJ} < 0$. Để cân bằng chuyển dịch theo **chiều thuận**, ta nên tác động như thế nào vào nhiệt độ?",
							options: [
								"Hạ nhiệt độ của hệ phản ứng",
								"Tăng nhiệt độ của hệ phản ứng",
								"Thêm chất xúc tác V2O5",
								"Giảm áp suất chung của hệ"
							],
							correctOptionIndex: 0,
							explanationMarkdown:
								"Vì $\\Delta_r H^\\circ_{298} < 0$ nên chiều thuận là chiều tỏa nhiệt. Khi hạ nhiệt độ, cân bằng chuyển dịch theo chiều tỏa nhiệt (chiều thuận)."
						},
						checkpointSteps: [
							{
								stepId: "chk-le-chat-1",
								promptMarkdown: "Phản ứng có $\\Delta_r H^\\circ_{298} = -198\\text{ kJ} < 0$ nghĩa là chiều thuận thuộc loại phản ứng nào?",
								options: [
									"Phản ứng tỏa nhiệt",
									"Phản ứng thu nhiệt",
									"Phản ứng không trao đổi nhiệt",
									"Phản ứng phân hủy"
								],
								correctOptionIndex: 0,
								explanationMarkdown: "Dấu âm của biến thiên enthalpy ($\\Delta_r H^\\circ_{298} < 0$) cho biết phản ứng thuận giải phóng nhiệt lượng ra môi trường (tỏa nhiệt)."
							}
						],
						solutionMethods: [
							{
								methodId: "m1-thermo-rule",
								label: "Cách 1: Quy tắc Tăng thu — Giảm tỏa",
								whenToUse: "Khi bài toán hỏi tác động của nhiệt độ lên cân bằng biết dấu ΔrH.",
								comparisonNote: "Nhẩm nhanh nhất không cần tính toán.",
								steps: [
									{
										stepNumber: 1,
										description: "Xác định bản chất nhiệt của chiều thuận: ΔrH < 0 nên chiều thuận tỏa nhiệt.",
										latexExpression: "\\Delta_r H^\\circ_{298} = -198\\text{ kJ} < 0 \\Rightarrow \\text{Thuận tỏa nhiệt}"
									},
									{
										stepNumber: 2,
										description: "Áp dụng quy tắc Giảm tỏa: hạ nhiệt độ làm cân bằng chuyển dịch theo chiều tỏa nhiệt.",
										latexExpression: "T \\downarrow \\Rightarrow \\text{Chiều thuận}"
									}
								]
							},
							{
								methodId: "m2-heat-as-product",
								label: "Cách 2: Coi Nhiệt lượng (Q) như một sản phẩm ở vế phải",
								whenToUse: "Dành cho học sinh hay quên khẩu quyết Tăng thu — Giảm tỏa.",
								comparisonNote: "Biến bài toán nhiệt độ về bài toán tăng/giảm nồng độ sản phẩm cực trực quan.",
								steps: [
									{
										stepNumber: 1,
										description: "Viết nhiệt lượng +Q vào vế sản phẩm vì phản ứng tỏa nhiệt.",
										latexExpression: "2\\text{SO}_2(g) + \\text{O}_2(g) \\rightleftharpoons 2\\text{SO}_3(g) + Q_{\\text{nhiệt}}"
									},
									{
										stepNumber: 2,
										description: "Hạ nhiệt độ tức là lấy bớt Q ở vế phải, hệ phải chuyển dịch sang phải (chiều thuận) để bù lại Q.",
										latexExpression: "Q_{\\text{nhiệt}} \\downarrow \\Rightarrow \\text{Chuyển dịch sang phải (Chiều thuận)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-eq-t1-ex-inter",
						difficulty: "intermediate",
						title: "Bài 2 (Vận dụng): Phân tích tổng hợp các yếu tố tác động lên cân bằng Ester hóa",
						question: {
							_tag: "TrueFalseClusterQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-eq-t1-inter"),
							promptMarkdown:
								"Xét phản ứng ester hóa trong bình kín: $\\text{CH}_3\\text{COOH}(l) + \\text{C}_2\\text{H}_5\\text{OH}(l) \\rightleftharpoons \\text{CH}_3\\text{COOC}_2\\text{H}_5(l) + \\text{H}_2\\text{O}(l)$. Xét tính đúng/sai của các nhận định sau:",
							statements: [
								{
									textMarkdown: "a) Dùng dư ancol etylic hoặc axit axetic sẽ làm cân bằng chuyển dịch theo chiều thuận.",
									isTrue: true
								},
								{
									textMarkdown: "b) Chưng cất tách ester ngay khi tạo thành giúp tăng hiệu suất phản ứng.",
									isTrue: true
								},
								{
									textMarkdown: "c) Thêm axit $\\text{H}_2\\text{SO}_4$ đặc chỉ đóng vai trò xúc tác chứ không hút nước nên không làm dịch chuyển cân bằng.",
									isTrue: false
								},
								{
									textMarkdown: "d) Tăng áp suất chung của bình phản ứng làm cân bằng chuyển dịch mạnh theo chiều thuận.",
									isTrue: false
								}
							],
							explanationMarkdown:
								"Ý a, b Đúng theo nguyên lý Le Chatelier. Ý c Sai vì $\\text{H}_2\\text{SO}_4$ đặc vừa là xúc tác vừa hút nước làm giảm $[\\text{H}_2\\text{O}]$ nên kéo cân bằng theo chiều thuận. Ý d Sai vì hệ không có chất khí nên áp suất hầu như không ảnh hưởng."
						},
						solutionMethods: [
							{
								methodId: "m1-ester-analysis",
								label: "Cách 1: Phân tích từng tác động theo nồng độ và trạng thái pha",
								whenToUse: "Dùng cho câu hỏi Đúng/Sai 4 mệnh đề phần Cân bằng hóa học.",
								comparisonNote: "Kiểm tra lần lượt chất tham gia, sản phẩm, chất hút nước và số mol khí.",
								steps: [
									{
										stepNumber: 1,
										description: "Tăng chất tham gia (a) hoặc giảm sản phẩm ester/nước (b, c) đều đẩy cân bằng sang chiều thuận.",
										latexExpression: "[\\text{Chất đầu}] \\uparrow \\text{ hoặc } [\\text{Sản phẩm}] \\downarrow \\Rightarrow \\text{Chiều thuận}"
									},
									{
										stepNumber: 2,
										description: "Phản ứng hoàn toàn ở pha lỏng (Δn khí = 0) nên áp suất không làm dịch chuyển cân bằng (d Sai).",
										latexExpression: "\\Delta n_{\\text{khí}} = 0 \\Rightarrow P \\text{ không ảnh hưởng}"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-eq-t1-ex-adv",
						difficulty: "advanced",
						title: "Bài 3 (Nâng cao): Đếm số cân bằng chuyển dịch theo chiều thuận khi giảm thể tích bình",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-eq-t1-adv"),
							promptMarkdown:
								"Cho 4 hệ cân bằng sau trong bình kín:\n(1) $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)$\n(2) $\\text{H}_2(g) + \\text{I}_2(g) \\rightleftharpoons 2\\text{HI}(g)$\n(3) $2\\text{SO}_2(g) + \\text{O}_2(g) \\rightleftharpoons 2\\text{SO}_3(g)$\n(4) $\\text{CaCO}_3(s) \\rightleftharpoons \\text{CaO}(s) + \\text{CO}_2(g)$\nKhi nén giảm thể tích bình (tăng áp suất chung), có bao nhiêu cân bằng chuyển dịch theo **chiều thuận**?",
							expectedNumericAnswer: 2,
							tolerance: 0,
							explanationMarkdown:
								"Tăng áp suất làm cân bằng chuyển dịch theo chiều giảm số mol khí ($\\Delta n_{\\text{khí}} < 0$). Hệ (1) giảm từ 4 xuống 2 mol khí, hệ (3) giảm từ 3 xuống 2 mol khí nên có **2** hệ chuyển dịch theo chiều thuận."
						},
						solutionMethods: [
							{
								methodId: "m1-delta-n-gas",
								label: "Cách 1: Tính nhanh Δn(khí) = n(khí phải) - n(khí trái)",
								whenToUse: "Bài toán đếm số phản ứng dịch chuyển khi thay đổi áp suất/thể tích.",
								comparisonNote: "Chỉ xét hệ số của chất ở trạng thái khí (g), bỏ qua chất rắn (s).",
								steps: [
									{
										stepNumber: 1,
										description: "Tính Δn(khí) cho từng phản ứng (chú ý CaCO3 và CaO là chất rắn).",
										latexExpression: "\\Delta n_{(1)} = 2 - 4 = -2; \\quad \\Delta n_{(2)} = 2 - 2 = 0; \\quad \\Delta n_{(3)} = 2 - 3 = -1; \\quad \\Delta n_{(4)} = 1 - 0 = +1"
									},
									{
										stepNumber: 2,
										description: "Tăng áp suất chọn các hệ có Δn(khí) < 0 gồm hệ (1) và (3).",
										latexExpression: "\\text{Số hệ thỏa mãn} = 2"
									}
								]
							}
						]
					}
				]
			},
			{
				typeId: "chem-eq-type-2-kc-yield",
				title: "Dạng 2: Bài toán tính hằng số cân bằng Kc và hiệu suất phản ứng H%",
				recognitionSignals:
					"Đề bài cho số mol hoặc nồng độ ban đầu, nồng độ lúc cân bằng hoặc hiệu suất phản ứng và yêu cầu tính Kc.",
				problemStatementMarkdown:
					"Cho $1\\text{ mol } \\text{H}_2$ và $1\\text{ mol } \\text{I}_2$ vào bình kín dung tích $1\\text{ L}$ ở $430^\\circ\\text{C}$. Khi phản ứng $\\text{H}_2(g) + \\text{I}_2(g) \\rightleftharpoons 2\\text{HI}(g)$ đạt trạng thái cân bằng, nồng độ $\\text{HI}$ là $1.6\\text{ M}$. Tính hằng số cân bằng $K_c$.",
				methods: [
					{
						methodId: "chem-eq-t2-m1-ice-table",
						label: "Cách 1: Lập bảng 3 dòng Ban đầu — Phản ứng — Cân bằng (ICE)",
						whenToUse:
							"Phương pháp chuẩn mực cho mọi bài toán cân bằng hóa học từ cơ bản đến tự luận.",
						comparisonNote:
							"Ưu điểm: Rõ ràng, không bao giờ nhầm hệ số tỉ lượng.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-kc-ice"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-kc-ice"),
									targetSymbol: "K_c",
									promptQuestion:
										"Để tính Kc từ bảng 3 dòng, nồng độ [H2] và [I2] còn lại lúc cân bằng được tính từ [HI] = 1.6 M như thế nào?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-ice-balance"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-ice-balance"),
									formulaLatex: "[\\text{H}_2]_{\\text{cb}} = [\\text{I}_2]_{\\text{cb}} = 1 - \\frac{1.6}{2} = 0.2\\text{ M}",
									explanation:
										"Tạo ra 1.6 M HI thì lượng H2 và I2 đã phản ứng mỗi chất là 1.6 / 2 = 0.8 M.",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-hi-eq")
									]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-hi-eq"),
									factLabel: "Ban đầu [H2] = [I2] = 1 M; cân bằng [HI] = 1.6 M",
									valueText: "Kc = 1.6² / (0.2 × 0.2) = 64"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Lập dòng Phản ứng: để tạo ra 1.6 M HI thì H2 và I2 đã phản ứng 0.8 M.",
									latexExpression: "[\\text{H}_2]_{\\text{pư}} = [\\text{I}_2]_{\\text{pư}} = \\frac{1.6}{2} = 0.8\\text{ M}"
								},
								{
									stepNumber: 2,
									description: "Tính nồng độ lúc cân bằng và thay vào biểu thức Kc.",
									latexExpression: "[\\text{H}_2]_{\\text{cb}} = [\\text{I}_2]_{\\text{cb}} = 1 - 0.8 = 0.2\\text{ M} \\Rightarrow K_c = \\frac{1.6^2}{0.2 \\times 0.2} = 64"
								}
							],
							finalAnswerText: "Kc = 64"
						}
					},
					{
						methodId: "chem-eq-t2-m2-element-conservation",
						label: "Cách 2: Bảo toàn nguyên tố H và I (Không cần viết bảng 3 dòng)",
						whenToUse:
							"Dùng khi muốn bấm máy tính 1 dòng trong phòng thi trắc nghiệm.",
						comparisonNote:
							"Ưu điểm: Rút ngắn bước lập bảng, đặc biệt nhanh khi V = 1 L hoặc Δn = 0.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-kc-elem"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-kc-elem"),
									targetSymbol: "K_c",
									promptQuestion:
										"Theo bảo toàn nguyên tố H, tổng số mol nguyên tử H trong H2 và HI lúc cân bằng bằng bao nhiêu?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-h-conserv"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-h-conserv"),
									formulaLatex: "2[\\text{H}_2]_{\\text{cb}} + [\\text{HI}]_{\\text{cb}} = 2[\\text{H}_2]_{\\text{đầu}}",
									explanation:
										"Tổng nguyên tử H không đổi trước và sau phản ứng.",
									requiredNodeIds: [
										BackwardNodeId.makeUnsafe("given-h-total")
									]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-h-total"),
									factLabel: "2[H2]cb + 1.6 = 2 × 1 => [H2]cb = 0.2 M",
									valueText: "Kc = 64"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Bảo toàn nguyên tố H và I trực tiếp trên nồng độ.",
									latexExpression: "[\\text{H}_2]_{\\text{cb}} = 1 - \\frac{1.6}{2} = 0.2\\text{ M}, \\quad [\\text{I}_2]_{\\text{cb}} = 0.2\\text{ M}"
								},
								{
									stepNumber: 2,
									description: "Bấm máy tính trực tiếp biểu thức Kc (triệt tiêu thể tích V vì Δn = 0).",
									latexExpression: "K_c = \\frac{1.6^2}{0.2^2} = 64"
								}
							],
							finalAnswerText: "Kc = 64"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "chem-eq-t2-ex-basic",
						difficulty: "basic",
						title: "Bài 1 (Cơ bản): Tính Kc trực tiếp từ nồng độ cân bằng",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-eq-t2-basic"),
							promptMarkdown:
								"Ở một nhiệt độ nhất định, cân bằng $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)$ có nồng độ lúc cân bằng là $[\\text{N}_2] = 0.5\\text{ M}$, $[\\text{H}_2] = 1.0\\text{ M}$ và $[\\text{NH}_3] = 2.0\\text{ M}$. Tính hằng số cân bằng $K_c$ của phản ứng.",
							expectedNumericAnswer: 8,
							tolerance: 0.01,
							explanationMarkdown:
								"$K_c = \\frac{[\\text{NH}_3]^2}{[\\text{N}_2][\\text{H}_2]^3} = \\frac{2.0^2}{0.5 \\times 1.0^3} = \\frac{4}{0.5} = 8$."
						},
						checkpointSteps: [
							{
								stepId: "chk-kc-nh3",
								promptMarkdown: "Biểu thức đúng của hằng số cân bằng $K_c$ cho phản ứng tổng hợp $\\text{NH}_3$ là gì?",
								options: [
									"$K_c = \\frac{[\\text{NH}_3]^2}{[\\text{N}_2][\\text{H}_2]^3}$",
									"$K_c = \\frac{[\\text{NH}_3]}{[\\text{N}_2][\\text{H}_2]}$",
									"$K_c = \\frac{[\\text{N}_2][\\text{H}_2]^3}{[\\text{NH}_3]^2}$",
									"$K_c = \\frac{2[\\text{NH}_3]}{[\\text{N}_2] + 3[\\text{H}_2]}$"
								],
								correctOptionIndex: 0,
								explanationMarkdown: "Nồng độ sản phẩm $\\text{NH}_3$ mũ 2 ở tử số; nồng độ $\\text{N}_2$ mũ 1 và $\\text{H}_2$ mũ 3 ở mẫu số."
							}
						],
						solutionMethods: [
							{
								methodId: "m1-direct-sub",
								label: "Cách 1: Thay trực tiếp nồng độ cân bằng vào công thức định nghĩa Kc",
								whenToUse: "Khi đề bài đã cho sẵn nồng độ các chất ở trạng thái cân bằng.",
								comparisonNote: "Chỉ cần chú ý đúng số mũ 2 của NH3 và số mũ 3 của H2.",
								steps: [
									{
										stepNumber: 1,
										description: "Thay [NH3] = 2.0, [N2] = 0.5, [H2] = 1.0 vào biểu thức Kc.",
										latexExpression: "K_c = \\frac{2.0^2}{0.5 \\times 1.0^3} = 8"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-eq-t2-ex-inter",
						difficulty: "intermediate",
						title: "Bài 2 (Vận dụng): Tính Kc khi biết nồng độ ban đầu và hiệu suất phản ứng",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-eq-t2-inter"),
							promptMarkdown:
								"Nung nóng $\\text{PCl}_5(g)$ trong bình kín với nồng độ ban đầu là $1.0\\text{ M}$. Xảy ra phản ứng thuận nghịch: $\\text{PCl}_5(g) \\rightleftharpoons \\text{PCl}_3(g) + \\text{Cl}_2(g)$. Khi đạt cân bằng, hiệu suất phân hủy $\\text{PCl}_5$ là $H = 50\\%$. Tính hằng số cân bằng $K_c$.",
							expectedNumericAnswer: 0.5,
							tolerance: 0.01,
							explanationMarkdown:
								"Lượng $\\text{PCl}_5$ phản ứng là $1.0 \\times 50\\% = 0.5\\text{ M}$. Lúc cân bằng: $[\\text{PCl}_5] = 0.5\\text{ M}$, $[\\text{PCl}_3] = [\\text{Cl}_2] = 0.5\\text{ M} \\Rightarrow K_c = \\frac{0.5 \\times 0.5}{0.5} = 0.5$."
						},
						solutionMethods: [
							{
								methodId: "m1-pcl5-ice",
								label: "Cách 1: Bảng 3 dòng theo nồng độ mol/L",
								whenToUse: "Dùng tổng quát cho mọi bài toán cho hiệu suất H%.",
								comparisonNote: "Trực quan, dễ kiểm tra từng chất.",
								steps: [
									{
										stepNumber: 1,
										description: "Tính nồng độ PCl5 đã phân hủy từ hiệu suất 50%.",
										latexExpression: "[\\text{PCl}_5]_{\\text{pư}} = 1.0 \\times 0.5 = 0.5\\text{ M}"
									},
									{
										stepNumber: 2,
										description: "Suy ra nồng độ cân bằng của 3 chất đều bằng 0.5 M và tính Kc.",
										latexExpression: "K_c = \\frac{[\\text{PCl}_3][\\text{Cl}_2]}{[\\text{PCl}_5]} = \\frac{0.5 \\times 0.5}{0.5} = 0.5"
									}
								]
							},
							{
								methodId: "m2-pcl5-alpha",
								label: "Cách 2: Công thức giải nhanh theo độ phân li α (H = α = 0.5)",
								whenToUse: "Dùng cho phản ứng phân hủy dạng A(g) ⇌ B(g) + C(g) với nồng độ đầu C0.",
								comparisonNote: "Công thức rút gọn Kc = C0 · α² / (1 - α) giúp bấm máy trong 3 giây.",
								steps: [
									{
										stepNumber: 1,
										description: "Áp dụng công thức độ phân li α = 0.5 và C0 = 1.0 M.",
										latexExpression: "K_c = C_0 \\cdot \\frac{\\alpha^2}{1 - \\alpha} = 1.0 \\times \\frac{0.5^2}{1 - 0.5} = 0.5"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-eq-t2-ex-adv",
						difficulty: "advanced",
						title: "Bài 3 (Nâng cao): Tính hiệu suất tổng hợp NH3 từ áp suất hoặc tổng số mol khí",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-eq-t2-adv"),
							promptMarkdown:
								"Hỗn hợp khí $X$ gồm $1\\text{ mol } \\text{N}_2$ và $3\\text{ mol } \\text{H}_2$ (tổng $n_1 = 4\\text{ mol}$) được đưa vào bình kín có xúc tác. Sau khi phản ứng $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)$ đạt cân bằng, tổng số mol khí trong bình là $n_2 = 3.2\\text{ mol}$. Tính hiệu suất phản ứng $H$ (theo đơn vị $\\%$).",
							expectedNumericAnswer: 40,
							tolerance: 0.1,
							explanationMarkdown:
								"Độ giảm số mol khí bằng đúng $2 \\times n_{\\text{N}_2\\text{ pư}} \\Rightarrow n_{\\text{N}_2\\text{ pư}} = \\frac{4 - 3.2}{2} = 0.4\\text{ mol} \\Rightarrow H = \\frac{0.4}{1} \\times 100\\% = 40\\%$."
						},
						solutionMethods: [
							{
								methodId: "m1-adv-ice-algebra",
								label: "Cách 1: Đặt ẩn x là số mol N2 phản ứng và lập bảng 3 dòng",
								whenToUse: "Chuẩn trình bày tự luận học sinh giỏi.",
								comparisonNote: "Cần viết biểu thức tổng số mol sau phản ứng theo x.",
								steps: [
									{
										stepNumber: 1,
										description: "Gọi x là số mol N2 phản ứng. Lúc cân bằng có (1-x) mol N2, (3-3x) mol H2 và 2x mol NH3.",
										latexExpression: "n_{\\text{sau}} = (1 - x) + (3 - 3x) + 2x = 4 - 2x = 3.2 \\Rightarrow x = 0.4\\text{ mol}"
									},
									{
										stepNumber: 2,
										description: "Tính hiệu suất phản ứng theo N2 (vì tỉ lệ đầu 1:3 vừa đủ).",
										latexExpression: "H = \\frac{0.4}{1} \\times 100\\% = 40\\%"
									}
								]
							},
							{
								methodId: "m2-adv-delta-n-shortcut",
								label: "Cách 2: Phương pháp Độ giảm số mol khí (Giải nhanh trong 5 giây)",
								whenToUse: "Dùng cho mọi bài toán tổng hợp NH3 hoặc SO3 biết số mol hoặc áp suất trước và sau.",
								comparisonNote: "Nhìn phương trình: cứ 1 mol N2 phản ứng thì tổng số mol khí giảm đi 2 mol.",
								steps: [
									{
										stepNumber: 1,
										description: "Áp dụng hệ thức độ giảm số mol khí Δn = n(đầu) - n(sau) = 2 · n(N2 phản ứng).",
										latexExpression: "n_{\\text{N}_2\\text{ pư}} = \\frac{n_{\\text{đầu}} - n_{\\text{sau}}}{2} = \\frac{4 - 3.2}{2} = 0.4\\text{ mol}"
									},
									{
										stepNumber: 2,
										description: "Suy ra ngay hiệu suất H = 40%.",
										latexExpression: "H = \\frac{0.4}{1} \\times 100\\% = 40\\%"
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

export const HIGH_SCHOOL_SEED_PACKS: ReadonlyArray<ConceptPack> = [
	...RAW_HIGH_SCHOOL_SEED_PACKS.map(diversifyConceptPackOptions),
	...PRIMARY_AND_MIDDLE_SEED_PACKS
]

const RAW_HIGH_SCHOOL_SEED_PACKS_EN: ReadonlyArray<ConceptPack> = [
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_10",
		subject: "chemistry",
		topicSlug: "luong-chat",
		title: "Calculating Substance Mass from Moles and Stoichiometry",
		eli5Block: {
			summaryQuestion:
				"ELI5: What is a mole and why does every chemistry problem convert grams into moles?",
			bodyMarkdown:
				"Atoms are too tiny to weigh one by one, so chemists bundle $6.022 \\times 10^{23}$ particles into one standard packet called **1 mole** (just like 1 dozen always equals 12 eggs). Chemical reactions combine packets by mole ratio, not gram ratio."
		},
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
		interactiveLab: {
			_tag: "BalanceScaleManipulative",
			title: "Stoichiometry Balance: Weigh 0.25 mol Fe₂O₃ (M = 160 g/mol)",
			instructionMarkdown:
				"The left pan holds $0.25\\text{ mol Fe}_2\\text{O}_3$ with molar mass $M = 160\\text{ g/mol}$. Adjust the right pan weight (in $10\\text{ g}$ steps) until the scale balances at $m = n \\times M = 40\\text{ g}$.",
			prediction: {
				questionMarkdown:
					"Predict before placing weights: If $1\\text{ mol Fe}_2\\text{O}_3$ weighs $160\\text{ g}$, how many grams does $0.25\\text{ mol}$ ($\\frac{1}{4}\\text{ mol}$) weigh?",
				options: [
					"40 g (because m = 0.25 × 160)",
					"80 g (dividing 160 by 2)",
					"160 g (mass does not depend on moles)"
				],
				correctOptionIndex: 0,
				explanationMarkdown:
					"Apply $m = n \\times M = 0.25 \\times 160 = 40\\text{ g}$."
			},
			leftPanLabel: "Left Pan: 0.25 mol Fe₂O₃ (M = 160 g/mol)",
			rightPanLabel: "Right Pan: Counterweight m",
			initialRightWeight: 20,
			targetRightWeight: 40,
			stepWeight: 10,
			unitLabel: "g",
			deductionTakeawayMarkdown:
				"**Core Conversion Rule:** $m = n \\times M$. To find mass $m$ (in grams), multiply the amount of substance $n$ (in moles) by the molar mass $M$ (g/mol)."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-mass"),
					targetSymbol: "m(Fe_2O_3)",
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
						BackwardNodeId.makeUnsafe("goal-molar-mass")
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
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-molar-mass"),
					targetSymbol: "M(Fe_2O_3)",
					promptQuestion:
						"Molar mass M(Fe2O3) is not yet known — which expression computes M from atomic masses?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-molar-mass-sum"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-molar-mass-no-sub")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-molar-mass-sum"),
					formulaLatex: "M_{Fe_2O_3} = 2M_{Fe} + 3M_O",
					explanation:
						"Multiply each element's atomic mass by its formula subscript and sum.",
					requiredNodeIds: [BackwardNodeId.makeUnsafe("given-molar-mass")],
					distractorHint: undefined
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-molar-mass-no-sub"),
					formulaLatex: "M_{Fe_2O_3} = M_{Fe} + M_O",
					explanation: "Add the atomic masses of Fe and O without subscripts.",
					requiredNodeIds: [],
					distractorHint:
						"Each Fe2O3 unit contains 2 Fe atoms and 3 O atoms, so subscripts 2 and 3 are required."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-molar-mass"),
					factLabel: "Periodic table: Fe = 56, O = 16",
					valueText: "Fe = 56, O = 16"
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
		},
		problemTypes: [
			{
				typeId: "chem-type-1-mol-to-mass",
				title: "Type 1: Calculating Mass or Moles of a Single Compound",
				recognitionSignals:
					"The prompt gives moles n, gas volume V, or mass m of a known formula.",
				problemStatementMarkdown:
					"Given $0.25\\text{ mol}$ of iron(III) oxide ($Fe_2O_3$), compute its mass $m$ in grams.",
				methods: [
					{
						methodId: "chem-m1-direct-formula",
						label: "Method 1: Direct Formula m = n × M",
						whenToUse: "When the compound formula and mole amount are known.",
						comparisonNote: "Clear and standard for written exams.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-mass"),
									targetSymbol: "m(Fe2O3)",
									promptQuestion:
										"Which equation directly computes the mass m of Fe2O3?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-mass-mol"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-mass-mol"),
									formulaLatex: "m = n \\times M",
									explanation: "Multiply moles n by molar mass M.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-mol")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-mol"),
									factLabel: "n = 0.25 mol, M = 160 g/mol",
									valueText: "40 g"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Multiply moles by molar mass M = 160 g/mol.",
									latexExpression: "m = 0.25 \\times 160 = 40\\text{ (g)}"
								}
							],
							finalAnswerText: "40 g"
						}
					},
					{
						methodId: "chem-m2-element-conservation",
						label: "Method 2: Element Conservation (Split Fe and O)",
						whenToUse: "Ideal for multi-oxide mixtures of Fe and O.",
						comparisonNote: "Fastest for mixture problems without reaction equations.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-mass-elem"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-mass-elem"),
									targetSymbol: "m(Fe2O3)",
									promptQuestion: "How is total mass expressed via element conservation?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-sum-fe-o"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-sum-fe-o"),
									formulaLatex: "m = 56 \\cdot n_{Fe} + 16 \\cdot n_O",
									explanation: "Sum the masses of Fe and O atoms.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-n-fe")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-n-fe"),
									factLabel: "n(Fe) = 0.5 mol, n(O) = 0.75 mol",
									valueText: "40 g"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Sum the masses of Fe and O.",
									latexExpression: "m = 56 \\times 0.5 + 16 \\times 0.75 = 40\\text{ (g)}"
								}
							],
							finalAnswerText: "40 g"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "chem-mol-ex-1-basic",
						difficulty: "basic",
						title: "Exercise 1 (Basic): Mass of Al2O3 from Moles",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-mol-basic-1"),
							promptMarkdown:
								"Given $0.2\\text{ mol}$ of $\\text{Al}_2\\text{O}_3$ ($\\text{Al}=27, \\text{O}=16$), calculate its mass $m$ in grams.",
							expectedNumericAnswer: 20.4,
							tolerance: 0.05,
							explanationMarkdown:
								"$M_{\\text{Al}_2\\text{O}_3} = 102\\text{ g/mol} \\Rightarrow m = 0.2 \\times 102 = 20.4\\text{ g}$."
						},
						solutionMethods: [
							{
								methodId: "sol-mol-m1",
								label: "Method 1: Direct Formula m = n × M",
								whenToUse: "For a single pure compound.",
								comparisonNote: "Standard two-step calculation.",
								steps: [
									{
										stepNumber: 1,
										description: "Multiply 0.2 mol by 102 g/mol.",
										latexExpression: "m = 0.2 \\times 102 = 20.4\\text{ (g)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-mol-ex-2-inter",
						difficulty: "intermediate",
						title: "Exercise 2 (Intermediate): Precipitate Mass from CO2",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-mol-inter-1"),
							promptMarkdown:
								"Passing $0.15\\text{ mol}$ of $\\text{CO}_2$ into excess $\\text{Ca(OH)}_2$ yields how many grams of $\\text{CaCO}_3$ precipitate?",
							options: ["$15\\text{ g}$", "$10\\text{ g}$", "$20\\text{ g}$", "$12.5\\text{ g}$"],
							correctOptionIndex: 0,
							explanationMarkdown: "$n_{\\text{CaCO}_3} = n_{\\text{CO}_2} = 0.15\\text{ mol} \\Rightarrow m = 15\\text{ g}$."
						},
						solutionMethods: [
							{
								methodId: "sol-mol-inter-m1",
								label: "Method 1: Carbon Conservation",
								whenToUse: "When alkali is in excess.",
								comparisonNote: "No reaction equation needed.",
								steps: [
									{
										stepNumber: 1,
										description: "Conserve C moles and multiply by 100.",
										latexExpression: "m = 0.15 \\times 100 = 15\\text{ (g)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-mol-ex-3-adv",
						difficulty: "advanced",
						title: "Exercise 3 (Advanced): Iron Oxide Mixture Mass",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-mol-adv-1"),
							promptMarkdown:
								"A mixture of iron oxides contains $0.6\\text{ mol}$ Fe atoms and $0.8\\text{ mol}$ O atoms. Find the total mass $m$ in grams.",
							expectedNumericAnswer: 46.4,
							tolerance: 0.05,
							explanationMarkdown: "$m = 56 \\times 0.6 + 16 \\times 0.8 = 46.4\\text{ g}$."
						},
						solutionMethods: [
							{
								methodId: "sol-mol-adv-m1",
								label: "Method 1: Element Conservation",
								whenToUse: "Multi-oxide mixtures.",
								comparisonNote: "Single-line addition.",
								steps: [
									{
										stepNumber: 1,
										description: "Add Fe mass and O mass.",
										latexExpression: "m = 56 \\times 0.6 + 16 \\times 0.8 = 46.4\\text{ (g)}"
									}
								]
							}
						]
					}
				]
			},
			{
				typeId: "chem-type-2-redox-co",
				title: "Type 2: Reducing Metal Oxides with CO Gas",
				recognitionSignals: "Passing excess CO over heated metal oxides producing CO2.",
				problemStatementMarkdown:
					"Complete reduction of $16\\text{ g}$ of $Fe_2O_3$ by excess $CO$ yields what mass of iron $m_{Fe}$?",
				methods: [
					{
						methodId: "chem-type2-m1-stoichiometry",
						label: "Method 1: Stoichiometric Ratio",
						whenToUse: "Single oxide reduced completely.",
						comparisonNote: "Direct mole ratio.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-fe-mass"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-fe-mass"),
									targetSymbol: "m(Fe)",
									promptQuestion: "How do we compute m(Fe) from n(Fe2O3)?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-fe-mol"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-fe-mol"),
									formulaLatex: "m_{Fe} = 56 \\times 2 \\cdot n_{Fe_2O_3}",
									explanation: "1 mol Fe2O3 gives 2 mol Fe.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-fe2o3-mol")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-fe2o3-mol"),
									factLabel: "n(Fe2O3) = 0.1 mol",
									valueText: "11.2 g"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Compute moles of Fe and multiply by 56.",
									latexExpression: "m_{Fe} = 2 \\times 0.1 \\times 56 = 11.2\\text{ (g)}"
								}
							],
							finalAnswerText: "11.2 g"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "chem-redox-ex-basic",
						difficulty: "basic",
						title: "Exercise 1 (Basic): Reducing CuO with CO",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-redox-basic"),
							promptMarkdown:
								"Reducing $8\\text{ g}$ of $\\text{CuO}$ ($\\text{Cu}=64, \\text{O}=16$) with excess CO yields how many grams of Cu?",
							expectedNumericAnswer: 6.4,
							tolerance: 0.05,
							explanationMarkdown: "$n_{\\text{CuO}} = 0.1\\text{ mol} \\Rightarrow m_{\\text{Cu}} = 6.4\\text{ g}$."
						},
						solutionMethods: [
							{
								methodId: "m1-cuo-co",
								label: "Method 1: Copper Conservation",
								whenToUse: "Single oxide reduction.",
								comparisonNote: "1-step mole calculation.",
								steps: [
									{
										stepNumber: 1,
										description: "Compute Cu mass from 0.1 mol CuO.",
										latexExpression: "m_{\\text{Cu}} = 0.1 \\times 64 = 6.4\\text{ (g)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-redox-ex-inter",
						difficulty: "intermediate",
						title: "Exercise 2 (Intermediate): Oxygen Removal Shortcut",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-redox-inter"),
							promptMarkdown:
								"Reducing $24\\text{ g}$ of mixed oxides with CO produces $0.4\\text{ mol}$ of $\\text{CO}_2$. Find the metal mass in grams.",
							expectedNumericAnswer: 17.6,
							tolerance: 0.05,
							explanationMarkdown: "$m_{\\text{metal}} = 24 - 16 \\times 0.4 = 17.6\\text{ g}$."
						},
						solutionMethods: [
							{
								methodId: "m1-oxygen-transfer",
								label: "Method 1: Oxygen Atom Subtraction",
								whenToUse: "Mixed oxide reduction.",
								comparisonNote: "n(O removed) = n(CO2).",
								steps: [
									{
										stepNumber: 1,
										description: "Subtract removed oxygen mass.",
										latexExpression: "m = 24 - 16 \\times 0.4 = 17.6\\text{ (g)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-redox-ex-adv",
						difficulty: "advanced",
						title: "Exercise 3 (Advanced): Oxide Reduction Coupled with CaCO3",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-redox-adv"),
							promptMarkdown:
								"Reducing $32\\text{ g}$ of iron oxides with CO and passing the $\\text{CO}_2$ into excess $\\text{Ca(OH)}_2$ yields $50\\text{ g}$ of $\\text{CaCO}_3$. Find the iron mass in grams.",
							expectedNumericAnswer: 24,
							tolerance: 0.05,
							explanationMarkdown: "$n_O = 0.5\\text{ mol} \\Rightarrow m_{Fe} = 32 - 16 \\times 0.5 = 24\\text{ g}$."
						},
						solutionMethods: [
							{
								methodId: "m1-chain-conservation",
								label: "Method 1: Conservation Chain n(O) = n(CaCO3)",
								whenToUse: "Coupled CO reduction and limewater absorption.",
								comparisonNote: "Fast 1-step subtraction.",
								steps: [
									{
										stepNumber: 1,
										description: "Subtract 0.5 mol of O from 32 g.",
										latexExpression: "m_{Fe} = 32 - 8 = 24\\text{ (g)}"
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
		conceptId: ConceptId.makeUnsafe("phys-10-free-fall"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_10",
		subject: "physics",
		topicSlug: "dong-hoc",
		title: "Free Fall and Measuring Well Depth with a Stopwatch",
		eli5Block: {
			summaryQuestion:
				"ELI5: Why do a feather and a bowling ball hit the ground at the same time in a vacuum?",
			bodyMarkdown:
				"Without air resistance acting like a parachute, Earth accelerates every object downward at the exact same rate $g \\approx 9.8\\text{ m/s}^2$ regardless of mass."
		},
		realWorldHook: {
			phenomenonQuestion:
				"How can you measure the depth of a cave shaft or deep well using only a stone and a phone stopwatch?",
			explanationMarkdown:
				"When a stone drops in free fall, gravitational acceleration $g$ increases its speed steadily every second. Counting the seconds until it hits the bottom lets the free-fall equation reveal the exact depth.",
			articleMarkdown: [
				"## The Physics Behind Free Fall",
				"",
				"When you release a compact stone from rest and air drag is negligible, gravity is the only force shaping its motion. Rather than falling at a steady speed, the stone gains roughly $9.8\\text{ m/s}$ of downward speed every single second.",
				"",
				"$$",
				"h = \\frac{1}{2} g t^2",
				"$$",
				"",
				"Because the stone moves faster with every passing moment, the distance it covers grows with the **square of time** $t^2$. Doubling the fall time quadruples the depth.",
				"",
				"> In a vacuum, every object falls with the same acceleration $g \\approx 9.8\\text{ m/s}^2$ — whether it is a feather or a heavy iron weight.",
				"",
				"## Estimating Depth with a Stopwatch",
				"",
				"Suppose you drop a smooth pebble from the rim of a well and time $t = 3\\text{ s}$ until impact. You can calculate the depth in three crisp steps:",
				"",
				"1. **Identify known values** — surface gravitational acceleration $g = 9.8\\text{ m/s}^2$ and measured fall time $t = 3\\text{ s}$.",
				"2. **Apply the free-fall equation** — $h = \\frac{1}{2} \\times 9.8 \\times 3^2 = 44.1\\text{ m}$.",
				"3. **Check impact speed** — $v = g t = 9.8 \\times 3 = 29.4\\text{ m/s}$ (over $105\\text{ km/h}$).",
				"",
				"Notice how rapidly depth climbs across just the first four seconds:",
				"",
				"| Fall time $t$ | Impact speed $v = gt$ | Estimated depth $h = \\frac{1}{2}gt^2$ |",
				"| --- | --- | --- |",
				"| $1\\text{ s}$ | $9.8\\text{ m/s}$ | $4.9\\text{ m}$ |",
				"| $2\\text{ s}$ | $19.6\\text{ m/s}$ | $19.6\\text{ m}$ |",
				"| $3\\text{ s}$ | $29.4\\text{ m/s}$ | $44.1\\text{ m}$ |",
				"| $4\\text{ s}$ | $39.2\\text{ m/s}$ | $78.4\\text{ m}$ |",
				"",
				"## When Real-World Measurements Need Correction",
				"",
				"The stone-drop estimate stays within $5\\%$ for shallow wells under $50\\text{ m}$, but deeper shafts introduce two measurable effects:",
				"",
				"- **Sound travel delay**: Sound travels back up the shaft at roughly $343\\text{ m/s}$. From $44.1\\text{ m}$ down, the splash takes about $0.13\\text{ s}$ to reach your ears, slightly inflating the stopwatch reading.",
				"- **Air resistance**: Light or jagged stones experience noticeable drag once speed climbs past $25\\text{ m/s}$, which is why cave surveyors prefer dense rounded pebbles or switch to a laser rangefinder.",
				"",
				"> [!TIP]",
				"> Without air resistance acting like a brake, Earth accelerates **every object** at the exact same rate $g \\approx 9.8\\text{ m/s}^2$ regardless of mass. Remembering the $t^2$ relationship lets you estimate drop height mentally with $h \\approx 5 t^2$."
			].join("\n")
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
		},
		problemTypes: [
			{
				typeId: "phys-type-1-fall-depth",
				title: "Type 1: Calculating Fall Distance h and Impact Velocity v",
				recognitionSignals: "Object dropped from rest (v0 = 0) with fall time t.",
				problemStatementMarkdown:
					"A stone dropped into a well hits the bottom in $t = 3\\text{ s}$ with $g = 9.8\\text{ m/s}^2$. Find the depth $h$.",
				methods: [
					{
						methodId: "phys-m1-kinematics",
						label: "Method 1: Kinematic Formula h = 1/2 g·t²",
						whenToUse: "When g and t are given directly.",
						comparisonNote: "Single-step substitution.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-depth"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-depth"),
									targetSymbol: "h",
									promptQuestion: "Which formula gives h from g and t?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-free-fall-height"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-free-fall-height"),
									formulaLatex: "h = \\frac{1}{2} g t^2",
									explanation: "Free-fall distance formula.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-g")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-g"),
									factLabel: "g = 9.8 m/s², t = 3 s",
									valueText: "44.1 m"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Substitute g = 9.8 and t = 3.",
									latexExpression: "h = 44.1\\text{ (m)}"
								}
							],
							finalAnswerText: "44.1 m"
						}
					},
					{
						methodId: "phys-m2-average-velocity",
						label: "Method 2: Average Velocity h = (v/2)·t",
						whenToUse: "When impact velocity v is known or for mental math.",
						comparisonNote: "Avoids squaring time.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-depth-vtb"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-depth-vtb"),
									targetSymbol: "h",
									promptQuestion: "How is h computed from average velocity?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-vtb-height"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-vtb-height"),
									formulaLatex: "h = \\frac{v}{2} \\cdot t",
									explanation: "Average velocity is half of final velocity.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-v-final")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-v-final"),
									factLabel: "v = 29.4 m/s, t = 3 s",
									valueText: "44.1 m"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Multiply average speed 14.7 m/s by 3 s.",
									latexExpression: "h = 44.1\\text{ (m)}"
								}
							],
							finalAnswerText: "44.1 m"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "phys-fall-ex-basic",
						difficulty: "basic",
						title: "Exercise 1 (Basic): Distance Fallen in 2 Seconds",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-phys-fall-basic"),
							promptMarkdown:
								"An object falls from rest where $g = 10\\text{ m/s}^2$. Find the distance $h$ (in meters) fallen in $t = 2\\text{ s}$.",
							expectedNumericAnswer: 20,
							tolerance: 0.1,
							explanationMarkdown: "$h = \\frac{1}{2} \\times 10 \\times 2^2 = 20\\text{ m}$."
						},
						solutionMethods: [
							{
								methodId: "m1-phys-basic",
								label: "Method 1: Kinematic Formula h = 1/2 g·t²",
								whenToUse: "When g and t are known.",
								comparisonNote: "Direct substitution.",
								steps: [
									{
										stepNumber: 1,
										description: "Substitute g = 10 and t = 2.",
										latexExpression: "h = 20\\text{ (m)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "phys-fall-ex-inter",
						difficulty: "intermediate",
						title: "Exercise 2 (Intermediate): Impact Velocity from Height h",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-phys-fall-inter"),
							promptMarkdown:
								"Dropped from $h = 45\\text{ m}$ with $g = 10\\text{ m/s}^2$, what is the impact speed $v$ in m/s?",
							expectedNumericAnswer: 30,
							tolerance: 0.1,
							explanationMarkdown: "$v = \\sqrt{2gh} = 30\\text{ m/s}$."
						},
						solutionMethods: [
							{
								methodId: "m1-phys-inter",
								label: "Method 1: Time-Independent Relation v = √(2gh)",
								whenToUse: "When height h is given without time t.",
								comparisonNote: "Skips solving for t.",
								steps: [
									{
										stepNumber: 1,
										description: "Compute √(2 × 10 × 45).",
										latexExpression: "v = 30\\text{ (m/s)}"
									}
								]
							}
						]
					},
					{
						exerciseId: "phys-fall-ex-adv",
						difficulty: "advanced",
						title: "Exercise 3 (Advanced): Distance Fallen in the Last Second",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-phys-fall-adv"),
							promptMarkdown:
								"An object falls for $t = 4\\text{ s}$ ($g = 10\\text{ m/s}^2$). How many meters $\\Delta h$ does it fall during the **4th second** alone?",
							expectedNumericAnswer: 35,
							tolerance: 0.1,
							explanationMarkdown: "$\\Delta h = h(4) - h(3) = 80 - 45 = 35\\text{ m}$."
						},
						solutionMethods: [
							{
								methodId: "m1-phys-adv-diff",
								label: "Method 1: Displacement Difference h(t) - h(t-1)",
								whenToUse: "Distance during the n-th second.",
								comparisonNote: "Fast subtraction.",
								steps: [
									{
										stepNumber: 1,
										description: "Subtract 3-second distance from 4-second distance.",
										latexExpression: "\\Delta h = 80 - 45 = 35\\text{ (m)}"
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
		conceptId: ConceptId.makeUnsafe("math-12-cubic-extrema"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_12",
		subject: "math",
		topicSlug: "cuc-tri-ham-so",
		title: "Cubic Function Extrema and Composite Functions",
		eli5Block: {
			summaryQuestion:
				"ELI5: Why must the derivative f'(x) equal 0 at a smooth peak or valley?",
			bodyMarkdown:
				"The derivative $f'(x)$ is the slope of the road. Climbing uphill means positive slope ($f'(x) > 0$) and walking downhill means negative slope ($f'(x) < 0$). At the exact crest or valley floor where uphill turns into downhill, the ground is momentarily flat ($f'(x) = 0$)."
		},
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
		},
		problemTypes: [
			{
				typeId: "math-type-1-cubic-extrema",
				title: "Type 1: Finding Local Maxima and Minima of Explicit Functions",
				recognitionSignals: "Given an explicit cubic formula f(x) asking for extremum points or values.",
				problemStatementMarkdown:
					"Given $f(x) = x^3 - 3x + 2$, find the local minimum point $x_{CT}$.",
				methods: [
					{
						methodId: "math-m1-second-derivative",
						label: "Method 1: Second Derivative Test f''(x)",
						whenToUse: "Polynomial functions with easy second derivatives.",
						comparisonNote: "No sign chart needed.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-extrema-count"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-extrema-count"),
									targetSymbol: "x_{CT}",
									promptQuestion: "Which condition confirms a local minimum?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-deriv-sign"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-deriv-sign"),
									formulaLatex: "f'(x) = 0 \\text{ and } f''(x) > 0",
									explanation: "Positive second derivative at a stationary point.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-f-prime")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-f-prime"),
									factLabel: "f'(1) = 0, f''(1) = 6 > 0",
									valueText: "x = 1"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Check f''(1) = 6 > 0.",
									latexExpression: "x_{CT} = 1"
								}
							],
							finalAnswerText: "x = 1"
						}
					},
					{
						methodId: "math-m2-sign-chart",
						label: "Method 2: First Derivative Sign Change",
						whenToUse: "General functions and composite functions.",
						comparisonNote: "Works even when f''(x0) = 0.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-sign-change"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-sign-change"),
									targetSymbol: "x_{CT}",
									promptQuestion: "How does f'(x) change sign across a local minimum?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-neg-to-pos"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-neg-to-pos"),
									formulaLatex: "f'(x): (-) \\rightarrow 0 \\rightarrow (+)",
									explanation: "Changes from negative to positive.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-roots-sign")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-roots-sign"),
									factLabel: "Sign changes from - to + at x = 1",
									valueText: "x = 1"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Identify sign change from - to + at x = 1.",
									latexExpression: "x_{CT} = 1"
								}
							],
							finalAnswerText: "x = 1"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "math-extrema-ex-basic",
						difficulty: "basic",
						title: "Exercise 1 (Basic): Local Maximum Point of a Cubic",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math-ext-basic"),
							promptMarkdown:
								"For $f(x) = x^3 - 3x + 2$, find the x-coordinate of its **local maximum**.",
							expectedNumericAnswer: -1,
							tolerance: 0.01,
							explanationMarkdown: "$f'(-1) = 0$ and $f''(-1) = -6 < 0 \\Rightarrow x = -1$."
						},
						solutionMethods: [
							{
								methodId: "m1-math-basic",
								label: "Method 1: Second Derivative Test",
								whenToUse: "Explicit cubic polynomial.",
								comparisonNote: "Fast check.",
								steps: [
									{
										stepNumber: 1,
										description: "Solve f'(x) = 0 and check f''(-1) < 0.",
										latexExpression: "x = -1"
									}
								]
							}
						]
					},
					{
						exerciseId: "math-extrema-ex-inter",
						difficulty: "intermediate",
						title: "Exercise 2 (Intermediate): Local Minimum Value y",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math-ext-inter"),
							promptMarkdown:
								"Find the local minimum value $y_{\\min}$ of $y = x^3 - 3x^2 + 4$.",
							expectedNumericAnswer: 0,
							tolerance: 0.01,
							explanationMarkdown: "Local minimum occurs at $x = 2$ with $y(2) = 0$."
						},
						solutionMethods: [
							{
								methodId: "m1-math-inter",
								label: "Method 1: Evaluate y at x = 2",
								whenToUse: "When asked for extremum value y.",
								comparisonNote: "Substitute x = 2 back into y(x).",
								steps: [
									{
										stepNumber: 1,
										description: "Compute y(2) = 8 - 12 + 4 = 0.",
										latexExpression: "y_{\\min} = 0"
									}
								]
							}
						]
					},
					{
						exerciseId: "math-extrema-ex-adv",
						difficulty: "advanced",
						title: "Exercise 3 (Advanced): Extrema Count of Composite Function",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-math-ext-adv"),
							promptMarkdown:
								"Given $f'(x) = x^2 - 1$, how many extremum points does $g(x) = f(x^2 - 2x)$ have?",
							expectedNumericAnswer: 3,
							tolerance: 0,
							explanationMarkdown: "$g'(x)$ has 3 odd-multiplicity roots, giving 3 extrema."
						},
						solutionMethods: [
							{
								methodId: "m1-math-adv",
								label: "Method 1: Count Odd-Multiplicity Roots of g'(x) = 0",
								whenToUse: "Composite functions.",
								comparisonNote: "Combine root multiplicities.",
								steps: [
									{
										stepNumber: 1,
										description: "Factor g'(x) and count odd-multiplicity roots.",
										latexExpression: "3\\text{ extrema}"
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
		conceptId: ConceptId.makeUnsafe("bio-12-mendel-pedigree"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_12",
		subject: "biology",
		topicSlug: "quy-luat-di-truyen",
		title: "Mendelian Segregation and Pedigree Probability",
		eli5Block: {
			summaryQuestion:
				"ELI5: How can two healthy parents have a 25% chance of having a child with a recessive genetic condition?",
			bodyMarkdown:
				"Each parent carries two gene copies. Carrier parents ($Aa$) are healthy because the dominant $A$ copy works, but each parent has a $50\\%$ chance of passing on the recessive $a$ copy, giving $50\\% \\times 50\\% = 25\\%$ for $aa$."
		},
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
		},
		problemTypes: [
			{
				typeId: "bio-type-1-pedigree",
				title: "Type 1: Recessive Inheritance Probability in Pedigrees",
				recognitionSignals: "Healthy parents with an affected relative or child.",
				problemStatementMarkdown:
					"Two heterozygous carriers ($Aa$) have a child. Find the probability $P(aa)$.",
				methods: [
					{
						methodId: "bio-m1-gamete-product",
						label: "Method 1: Direct Gamete Probability Product",
						whenToUse: "Any pedigree probability question for a single genotype.",
						comparisonNote: "Avoids drawing full Punnett squares.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-bio-prob"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-bio-prob"),
									targetSymbol: "P(aa)",
									promptQuestion: "How is P(aa) computed from gamete probabilities?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-mendel-cross"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-mendel-cross"),
									formulaLatex: "P(aa) = \\frac{1}{2} \\times \\frac{1}{2}",
									explanation: "Product of gamete probabilities.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-parents-hetero")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-parents-hetero"),
									factLabel: "P(a) = 1/2 from each parent",
									valueText: "25%"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Multiply 1/2 by 1/2.",
									latexExpression: "P(aa) = 25\\%"
								}
							],
							finalAnswerText: "25%"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "bio-mendel-ex-basic",
						difficulty: "basic",
						title: "Exercise 1 (Basic): Recessive Offspring Percentage from Aa × Aa",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-bio-mendel-basic"),
							promptMarkdown:
								"In the cross $Aa \\times Aa$, what percentage ($\\%$) of offspring have genotype $aa$?",
							expectedNumericAnswer: 25,
							tolerance: 0.1,
							explanationMarkdown: "$P(aa) = 25\\%$."
						},
						solutionMethods: [
							{
								methodId: "m1-bio-basic",
								label: "Method 1: Gamete Product",
								whenToUse: "Known parent genotypes.",
								comparisonNote: "1/2 × 1/2 = 25%.",
								steps: [
									{
										stepNumber: 1,
										description: "Multiply gamete probabilities.",
										latexExpression: "P(aa) = 25\\%"
									}
								]
							}
						]
					},
					{
						exerciseId: "bio-mendel-ex-inter",
						difficulty: "intermediate",
						title: "Exercise 2 (Intermediate): Carrier Probability Among Healthy Offspring",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-bio-mendel-inter"),
							promptMarkdown:
								"Two $Aa$ parents have a healthy child ($A-$). What is the percentage probability (rounded to 2 decimals, e.g. $66.67$) that this child is a carrier ($Aa$)?",
							expectedNumericAnswer: 66.67,
							tolerance: 0.1,
							explanationMarkdown: "Among $A-$ ($1/3 AA : 2/3 Aa$), $P(Aa \\mid A-) = 66.67\\%$."
						},
						solutionMethods: [
							{
								methodId: "m1-bio-inter",
								label: "Method 1: Conditional Ratio 2/3",
								whenToUse: "Healthy individual from Aa × Aa.",
								comparisonNote: "2/3 ≈ 66.67%.",
								steps: [
									{
										stepNumber: 1,
										description: "Exclude aa and take 2/3.",
										latexExpression: "P = 66.67\\%"
									}
								]
							}
						]
					},
					{
						exerciseId: "bio-mendel-ex-adv",
						difficulty: "advanced",
						title: "Exercise 3 (Advanced): Healthy Daughter Probability",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-bio-mendel-adv"),
							promptMarkdown:
								"Two $Aa$ parents have a child. What is the percentage probability ($\\%$) of having a **healthy daughter**?",
							expectedNumericAnswer: 37.5,
							tolerance: 0.1,
							explanationMarkdown: "$P = \\frac{1}{2} \\times \\frac{3}{4} = 37.5\\%$."
						},
						solutionMethods: [
							{
								methodId: "m1-bio-adv",
								label: "Method 1: Multiply Sex Probability by Phenotype Probability",
								whenToUse: "Autosomal trait combined with sex.",
								comparisonNote: "1/2 × 3/4 = 37.5%.",
								steps: [
									{
										stepNumber: 1,
										description: "Multiply 0.5 by 0.75.",
										latexExpression: "P = 37.5\\%"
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
		conceptId: ConceptId.makeUnsafe("info-11-shortest-path-dp"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_11",
		subject: "informatics",
		topicSlug: "quy-hoach-dong",
		title: "Dynamic Programming and Optimal Step Cost",
		eli5Block: {
			summaryQuestion:
				"ELI5: How is Dynamic Programming different from brute-force recursion?",
			bodyMarkdown:
				"Brute force is like walking back to the ground floor to recount steps 1, 2, 3, and 4 every time you want step 5. **Dynamic Programming** writes down the answers for steps 3 and 4 on a notepad so step 5 takes one addition."
		},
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
		},
		problemTypes: [
			{
				typeId: "info-type-1-stairs-dp",
				title: "Type 1: Counting Ways or Minimum Cost on a 1D Sequence",
				recognitionSignals: "Transitions from i-1 and i-2 with optimal substructure.",
				problemStatementMarkdown:
					"A staircase has $n = 4$ steps. You can climb 1 or 2 steps at a time. How many ways reach step 4?",
				methods: [
					{
						methodId: "info-m1-bottom-up-dp",
						label: "Method 1: Bottom-Up DP (O(N) Time)",
						whenToUse: "For large N to avoid recursion stack overflow.",
						comparisonNote: "Linear time and constant space.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-dp-n"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-dp-n"),
									targetSymbol: "dp[i]",
									promptQuestion: "Which recurrence counts ways to reach step i?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-dp-transition"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-dp-transition"),
									formulaLatex: "dp[i] = dp[i-1] + dp[i-2]",
									explanation: "Sum ways from i-1 and i-2.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-dp-base")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-dp-base"),
									factLabel: "dp[1] = 1, dp[2] = 2",
									valueText: "dp[4] = 5"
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
					}
				],
				practiceExercises: [
					{
						exerciseId: "info-dp-ex-basic",
						difficulty: "basic",
						title: "Exercise 1 (Basic): Ways to Climb 5 Steps",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-info-dp-basic"),
							promptMarkdown:
								"How many ways can you climb $n = 5$ steps taking 1 or 2 steps at a time?",
							expectedNumericAnswer: 8,
							tolerance: 0,
							explanationMarkdown: "$dp[5] = dp[4] + dp[3] = 5 + 3 = 8$."
						},
						solutionMethods: [
							{
								methodId: "m1-info-basic",
								label: "Method 1: Fibonacci Recurrence",
								whenToUse: "1 or 2 steps per move.",
								comparisonNote: "dp[5] = 8.",
								steps: [
									{
										stepNumber: 1,
										description: "Add dp[4] = 5 and dp[3] = 3.",
										latexExpression: "dp[5] = 8"
									}
								]
							}
						]
					},
					{
						exerciseId: "info-dp-ex-inter",
						difficulty: "intermediate",
						title: "Exercise 2 (Intermediate): Staircase with a Broken Step",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-info-dp-inter"),
							promptMarkdown:
								"A 4-step staircase has step 2 broken ($dp[2] = 0$). Starting from $dp[0] = 1$, how many ways reach step 4?",
							expectedNumericAnswer: 1,
							tolerance: 0,
							explanationMarkdown: "$dp[1] = 1, dp[2] = 0, dp[3] = 1, dp[4] = 1$."
						},
						solutionMethods: [
							{
								methodId: "m1-info-inter",
								label: "Method 1: Zero Out Forbidden States",
								whenToUse: "Obstacles on grid or sequence.",
								comparisonNote: "Set dp[2] = 0.",
								steps: [
									{
										stepNumber: 1,
										description: "Compute dp[3] = 1 and dp[4] = 1.",
										latexExpression: "dp[4] = 1"
									}
								]
							}
						]
					},
					{
						exerciseId: "info-dp-ex-adv",
						difficulty: "advanced",
						title: "Exercise 3 (Advanced): Minimum Frog Jump Cost",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-info-dp-adv"),
							promptMarkdown:
								"Given stone heights $h = [10, 30, 40, 20]$ with jump cost $|h_i - h_j|$ for 1 or 2 steps, find the minimum cost from stone 1 to stone 4.",
							expectedNumericAnswer: 30,
							tolerance: 0,
							explanationMarkdown: "Jump $1 \\rightarrow 2 \\rightarrow 4$ costs $|30-10| + |20-30| = 30$."
						},
						solutionMethods: [
							{
								methodId: "m1-info-adv",
								label: "Method 1: Min-Cost DP Recurrence",
								whenToUse: "Minimum cost path on 1D array.",
								comparisonNote: "O(N) time.",
								steps: [
									{
										stepNumber: 1,
										description: "dp[4] = min(dp[3] + 20, dp[2] + 10) = 30.",
										latexExpression: "dp[4] = 30"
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
		conceptId: ConceptId.makeUnsafe("chem-11-chemical-equilibrium"),
		version: 1,
		stage: "high_school",
		gradeOrTrack: "grade_11",
		subject: "chemistry",
		topicSlug: "can-bang-hoa-hoc",
		title: "Chemical Equilibrium and Le Chatelier's Principle",
		eli5Block: {
			summaryQuestion:
				"ELI5: Why does a reversible reaction look 'stopped' at equilibrium even though reactants remain?",
			bodyMarkdown:
				"Imagine two teams throwing balls across a court. Once both sides throw balls back and forth at the **exact same speed** ($v_f = v_r$), the count of balls on each side stays constant even though balls never stop flying."
		},
		realWorldHook: {
			phenomenonQuestion:
				"How do fertilizer plants synthesize millions of tons of NH3 from N2 and H2 when the reaction wants to reverse?",
			explanationMarkdown:
				"In the Haber-Bosch process $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)$, compressing the mixture to $200\\text{ atm}$ shifts equilibrium toward fewer gas moles ($4 \\rightarrow 2$)."
		},
		analogyBlock: {
			title: "Chemical equilibrium is like walking up a downward escalator at matching speed",
			bodyMarkdown:
				"When your upward walking speed equals the escalator's downward speed, you remain at the same floor dynamically."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-chem-kc"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-chem-kc"),
					targetSymbol: "K_c",
					promptQuestion:
						"Which expression computes the equilibrium constant Kc for H2(g) + I2(g) ⇌ 2HI(g)?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-chem-kc-law"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-chem-kc-wrong")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-chem-kc-law"),
					formulaLatex: "K_c = \\frac{[\\text{HI}]^2}{[\\text{H}_2] \\cdot [\\text{I}_2]}",
					explanation: "Products raised to stoichiometric coefficients divided by reactants.",
					requiredNodeIds: [BackwardNodeId.makeUnsafe("goal-chem-hi-eq")]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-chem-kc-wrong"),
					formulaLatex: "K_c = \\frac{2[\\text{HI}]}{[\\text{H}_2] + [\\text{I}_2]}",
					explanation: "Linear coefficient ratio over the sum of reactant concentrations.",
					requiredNodeIds: [],
					distractorHint:
						"In Kc, stoichiometric coefficients become exponents and reactant concentrations are multiplied."
				},
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-chem-hi-eq"),
					targetSymbol: "[\\text{HI}]_{eq}",
					promptQuestion:
						"When x = 0.4 M of H2 reacts via H2 + I2 ⇌ 2HI, how is equilibrium [HI] computed?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-chem-hi-stoich"),
					distractorRuleNodeIds: [
						BackwardNodeId.makeUnsafe("rule-chem-hi-one-to-one")
					]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-chem-hi-stoich"),
					formulaLatex: "[\\text{HI}]_{eq} = 2x",
					explanation: "By the 1 : 1 : 2 mole ratio, x mol/L of H2 yields 2x mol/L of HI.",
					requiredNodeIds: [BackwardNodeId.makeUnsafe("given-chem-eq-conc")]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-chem-hi-one-to-one"),
					formulaLatex: "[\\text{HI}]_{eq} = x",
					explanation: "Set product concentration equal to reacted H2.",
					requiredNodeIds: [],
					distractorHint:
						"HI has stoichiometric coefficient 2, so [HI] produced is 2x."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-chem-eq-conc"),
					factLabel: "Initial 0.5 M H2 and 0.5 M I2; x = 0.4 M reacts leaving [H2] = [I2] = 0.1 M",
					valueText: "x = 0.4 M, [H2] = [I2] = 0.1 M"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Substitute equilibrium concentrations into Kc.",
					latexExpression: "K_c = \\frac{0.8^2}{0.1 \\times 0.1} = 64"
				}
			],
			finalAnswerText: "Kc = 64"
		},
		problemTypes: [
			{
				typeId: "chem-eq-type-1-le-chatelier",
				title: "Type 1: Predicting Equilibrium Shift via Le Chatelier's Principle",
				recognitionSignals:
					"Given a reversible reaction with ΔrH°298 and a change in temperature, pressure, or concentration.",
				problemStatementMarkdown:
					"For $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)$ ($\\Delta_r H^\\circ_{298} = -92\\text{ kJ} < 0$), which direction does equilibrium shift when **total pressure increases**?",
				methods: [
					{
						methodId: "chem-eq-t1-m1-le-chatelier-rule",
						label: "Method 1: Oppose the Disturbance (Gas Mole Count)",
						whenToUse: "Qualitative shift questions on pressure, temperature, or concentration.",
						comparisonNote: "Fast 5-second gas mole comparison.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-shift-dir"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-shift-dir"),
									targetSymbol: "\\text{Shift}",
									promptQuestion: "Which side has fewer moles of gas when pressure increases?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-shift-mol-gas"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-shift-mol-gas"),
									formulaLatex: "P \\uparrow \\Rightarrow \\text{Shift toward fewer gas moles}",
									explanation: "4 mol gas on left vs 2 mol gas on right.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-gas-moles")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-gas-moles"),
									factLabel: "4 mol gas -> 2 mol gas",
									valueText: "Forward direction"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Compare gas moles (4 on left > 2 on right) and shift forward.",
									latexExpression: "P \\uparrow \\Rightarrow \\text{Forward}"
								}
							],
							finalAnswerText: "Forward"
						}
					},
					{
						methodId: "chem-eq-t1-m2-reaction-quotient",
						label: "Method 2: Reaction Quotient Qc vs Kc Comparison",
						whenToUse: "When volume or multiple concentrations change simultaneously.",
						comparisonNote: "Rigorous quantitative proof.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-qc-kc"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-qc-kc"),
									targetSymbol: "Q_c \\text{ vs } K_c",
									promptQuestion: "How does halving vessel volume affect Qc relative to Kc?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-qc-compare"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-qc-compare"),
									formulaLatex: "Q_c = \\frac{K_c}{4} < K_c",
									explanation: "Qc < Kc drives the forward reaction.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-qc-lt-kc")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-qc-lt-kc"),
									factLabel: "Qc < Kc",
									valueText: "Forward"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Since Qc < Kc, the reaction shifts forward.",
									latexExpression: "Q_c < K_c \\Rightarrow \\text{Forward}"
								}
							],
							finalAnswerText: "Forward"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "chem-eq-t1-ex-basic",
						difficulty: "basic",
						title: "Exercise 1 (Basic): Temperature Effect on Exothermic Equilibrium",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-eq-t1-basic"),
							promptMarkdown:
								"For $2\\text{SO}_2(g) + \\text{O}_2(g) \\rightleftharpoons 2\\text{SO}_3(g)$ ($\\Delta_r H^\\circ_{298} = -198\\text{ kJ} < 0$), which change shifts equilibrium **forward**?",
							options: [
								"Decrease the reaction temperature",
								"Increase the reaction temperature",
								"Add V2O5 catalyst",
								"Decrease total pressure"
							],
							correctOptionIndex: 0,
							explanationMarkdown: "Lowering temperature favors the exothermic forward reaction."
						},
						solutionMethods: [
							{
								methodId: "m1-thermo-rule",
								label: "Method 1: Cooling Favors Exothermic Direction",
								whenToUse: "Temperature change with known ΔrH sign.",
								comparisonNote: "Instant rule.",
								steps: [
									{
										stepNumber: 1,
										description: "Since ΔrH < 0, cooling shifts equilibrium forward.",
										latexExpression: "T \\downarrow \\Rightarrow \\text{Forward}"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-eq-t1-ex-inter",
						difficulty: "intermediate",
						title: "Exercise 2 (Intermediate): Esterification Equilibrium Factors",
						question: {
							_tag: "TrueFalseClusterQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-eq-t1-inter"),
							promptMarkdown:
								"Consider liquid-phase esterification: $\\text{CH}_3\\text{COOH}(l) + \\text{C}_2\\text{H}_5\\text{OH}(l) \\rightleftharpoons \\text{CH}_3\\text{COOC}_2\\text{H}_5(l) + \\text{H}_2\\text{O}(l)$.",
							statements: [
								{
									textMarkdown: "a) Using excess ethanol shifts equilibrium forward.",
									isTrue: true
								},
								{
									textMarkdown: "b) Distilling off the ester product increases yield.",
									isTrue: true
								},
								{
									textMarkdown: "c) Concentrated H2SO4 only acts as a catalyst and does not absorb water.",
									isTrue: false
								},
								{
									textMarkdown: "d) Increasing total pressure strongly shifts this liquid equilibrium forward.",
									isTrue: false
								}
							],
							explanationMarkdown: "a and b are True; c and d are False."
						},
						solutionMethods: [
							{
								methodId: "m1-ester-analysis",
								label: "Method 1: Concentration & Phase Analysis",
								whenToUse: "True/False cluster on equilibrium factors.",
								comparisonNote: "Check Δn(gas) = 0 for pressure.",
								steps: [
									{
										stepNumber: 1,
										description: "Reactant excess and water removal shift forward; pressure has negligible effect on liquids.",
										latexExpression: "\\Delta n_{\\text{gas}} = 0"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-eq-t1-ex-adv",
						difficulty: "advanced",
						title: "Exercise 3 (Advanced): Counting Equilibria Shifting Forward Under Compression",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-eq-t1-adv"),
							promptMarkdown:
								"Among (1) $\\text{N}_2(g)+3\\text{H}_2(g)\\rightleftharpoons 2\\text{NH}_3(g)$, (2) $\\text{H}_2(g)+\\text{I}_2(g)\\rightleftharpoons 2\\text{HI}(g)$, (3) $2\\text{SO}_2(g)+\\text{O}_2(g)\\rightleftharpoons 2\\text{SO}_3(g)$, and (4) $\\text{CaCO}_3(s)\\rightleftharpoons \\text{CaO}(s)+\\text{CO}_2(g)$, how many shift **forward** when pressure increases?",
							expectedNumericAnswer: 2,
							tolerance: 0,
							explanationMarkdown: "Systems (1) and (3) have $\\Delta n_{\\text{gas}} < 0$, so 2 systems shift forward."
						},
						solutionMethods: [
							{
								methodId: "m1-delta-n-gas",
								label: "Method 1: Count Reactions with Δn(gas) < 0",
								whenToUse: "Pressure shift counting problems.",
								comparisonNote: "Ignore solid phases.",
								steps: [
									{
										stepNumber: 1,
										description: "Only (1) and (3) reduce gas moles.",
										latexExpression: "\\text{Count} = 2"
									}
								]
							}
						]
					}
				]
			},
			{
				typeId: "chem-eq-type-2-kc-yield",
				title: "Type 2: Calculating Equilibrium Constant Kc and Reaction Yield H%",
				recognitionSignals: "Given initial and equilibrium concentrations or percent yield asking for Kc.",
				problemStatementMarkdown:
					"Starting with $1\\text{ M } \\text{H}_2$ and $1\\text{ M } \\text{I}_2$, equilibrium of $\\text{H}_2(g)+\\text{I}_2(g)\\rightleftharpoons 2\\text{HI}(g)$ reaches $[\\text{HI}] = 1.6\\text{ M}$. Find $K_c$.",
				methods: [
					{
						methodId: "chem-eq-t2-m1-ice-table",
						label: "Method 1: 3-Row ICE Table (Initial — Change — Equilibrium)",
						whenToUse: "Standard method for all equilibrium calculations.",
						comparisonNote: "Prevents stoichiometric coefficient mistakes.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-kc-ice"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-kc-ice"),
									targetSymbol: "K_c",
									promptQuestion: "How are equilibrium [H2] and [I2] found from [HI] = 1.6 M?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-ice-balance"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-ice-balance"),
									formulaLatex: "[\\text{H}_2] = [\\text{I}_2] = 1 - \\frac{1.6}{2} = 0.2\\text{ M}",
									explanation: "1.6 M HI consumes 0.8 M of H2 and I2.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-hi-eq")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-hi-eq"),
									factLabel: "Kc = 1.6² / (0.2 × 0.2)",
									valueText: "64"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Compute [H2] = [I2] = 0.2 M and substitute into Kc.",
									latexExpression: "K_c = \\frac{1.6^2}{0.2^2} = 64"
								}
							],
							finalAnswerText: "Kc = 64"
						}
					},
					{
						methodId: "chem-eq-t2-m2-element-conservation",
						label: "Method 2: Element Conservation Shortcut",
						whenToUse: "Fast calculator solution in multiple-choice exams.",
						comparisonNote: "Skips writing the full ICE table.",
						backwardTree: {
							goalNodeId: BackwardNodeId.makeUnsafe("goal-kc-elem"),
							nodes: [
								{
									_tag: "GoalNode",
									nodeId: BackwardNodeId.makeUnsafe("goal-kc-elem"),
									targetSymbol: "K_c",
									promptQuestion: "How does H-atom conservation give [H2] at equilibrium?",
									correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-h-conserv"),
									distractorRuleNodeIds: []
								},
								{
									_tag: "FormulaOrRuleNode",
									nodeId: BackwardNodeId.makeUnsafe("rule-h-conserv"),
									formulaLatex: "2[\\text{H}_2]_{\\text{eq}} + [\\text{HI}]_{\\text{eq}} = 2[\\text{H}_2]_0",
									explanation: "Total H atoms remain constant.",
									requiredNodeIds: [BackwardNodeId.makeUnsafe("given-h-total")]
								},
								{
									_tag: "GivenFactNode",
									nodeId: BackwardNodeId.makeUnsafe("given-h-total"),
									factLabel: "[H2] = 0.2 M",
									valueText: "Kc = 64"
								}
							]
						},
						forwardExecution: {
							steps: [
								{
									stepNumber: 1,
									description: "Compute Kc = 1.6² / 0.2² = 64.",
									latexExpression: "K_c = 64"
								}
							],
							finalAnswerText: "Kc = 64"
						}
					}
				],
				practiceExercises: [
					{
						exerciseId: "chem-eq-t2-ex-basic",
						difficulty: "basic",
						title: "Exercise 1 (Basic): Computing Kc from Equilibrium Concentrations",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-eq-t2-basic"),
							promptMarkdown:
								"At equilibrium for $\\text{N}_2(g)+3\\text{H}_2(g)\\rightleftharpoons 2\\text{NH}_3(g)$, $[\\text{N}_2]=0.5\\text{ M}$, $[\\text{H}_2]=1.0\\text{ M}$, and $[\\text{NH}_3]=2.0\\text{ M}$. Calculate $K_c$.",
							expectedNumericAnswer: 8,
							tolerance: 0.01,
							explanationMarkdown: "$K_c = \\frac{2.0^2}{0.5 \\times 1.0^3} = 8$."
						},
						solutionMethods: [
							{
								methodId: "m1-direct-sub",
								label: "Method 1: Direct Substitution into Kc",
								whenToUse: "Equilibrium concentrations given.",
								comparisonNote: "Raise NH3 to power 2 and H2 to power 3.",
								steps: [
									{
										stepNumber: 1,
										description: "Substitute values into Kc.",
										latexExpression: "K_c = 8"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-eq-t2-ex-inter",
						difficulty: "intermediate",
						title: "Exercise 2 (Intermediate): Kc from Initial Concentration and 50% Yield",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-eq-t2-inter"),
							promptMarkdown:
								"Heating $1.0\\text{ M } \\text{PCl}_5(g)$ reaches $\\text{PCl}_5(g)\\rightleftharpoons \\text{PCl}_3(g)+\\text{Cl}_2(g)$ equilibrium at $50\\%$ dissociation. Find $K_c$.",
							expectedNumericAnswer: 0.5,
							tolerance: 0.01,
							explanationMarkdown: "$K_c = \\frac{0.5 \\times 0.5}{0.5} = 0.5$."
						},
						solutionMethods: [
							{
								methodId: "m1-pcl5-ice",
								label: "Method 1: ICE Table",
								whenToUse: "Percent yield problems.",
								comparisonNote: "All three equilibrium concentrations equal 0.5 M.",
								steps: [
									{
										stepNumber: 1,
										description: "Compute Kc = (0.5 × 0.5) / 0.5 = 0.5.",
										latexExpression: "K_c = 0.5"
									}
								]
							}
						]
					},
					{
						exerciseId: "chem-eq-t2-ex-adv",
						difficulty: "advanced",
						title: "Exercise 3 (Advanced): Reaction Yield H% from Total Gas Moles",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-chem-eq-t2-adv"),
							promptMarkdown:
								"Starting with $1\\text{ mol } \\text{N}_2$ and $3\\text{ mol } \\text{H}_2$ ($4\\text{ mol}$ total), equilibrium of $\\text{N}_2(g)+3\\text{H}_2(g)\\rightleftharpoons 2\\text{NH}_3(g)$ leaves $3.2\\text{ mol}$ total gas. Find the percent yield $H\\%$.",
							expectedNumericAnswer: 40,
							tolerance: 0.1,
							explanationMarkdown: "$n_{\\text{N}_2\\text{ reacted}} = \\frac{4 - 3.2}{2} = 0.4\\text{ mol} \\Rightarrow H = 40\\%$."
						},
						solutionMethods: [
							{
								methodId: "m2-adv-delta-n-shortcut",
								label: "Method 1: Gas Mole Reduction Shortcut",
								whenToUse: "Total gas moles before and after equilibrium.",
								comparisonNote: "Δn = 2 × n(N2 reacted).",
								steps: [
									{
										stepNumber: 1,
										description: "Compute (4 - 3.2) / 2 = 0.4 mol, giving H = 40%.",
										latexExpression: "H = 40\\%"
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

export const HIGH_SCHOOL_SEED_PACKS_EN: ReadonlyArray<ConceptPack> = [
	...RAW_HIGH_SCHOOL_SEED_PACKS_EN.map(diversifyConceptPackOptions),
	...PRIMARY_AND_MIDDLE_SEED_PACKS_EN
]
