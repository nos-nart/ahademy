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
		title: "Tinh khoi luong chat tu so mol va phan ung",
		realWorldHook: {
			phenomenonQuestion: "Vi sao tui khi o to phai chua dung mot luong gram NaN3 chinh xac den tung miligram?",
			explanationMarkdown: "Khi va cham, NaN3 phan huy tao khi N2 lam phong tui khi trong 0.03 giay. Neu it hon, tui khi xep; neu nhieu hon, tui khi no qua cang gay chan thuong. Ky su dung so mol de quy doi tu the tich khi can thiet ve khoi luong bot hoa chat."
		},
		analogyBlock: {
			title: "So mol giong nhu thung nuoc ngot dong san 24 lon",
			bodyMarkdown: "Nha may khong dem tung lon ma dem theo thung. Moi thung luon co dung 24 lon, nhung thung sua nang hon thung nuoc khoang. Trong hoa hoc, 1 mol luon chua 6.022 x 10^23 hat, con khoi luong mol M chinh la can nang cua 1 thung do."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-mass"),
					targetSymbol: "m(Fe2O3)",
					promptQuestion: "Muc tieu cuoi cung la tim khoi luong m cua Fe2O3. Cong thuc nao truc tiep tao ra m?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-mass-mol"),
					distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-gas-volume")]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-mass-mol"),
					formulaLatex: "m = n \\times M",
					explanation: "Muon co khoi luong m, ta nhan so mol n voi khoi luong mol M.",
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
					explanation: "Cong thuc tinh the tich khi o dieu kien chuan.",
					requiredNodeIds: [],
					distractorHint: "Fe2O3 la chat ran va de bai hoi khoi luong m chu khong hoi the tich khi V."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-mol"),
					factLabel: "De bai cho n(Fe2O3) = 0.25 mol",
					valueText: "0.25 mol"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-molar-mass"),
					factLabel: "Bang tuan hoan: Fe = 56, O = 16 nen M(Fe2O3) = 160 g/mol",
					valueText: "160 g/mol"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Tinh khoi luong mol phan tu cua Fe2O3.",
					latexExpression: "M_{Fe_2O_3} = 2 \\times 56 + 3 \\times 16 = 160\\text{ (g/mol)}"
				},
				{
					stepNumber: 2,
					description: "Tinh khoi luong Fe2O3 tu so mol da cho.",
					latexExpression: "m = n \\times M = 0.25 \\times 160 = 40\\text{ (g)}"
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
		title: "Su roi tu do va cach do do sau gieng bang dong ho bam giay",
		realWorldHook: {
			phenomenonQuestion: "Lam sao do do sau cua mot hang dong hay gieng sau khi ban chi co mot vien da va dien thoai bam gio?",
			explanationMarkdown: "Khi tha vien da roi tu do, gia toc trong truong g tang van toc cua vien da deu dan theo thoi gian. Chi can dem so giay tu luc tha den khi vien da cham day, cong thuc roi tu do cho biet chinh xac do sau."
		},
		analogyBlock: {
			title: "Gia toc g giong nhu xe tay ga tang toc deu moi giay them 9.8 m/s",
			bodyMarkdown: "Giay dau tien vien da di cham. Moi giay troi qua, Trai Dat keo vien da nhanh them 9.8 m/s. Vi van toc tang dan nen quang duong roi tang theo binh phuong thoi gian t^2."
		},
		backwardTree: {
			goalNodeId: BackwardNodeId.makeUnsafe("goal-depth"),
			nodes: [
				{
					_tag: "GoalNode",
					nodeId: BackwardNodeId.makeUnsafe("goal-depth"),
					targetSymbol: "h",
					promptQuestion: "De tim do sau h cua gieng khi biet thoi gian roi t, ta dung he thuc nao?",
					correctRuleNodeId: BackwardNodeId.makeUnsafe("rule-free-fall-height"),
					distractorRuleNodeIds: [BackwardNodeId.makeUnsafe("rule-uniform-motion")]
				},
				{
					_tag: "FormulaOrRuleNode",
					nodeId: BackwardNodeId.makeUnsafe("rule-free-fall-height"),
					formulaLatex: "h = \\frac{1}{2} g t^2",
					explanation: "Quang duong roi tu do khong van toc dau phu thuoc vao gia toc g va binh phuong thoi gian t.",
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
					explanation: "Quang duong chuyen dong thang deu.",
					requiredNodeIds: [],
					distractorHint: "Vien da roi nhanh dan deu duoi tac dung cua trong luc chu khong di voi van toc khong doi."
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-g"),
					factLabel: "Gia toc roi tu do g = 9.8 m/s^2",
					valueText: "9.8 m/s^2"
				},
				{
					_tag: "GivenFactNode",
					nodeId: BackwardNodeId.makeUnsafe("given-time"),
					factLabel: "Thoi gian vien da cham day t = 3 s",
					valueText: "3 s"
				}
			]
		},
		forwardExecution: {
			steps: [
				{
					stepNumber: 1,
					description: "Xac dinh cac dai luong da cho trong bai toan roi tu do.",
					latexExpression: "g = 9.8\\text{ m/s}^2, \\quad t = 3\\text{ s}"
				},
				{
					stepNumber: 2,
					description: "Thay so vao cong thuc quang duong roi tu do.",
					latexExpression: "h = \\frac{1}{2} \\times 9.8 \\times 3^2 = 44.1\\text{ (m)}"
				}
			],
			finalAnswerText: "44.1 m"
		}
	})
]
