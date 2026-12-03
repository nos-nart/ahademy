import {
	BackwardNodeId,
	ConceptId,
	ConceptPack,
	diversifyConceptPackOptions,
	QuestionId
} from "@ahademy/domain"
import { PRIMARY_AND_MIDDLE_SEED_PACKS_EN } from "./k12-stage-seed-packs-en"

const RAW_HIGH_SCHOOL_SEED_PACKS_EN: ReadonlyArray<ConceptPack> = [
	ConceptPack.makeUnsafe({
		conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
		version: 1,
		locale: "en",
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
						checkpointSteps: [
							{
								stepId: "mol-step-1",
								promptMarkdown:
									"What is the molar mass $M$ of $\\text{Al}_2\\text{O}_3$?",
								options: [
									"$102\\text{ g/mol}$",
									"$43\\text{ g/mol}$",
									"$86\\text{ g/mol}$",
									"$150\\text{ g/mol}$"
								],
								correctOptionIndex: 0,
								explanationMarkdown:
									"$\\text{Al}_2\\text{O}_3$ has 2 Al atoms ($2 \\times 27 = 54$) and 3 O atoms ($3 \\times 16 = 48$), totaling $102\\text{ g/mol}$."
							}
						],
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
		locale: "en",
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
		locale: "en",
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
		locale: "en",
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
		locale: "en",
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
		locale: "en",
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
						checkpointSteps: [
							{
								stepId: "chk-le-chat-1",
								promptMarkdown:
									"Since $\\Delta_r H^\\circ_{298} = -198\\text{ kJ} < 0$, what type of reaction is the forward direction?",
								options: [
									"Exothermic reaction",
									"Endothermic reaction",
									"Athermic reaction",
									"Decomposition reaction"
								],
								correctOptionIndex: 0,
								explanationMarkdown:
									"A negative enthalpy change ($\\Delta_r H^\\circ_{298} < 0$) means the forward reaction releases heat (exothermic)."
							}
						],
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
						checkpointSteps: [
							{
								stepId: "chk-kc-nh3",
								promptMarkdown:
									"What is the correct equilibrium constant expression $K_c$ for synthesizing $\\text{NH}_3$?",
								options: [
									"$K_c = \\frac{[\\text{NH}_3]^2}{[\\text{N}_2][\\text{H}_2]^3}$",
									"$K_c = \\frac{[\\text{NH}_3]}{[\\text{N}_2][\\text{H}_2]}$",
									"$K_c = \\frac{[\\text{N}_2][\\text{H}_2]^3}{[\\text{NH}_3]^2}$",
									"$K_c = \\frac{2[\\text{NH}_3]}{[\\text{N}_2] + 3[\\text{H}_2]}$"
								],
								correctOptionIndex: 0,
								explanationMarkdown:
									"Place product $[\\text{NH}_3]^2$ in the numerator and reactants $[\\text{N}_2]^1[\\text{H}_2]^3$ in the denominator."
							}
						],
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
