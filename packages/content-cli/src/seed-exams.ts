import {
	BackwardNodeId,
	computeDeterministicExamId,
	ConceptId,
	type ExamQuestion,
	MockExam,
	QuestionId
} from "@ahademy/domain"

const makeDeterministicSeedExam = (input: {
	readonly title: string
	readonly stage: MockExam["stage"]
	readonly gradeOrTrack: MockExam["gradeOrTrack"]
	readonly subject: MockExam["subject"]
	readonly durationSeconds: number
	readonly questions: ReadonlyArray<ExamQuestion>
}): MockExam =>
	MockExam.makeUnsafe({
		examId: computeDeterministicExamId({
			subject: input.subject,
			title: input.title,
			questions: input.questions
		}),
		version: 1,
		title: input.title,
		stage: input.stage,
		gradeOrTrack: input.gradeOrTrack,
		subject: input.subject,
		durationSeconds: input.durationSeconds,
		hasOfficialAnswerKey: true,
		questions: [...input.questions]
	})

export const SEED_THPT_MOCK_EXAMS: ReadonlyArray<MockExam> = [
	makeDeterministicSeedExam({
		title: "Đề chuẩn cấu trúc THPT 2025 — Toán 12 (Khảo sát hàm số & Cực trị)",
		stage: "high_school",
		gradeOrTrack: "grade_12",
		subject: "math",
		durationSeconds: 1800,
		questions: [
			{
				_tag: "MultipleChoiceQuestion",
				questionId: QuestionId.makeUnsafe("math25-q1"),
				promptMarkdown:
					"Cho hàm số $y = x^3 - 3x^2 + 2$. Điểm cực đại của hàm số đã cho là:",
				options: ["$x = 2$", "$x = 0$", "$y = 2$", "$x = 1$"],
				correctOptionIndex: 1,
				explanationMarkdown:
					"Ta có $y' = 3x^2 - 6x = 0 \\Leftrightarrow x = 0$ hoặc $x = 2$. Đạo hàm đổi dấu từ $+$ sang $-$ qua $x = 0$ nên điểm cực đại của hàm số là $x = 0$ (còn $y = 2$ là *giá trị* cực đại).",
				conceptId: ConceptId.makeUnsafe("math-12-cubic-extrema"),
				backwardTree: {
					goalNodeId: BackwardNodeId.makeUnsafe("m25-g1"),
					nodes: [
						{
							_tag: "GoalNode",
							nodeId: BackwardNodeId.makeUnsafe("m25-g1"),
							targetSymbol: "x_{CĐ}",
							promptQuestion:
								"Muốn tìm điểm cực đại x_CĐ của hàm đa thức bậc ba, điều kiện dấu của y'(x) là gì?",
							correctRuleNodeId: BackwardNodeId.makeUnsafe("m25-r1"),
							distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("m25-r1-trap")]
						},
						{
							_tag: "FormulaOrRuleNode",
							nodeId: BackwardNodeId.makeUnsafe("m25-r1"),
							formulaLatex: "y'(x_0) = 0 \\text{ và } y' \\text{ đổi dấu } + \\to -",
							explanation:
								"Điểm cực đại của hàm số là hoành độ x_0 nơi đạo hàm triệt tiêu và đổi dấu từ dương sang âm.",
							requiredNodeIds: [BackwardNodeId.makeUnsafe("m25-f1")]
						},
						{
							_tag: "FormulaOrRuleNode",
							nodeId: BackwardNodeId.makeUnsafe("m25-r1-trap"),
							formulaLatex: "y_{CĐ} = y(x_0)",
							explanation: "Tung độ điểm cực đại trên đồ thị.",
							requiredNodeIds: [],
							distractorHint:
								"Đề hỏi 'điểm cực đại của hàm số' tức là hỏi x_0, không phải giá trị cực đại y_0."
						},
						{
							_tag: "GivenFactNode",
							nodeId: BackwardNodeId.makeUnsafe("m25-f1"),
							factLabel: "y = x^3 - 3x^2 + 2 => y' = 3x(x - 2)",
							valueText: "x = 0 hoặc x = 2"
						}
					]
				}
			},
			{
				_tag: "MultipleChoiceQuestion",
				questionId: QuestionId.makeUnsafe("math25-q2"),
				promptMarkdown:
					"Hàm số $y = -x^3 + 3x + 1$ đồng biến trên khoảng nào dưới đây?",
				options: [
					"$(-\\infty; -1)$",
					"$(1; +\\infty)$",
					"$(-1; 1)$",
					"$(-1; +\\infty)$"
				],
				correctOptionIndex: 2,
				explanationMarkdown:
					"Ta có $y' = -3x^2 + 3 > 0 \\Leftrightarrow x^2 < 1 \\Leftrightarrow x \\in (-1; 1)$.",
				conceptId: ConceptId.makeUnsafe("math-12-cubic-extrema")
			},
			{
				_tag: "TrueFalseClusterQuestion",
				questionId: QuestionId.makeUnsafe("math25-q3-tf"),
				promptMarkdown:
					"Cho hàm số bậc ba $f(x) = x^3 - 3x + 1$ xác định trên $\\mathbb{R}$. Xét tính đúng sai của các mệnh đề sau:",
				statements: [
					{
						textMarkdown: "Đạo hàm của hàm số là $f'(x) = 3x^2 - 3$.",
						isTrue: true
					},
					{
						textMarkdown:
							"Hàm số đạt cực tiểu tại $x = -1$ và đạt cực đại tại $x = 1$.",
						isTrue: false
					},
					{
						textMarkdown: "Giá trị cực đại của hàm số bằng $3$.",
						isTrue: true
					},
					{
						textMarkdown:
							"Phương trình $f(x) = 0$ có đúng $3$ nghiệm thực phân biệt.",
						isTrue: true
					}
				],
				explanationMarkdown:
					"Ta có $f'(x) = 3(x^2 - 1) = 0 \\Leftrightarrow x = \\pm 1$. Vì hệ số $a = 1 > 0$ nên $x_{CĐ} = -1$ ($f(-1) = 3 > 0$) và $x_{CT} = 1$ ($f(1) = -1 < 0$). Vì $y_{CĐ} \\cdot y_{CT} = 3 \\cdot (-1) = -3 < 0$ nên đồ thị cắt trục hoành tại 3 điểm phân biệt.",
				conceptId: ConceptId.makeUnsafe("math-12-cubic-extrema")
			},
			{
				_tag: "ShortResponseQuestion",
				questionId: QuestionId.makeUnsafe("math25-q4-sr"),
				promptMarkdown:
					"Tìm giá trị lớn nhất của hàm số $y = -x^3 + 3x^2 + 5$ trên đoạn $[0; 3]$.",
				expectedNumericAnswer: 9,
				tolerance: 0.01,
				explanationMarkdown:
					"Trên $[0; 3]$, $y' = -3x^2 + 6x = 0 \\Leftrightarrow x = 0$ hoặc $x = 2$. Tính $y(0) = 5, y(2) = -8 + 12 + 5 = 9, y(3) = 5$. Vậy $\\max_{[0;3]} y = 9$.",
				conceptId: ConceptId.makeUnsafe("math-12-cubic-extrema")
			}
		]
	}),
	makeDeterministicSeedExam({
		title: "Đề chuẩn cấu trúc THPT 2025 — Vật lý (Động học & Cơ năng)",
		stage: "high_school",
		gradeOrTrack: "grade_10",
		subject: "physics",
		durationSeconds: 1800,
		questions: [
			{
				_tag: "MultipleChoiceQuestion",
				questionId: QuestionId.makeUnsafe("phys25-q1"),
				promptMarkdown:
					"Một vật rơi tự do không vận tốc đầu tại nơi có $g = 10\\text{ m/s}^2$. Vận tốc của vật ngay sau $3\\text{ s}$ rơi là:",
				options: [
					"$15\\text{ m/s}$",
					"$45\\text{ m/s}$",
					"$30\\text{ m/s}$",
					"$90\\text{ m/s}$"
				],
				correctOptionIndex: 2,
				explanationMarkdown:
					"Áp dụng công thức vận tốc rơi tự do $v = g \\cdot t = 10 \\times 3 = 30\\text{ m/s}$.",
				conceptId: ConceptId.makeUnsafe("phys-10-free-fall")
			},
			{
				_tag: "MultipleChoiceQuestion",
				questionId: QuestionId.makeUnsafe("phys25-q2"),
				promptMarkdown:
					"Thả một hòn đá rơi tự do từ miệng giếng sâu, sau $2\\text{ s}$ thì chạm đáy giếng (lấy $g = 9.8\\text{ m/s}^2$, bỏ qua thời gian truyền âm). Độ sâu của giếng là:",
				options: [
					"$9.8\\text{ m}$",
					"$19.6\\text{ m}$",
					"$39.2\\text{ m}$",
					"$4.9\\text{ m}$"
				],
				correctOptionIndex: 1,
				explanationMarkdown:
					"Ta có $h = \\frac{1}{2}gt^2 = \\frac{1}{2} \\times 9.8 \\times 2^2 = 19.6\\text{ m}$.",
				conceptId: ConceptId.makeUnsafe("phys-10-free-fall")
			},
			{
				_tag: "TrueFalseClusterQuestion",
				questionId: QuestionId.makeUnsafe("phys25-q3-tf"),
				promptMarkdown:
					"Một quả cầu thép được thả rơi tự do từ độ cao $h = 80\\text{ m}$ xuống mặt đất tại nơi có $g = 10\\text{ m/s}^2$. Bỏ qua sức cản không khí.",
				statements: [
					{
						textMarkdown: "Chuyển động của quả cầu là chuyển động thẳng nhanh dần đều.",
						isTrue: true
					},
					{
						textMarkdown: "Thời gian quả cầu rơi đến khi chạm đất là $8\\text{ s}$.",
						isTrue: false
					},
					{
						textMarkdown: "Vận tốc của quả cầu ngay trước khi chạm đất là $40\\text{ m/s}$.",
						isTrue: true
					},
					{
						textMarkdown:
							"Quãng đường vật rơi được trong giây cuối cùng bằng $35\\text{ m}$.",
						isTrue: true
					}
				],
				explanationMarkdown:
					"Thời gian rơi $t = \\sqrt{2h/g} = \\sqrt{160/10} = 4\\text{ s}$ (nên mệnh đề b sai). Vận tốc chạm đất $v = gt = 40\\text{ m/s}$. Trong $3\\text{ s}$ đầu vật đi được $0.5 \\times 10 \\times 9 = 45\\text{ m}$, nên giây cuối rơi $80 - 45 = 35\\text{ m}$.",
				conceptId: ConceptId.makeUnsafe("phys-10-free-fall")
			},
			{
				_tag: "ShortResponseQuestion",
				questionId: QuestionId.makeUnsafe("phys25-q4-sr"),
				promptMarkdown:
					"Một vật rơi tự do từ độ cao $45\\text{ m}$ xuống đất tại nơi có $g = 10\\text{ m/s}^2$. Tính thời gian rơi của vật (theo đơn vị giây).",
				expectedNumericAnswer: 3,
				tolerance: 0.05,
				explanationMarkdown:
					"Áp dụng $t = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{90}{10}} = 3\\text{ s}$.",
				conceptId: ConceptId.makeUnsafe("phys-10-free-fall")
			}
		]
	}),
	makeDeterministicSeedExam({
		title: "Đề chuẩn cấu trúc THPT 2025 — Hóa học (Lượng chất & Cân bằng hóa học)",
		stage: "high_school",
		gradeOrTrack: "grade_11",
		subject: "chemistry",
		durationSeconds: 1800,
		questions: [
			{
				_tag: "MultipleChoiceQuestion",
				questionId: QuestionId.makeUnsafe("chem25-q1"),
				promptMarkdown:
					"Khối lượng của $0.25\\text{ mol}$ sắt(III) oxit $\\text{Fe}_2\\text{O}_3$ ($\\text{Fe}=56, \\text{O}=16$) là:",
				options: ["$20\\text{ g}$", "$80\\text{ g}$", "$40\\text{ g}$", "$160\\text{ g}$"],
				correctOptionIndex: 2,
				explanationMarkdown:
					"Khối lượng mol $M_{\\text{Fe}_2\\text{O}_3} = 2 \\times 56 + 3 \\times 16 = 160\\text{ g/mol} \\Rightarrow m = 0.25 \\times 160 = 40\\text{ g}$.",
				conceptId: ConceptId.makeUnsafe("chem-10-mol-mass")
			},
			{
				_tag: "MultipleChoiceQuestion",
				questionId: QuestionId.makeUnsafe("chem25-q2"),
				promptMarkdown:
					"Cho cân bằng hóa học: $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g), \\Delta_r H^\\circ_{298} < 0$. Tác động nào sau đây làm cân bằng chuyển dịch theo **chiều thuận**?",
				options: [
					"Giảm áp suất chung của hệ",
					"Tăng nhiệt độ của bình phản ứng",
					"Thêm chất xúc tác bột sắt",
					"Tăng áp suất chung của hệ ở nhiệt độ không đổi"
				],
				correctOptionIndex: 3,
				explanationMarkdown:
					"Phản ứng thuận làm giảm số mol khí ($4 \\to 2$). Theo nguyên lý Le Chatelier, khi tăng áp suất chung thì cân bằng chuyển dịch theo chiều làm giảm số mol khí (chiều thuận). Chất xúc tác không làm chuyển dịch cân bằng.",
				conceptId: ConceptId.makeUnsafe("chem-11-chemical-equilibrium")
			},
			{
				_tag: "TrueFalseClusterQuestion",
				questionId: QuestionId.makeUnsafe("chem25-q3-tf"),
				promptMarkdown:
					"Xét phản ứng thuận nghịch tổng hợp khí hiđro iotua trong bình kín ở $430^\\circ\\text{C}$: $\\text{H}_2(g) + \\text{I}_2(g) \\rightleftharpoons 2\\text{HI}(g)$.",
				statements: [
					{
						textMarkdown:
							"Biểu thức hằng số cân bằng là $K_c = \\frac{[\\text{HI}]^2}{[\\text{H}_2][\\text{I}_2]}$.",
						isTrue: true
					},
					{
						textMarkdown:
							"Khi đạt trạng thái cân bằng hóa học, phản ứng thuận và phản ứng nghịch đều dừng hẳn.",
						isTrue: false
					},
					{
						textMarkdown:
							"Thay đổi áp suất chung (giữ nguyên nhiệt độ) không làm chuyển dịch cân bằng này.",
						isTrue: true
					},
					{
						textMarkdown:
							"Nếu ở cân bằng $[\\text{H}_2] = [\\text{I}_2] = 0.1\\text{ M}$ và $[\\text{HI}] = 0.8\\text{ M}$ thì $K_c = 64$.",
						isTrue: true
					}
				],
				explanationMarkdown:
					"Cân bằng hóa học là cân bằng động ($v_t = v_n > 0$), phản ứng không dừng lại nên mệnh đề b sai. Tổng hệ số khí hai vế đều bằng $2$ nên áp suất không làm chuyển dịch cân bằng. $K_c = 0.8^2 / (0.1 \\times 0.1) = 64$.",
				conceptId: ConceptId.makeUnsafe("chem-11-chemical-equilibrium")
			},
			{
				_tag: "ShortResponseQuestion",
				questionId: QuestionId.makeUnsafe("chem25-q4-sr"),
				promptMarkdown:
					"Đưa hỗn hợp gồm $1\\text{ mol } \\text{N}_2$ và $3\\text{ mol } \\text{H}_2$ vào bình kín có xúc tác thích hợp. Khi phản ứng $\\text{N}_2(g) + 3\\text{H}_2(g) \\rightleftharpoons 2\\text{NH}_3(g)$ đạt cân bằng, tổng số mol khí trong bình là $3.2\\text{ mol}$. Tính hiệu suất phản ứng tổng hợp $\\text{NH}_3$ (theo đơn vị $\\%$).",
				expectedNumericAnswer: 40,
				tolerance: 0.1,
				explanationMarkdown:
					"Độ giảm số mol khí $\\Delta n = 4 - 3.2 = 0.8\\text{ mol} = 2 n_{\\text{N}_2\\text{ pư}} \\Rightarrow n_{\\text{N}_2\\text{ pư}} = 0.4\\text{ mol} \\Rightarrow H = 40\\%$.",
				conceptId: ConceptId.makeUnsafe("chem-11-chemical-equilibrium")
			}
		]
	})
]
