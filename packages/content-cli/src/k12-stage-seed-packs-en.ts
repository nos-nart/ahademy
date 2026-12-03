import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	diversifyConceptPackOptions,
	QuestionId
} from "@ahademy/domain"

const RAW_PRIMARY_AND_MIDDLE_SEED_PACKS_EN: ReadonlyArray<ConceptPack> = [
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("math-5-sum-ratio-bar-model"),
		version: 1,
		locale: "en",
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
		locale: "en",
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
		locale: "en",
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
		locale: "en",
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
