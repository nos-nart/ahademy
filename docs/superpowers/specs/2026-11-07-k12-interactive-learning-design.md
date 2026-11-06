# K-12 Primary & Secondary Stage-Adaptive Interactive Learning Design Spec

## 1. Goal & Problem Statement

Ahademy's domain schema (`packages/domain/src/curriculum.ts`) defines four `EducationStage` literals (`"primary"`, `"middle"`, `"high_school"`, `"university"`) and seven `Subject` literals (including `"natural_science"` for Vietnam's GDPT 2018 THCS curriculum). However, 100% of existing seed packs and the `ConceptReader` + `BackwardStepperDrill` experience target High School (`"high_school"`) using symbolic LaTeX equations.

Primary school students (`"primary"`, Grades 4-5 preparing for Grade 6 CLC / Magnet entrance exams) and Secondary school students (`"middle"`, Grades 8-9 studying integrated Natural Science KHTN and preparing for Grade 10 entrance exams) require Concrete-Pictorial-Abstract (CPA) progression and Brilliant-style active manipulation ("Predict -> Manipulate -> Deduce") rather than passive formula reading.

## 2. Product Strategy & K-12 Persona Matrix

| Stage | Target Wedge | Learner Cognitive Mode | Economic Buyer & Goal | Interactive Primitive Focus |
| --- | --- | --- | --- | --- |
| `primary` (Tiểu học, Grades 4-5) | Grade 6 CLC / Magnet Entrance (*Amsterdam, Cầu Giấy, Nguyễn Tất Thành, Trần Đại Nghĩa*) | Concrete -> Pictorial (*Sơ đồ đoạn thẳng*, unit parts, phenomenon classification) | Parent seeking 15-minute self-directed daily quests and clear mastery visibility | `BarModelManipulative`, `LogicTileSorterManipulative` |
| `middle` (THCS, Grades 8-9) | Integrated Natural Science (`natural_science` KHTN) & Grade 10 Entrance Exam (*Thi vào 10*) | Pictorial -> Symbolic Bridge (physical parameter sandboxes and algebraic balance scales) | Parent + Student optimizing Grade 10 admission outcomes | `ParameterSandboxManipulative`, `BalanceScaleManipulative` |
| `high_school` (THPT, Grades 10-12) | 2025 MOET THPT National Exam | Symbolic -> Multi-Method Speed & Conservation Laws | Student + Parent targeting university admission | All 4 primitives + multi-method backward trees |

## 3. Domain Architecture (`@ahademy/domain`)

### 3.1 Stage Metadata & Concrete-Pictorial-Abstract (CPA) Nodes

In `packages/domain/src/curriculum.ts`:
- `NodeRepresentationMode = Schema.Literals(["concrete_visual", "pictorial_bar", "symbolic_formula"])`
- Extend `FormulaOrRuleNode` with optional `representationMode?: NodeRepresentationMode` and optional `visualCueText?: string` so Primary and Secondary backward trees can present visual bar/diagram cues alongside or in place of abstract symbolic formulas.
- Export `STAGE_VI_LABELS` and `STAGE_EN_LABELS` for `"primary"`, `"middle"`, `"high_school"`, and `"university"`.

### 3.2 `InteractiveLabBlock` Discriminated Union & `InteractiveLabMachine`

In `packages/domain/src/interactive-lab.ts`:
- Every `InteractiveLabBlock` shares a 3-phase pedagogical contract managed by `InteractiveLabMachine` (`@typeonce/effect-machine`):
  1. `Predicting`: Student selects an answer to `prediction: InteractivePredictionPrompt` (`questionMarkdown`, 3 `options`, `correctOptionIndex`, `explanationMarkdown`). Submitting reveals immediate explanation feedback and unlocks the `AdvanceToManipulation` transition.
  2. `Manipulating`: Student interacts with one of four schema-driven manipulatives until its goal condition (`isGoalReached`) is satisfied.
  3. `Synthesizing`: Once `EvaluateManipulation({ isGoalReached: true })` fires, the machine transitions to `Synthesizing` and reveals `deductionTakeawayMarkdown`, bridging directly into `BackwardStepperDrill`.
- The four union members of `InteractiveLabBlock` are:
  1. `BarModelManipulative`: Segmented visual bars where learners adjust unit parts (`partsCount`) for each row to match `targetPartsCount` and observe the live unit value from `totalValue`.
  2. `BalanceScaleManipulative`: Two-pan algebraic/conservation balance where learners adjust the right-pan weight by `stepWeight` until it balances `leftUnknownCount * unknownWeightValue + leftConstantWeight` (`targetRightWeight`).
  3. `ParameterSandboxManipulative`: Interactive variable slider (`minValue`, `maxValue`, `stepValue`, `initialValue`, `targetValue`, `multiplier`) where learners tune a physical or mathematical parameter to reach a target output reading.
  4. `LogicTileSorterManipulative`: Phenomenon/concept classification lab where learners sort every `LogicTileItem` into its `correctBucketId`.
- Exhaustive branching helper `matchInteractiveLab(lab, matcher)` mirrors `matchExamQuestion`.

## 4. Bilingual Curriculum Seed Packs (`@ahademy/content-cli`)

In `packages/content-cli/src/k12-stage-seed-packs.ts` and `k12-stage-seed-packs-en.ts`:
1. `math-5-sum-ratio-bar-model` (`stage: "primary"`, `gradeOrTrack: "grade_5"`, `subject: "math"`): Sum-Ratio word problems (*Bài toán Tổng - Tỉ bằng Sơ đồ đoạn thẳng*) with `BarModelManipulative`, `"pictorial_bar"` backward tree nodes, 2 methods, and 3-tier practice exercises (`basic`, `intermediate`, `advanced`).
2. `sci-5-circuit-conductors` (`stage: "primary"`, `gradeOrTrack: "grade_5"`, `subject: "natural_science"`): Simple electric circuits and conductors vs insulators (*Mạch điện đơn giản: Vật dẫn điện và Vật cách điện*) with `LogicTileSorterManipulative`, `"concrete_visual"` backward tree nodes, 2 methods, and 3-tier practice exercises.
3. `khtn-8-archimedes-buoyancy` (`stage: "middle"`, `gradeOrTrack: "grade_8"`, `subject: "natural_science"`): Density and Archimedes buoyancy force (*Khối lượng riêng và Lực đẩy Archimedes*) with `ParameterSandboxManipulative`, `"pictorial_bar"` / `"symbolic_formula"` bridge nodes, 2 methods, and 3-tier practice exercises.
4. `math-9-vieta-entrance10` (`stage: "middle"`, `gradeOrTrack: "grade_9"`, `subject: "math"`): Symmetric Viète expressions for Grade 10 Entrance (*Hệ thức Viète và Bài toán tham số thi vào lớp 10*) with `BalanceScaleManipulative`, 2 methods, and 3-tier practice exercises.
5. Enhance `chem-10-mol-mass` (`stage: "high_school"`) with a `BalanceScaleManipulative` molar packet lab.

All seed packs must pass `validateBilingualSeedPacks` with full Vietnamese diacritics and 1:1 English structural parity.

## 5. Web UI & Stage-Adaptive Experience (`apps/web`)

1. **`InteractiveLabDrill.tsx`**:
   - Accepts `resetKey: string` and `lab: InteractiveLabBlock`.
   - Uses `createMachineContext` + `AtomMachine.make(InteractiveLabMachine, lab)` and resets local manipulation state whenever `resetKey` changes.
   - Renders the 3-step phase badge (`Predict -> Manipulate -> Deduce`), the prediction quiz, the interactive manipulative via `matchInteractiveLab`, and the unlocked deduction takeaway card.
2. **`BackwardStepperDrill.tsx`**:
   - Displays CPA representation badges (`Sơ đồ đoạn thẳng` / `Trực quan` / `Công thức`) and `visualCueText` on candidate rules.
3. **`ConceptReader.tsx`**:
   - Displays a stage-adaptive pedagogy header badge and, for `stage === "primary"`, a 15-Minute Quest & Parent Mastery Summary banner (`data-slot="primary-quest-banner"`).
   - Renders `<InteractiveLabDrill resetKey={`${resetKey}-${pack.conceptId}`} lab={pack.interactiveLab} />` when `pack.interactiveLab` is defined.
4. **`AhademyAppShell.tsx`**:
   - Adds a stage filter bar (`data-slot="learn-stage-filter"`) allowing learners and parents to filter the Learn catalog by `"all" | "primary" | "middle" | "high_school"`.

## 6. Testing & Verification Strategy

- **Unit & State Machine Tests (`packages/domain/test/interactive-lab.test.ts`)**: Verify `InteractiveLabMachine` transitions (`Predicting` -> `Manipulating` -> `Synthesizing`), `matchInteractiveLab` exhaustiveness, and `ConceptPack` schema decoding with `interactiveLab` and `representationMode`.
- **Bilingual Parity Tests (`packages/content-cli/test/validate-packs.test.ts`)**: Verify all `primary`, `middle`, and `high_school` packs pass `validateBilingualSeedPacks` and include `interactiveLab` Parity checks.
- **Component & Integration Tests (`apps/web/test/AhademyAppShell.test.tsx`)**: Verify stage filtering (`primary`, `middle`, `high_school`), `InteractiveLabDrill` Predict -> Manipulate -> Deduce interaction flow, Primary 15-minute quest parent banner, and CPA badges in `BackwardStepperDrill`.
