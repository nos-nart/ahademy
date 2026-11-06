# Active Intuition, Counterfactual What-If Twists, and Unified Mistake-Repair Loop Design

## 1. Problem Statement
Ahademy's `/learn` experience gives students top-first intuition (`ELI5`, `Analogy`, `Real-World Hook`), problem archetypes (`ProblemType`), multi-method comparisons (`SolutionMethod`), backward-chaining trees (`BackwardStepperDrill`), and a 3-tier practice ladder (`basic`, `intermediate`, `advanced`). However, three pedagogical gaps limit how effectively students understand and retain material:
1. **Passive Intuition & Method Reading:** Students read `whenToUse` notes and formulas passively without testing whether they can match a problem signal to the fastest method or spot a classic misconception trap before calculating.
2. **No Transfer Verification After Solving:** Getting a numerical or multiple-choice answer right does not verify whether the student understood *why* the method works when a problem condition changes.
3. **Isolated Mistakes Across Practice and Exams:** Wrong answers in `ConceptReader` or `ExamSimulator` do not feed into `studentProgressAtom` or `StudentProgressDashboard`, leaving `/progress` disconnected from daily study.

## 2. Chosen Design Architecture
We combine three tightly integrated mechanisms grounded in `@ahademy/domain`:

### 2.1 Active Method-Recognition & Misconception Trap Micro-Drill
- **Domain Model (`packages/domain/src/learning-loop.ts`):**
  - `MethodRecognitionCheck`: Given a `ProblemType` with $\ge 2$ `SolutionMethod`s, prompts the student with a target method's `whenToUse` signal and asks which `SolutionMethod` is optimal.
  - `MisconceptionTrapCheck`: Given the active `BackwardTree`, pairs the root `GoalNode`'s `correctRuleNodeId` (`FormulaOrRuleNode`) against its primary `distractorRuleNodeIds` node (`FormulaOrRuleNode` + `distractorHint`) in a 2-option "Correct Principle vs Common Trap" check.
  - Pure function `deriveMethodRecognitionAndTrapCheck(pack: ConceptPack, problemType?: ProblemType, methodIndex?: number)` deterministically builds both micro-drills from any valid `ConceptPack` without requiring manual schema migration.
- **UI (`ConceptReader.tsx`):**
  - Renders `data-slot="active-intuition-check-card"` inside the problem-solving workspace with interactive buttons for both **Method Signal Match** (`data-slot="method-recognition-drill"`) and **Misconception Trap Spotter** (`data-slot="misconception-trap-drill"`).
  - Picking a trap formula reveals the `distractorHint` explanation and logs a `"misconception_trap"` mistake into the student's repair queue.

### 2.2 Counterfactual "What-If Twist" Verification
- **Domain Model (`packages/domain/src/curriculum.ts` & `packages/domain/src/learning-loop.ts`):**
  - `CounterfactualTwist`:
    ```ts
    export const CounterfactualTwist = Schema.Struct({
      promptMarkdown: Schema.String,
      options: Schema.Tuple([Schema.String, Schema.String, Schema.String]),
      correctOptionIndex: Schema.Literals([0, 1, 2]),
      explanationMarkdown: Schema.String
    })
    ```
  - Optional field `whatIfTwist: Schema.optional(CounterfactualTwist)` on `PracticeExercise`.
  - Pure helper `resolveExerciseCounterfactualTwist(exercise: PracticeExercise, problemType: ProblemType | undefined, locale: "vi" | "en"): CounterfactualTwist` returns `exercise.whatIfTwist` when authored or synthesizes a concept-specific counterfactual check from the exercise's multi-method comparison notes so every exercise has a twist check.
- **UI (`ConceptReader.tsx`):**
  - When `checkedExercises[exercise.exerciseId]?.isCorrect === true`, renders `data-slot="practice-what-if-twist-card"` right below the verification feedback so the student can test counterfactual understanding in 1 click.

### 2.3 Unified Student Mistake Queue & Weakness Repair Brief
- **Domain Model (`packages/domain/src/learning-loop.ts`):**
  - `StudentMistakeSource = Schema.Literals(["practice_exercise", "checkpoint_step", "misconception_trap", "backward_stepper", "mock_exam"])`
  - `StudentMistakeItem`: tracks `mistakeId`, `conceptId`, `conceptTitle`, `subject`, `problemTypeId`, `problemTypeTitle`, `exerciseId`, `failedNodeId`, `source`, `promptSummary`, `repairHintMarkdown`, `failureCount`, `status` (`"needs_repair" | "repaired"`), `lastFailedAtEpochMs`, and `repairedAtEpochMs`.
  - `StudentLearningLoopState`: bundles `summary: StudentProgressSummary`, `mastery: ReadonlyArray<ConceptMasteryRecord>`, `leaderboard: ReadonlyArray<LeaderboardEntry>`, and `mistakeQueue: ReadonlyArray<StudentMistakeItem>`.
  - Pure transition functions:
    - `recordConceptAttemptOutcome(state, event)` updates mastery counts, recomputes `StudentProgressSummary`, and adds/repairs `StudentMistakeItem` entries.
    - `recordMockExamAttemptOutcome(state, exam, answers, catalog, submittedAtEpochMs)` scores a submitted `MockExam`, updates `completedExamCount` and `averageScore`, updates `ConceptMasteryRecord` for each question with a `conceptId`, and queues missed questions into `mistakeQueue`.
    - `markMistakeRepaired(state, mistakeId, repairedAtEpochMs)` marks a queued mistake as `"repaired"` and refreshes `needsReviewConceptIds`.
    - `buildWeaknessRepairBrief(state)` produces a decision-ready brief (`pendingRepairCount`, `repairedCount`, `priorityMistakes`, `recommendedNextAction`).
- **State & UI Integration (`ahademy-atoms.ts`, `ConceptReader.tsx`, `ExamSimulator.tsx`, `StudentProgressDashboard.tsx`, `AhademyAppShell.tsx`):**
  - `studentProgressAtom` is backed by `STUDENT_PROGRESS_STORAGE_KEY` (`"ahademy:student-progress:v1"`) and exposes `mistakeQueue` on `StudentProgressViewData`.
  - `ConceptReader` automatically records wrong/right exercise checks and misconception trap errors into `studentProgressAtom` (when rendered inside `AhademyAtomRegistryProvider`) and displays `data-slot="topic-mistake-repair-banner"` when the active concept has pending mistakes.
  - `ExamSimulator` calls `recordSubmittedExamInProgressAtoms` on exam submission so mock exam results and missed concept questions immediately populate `/progress`.
  - `StudentProgressDashboard` renders `data-slot="mistake-repair-brief-card"` with priority mistakes, repair hints, a **"Đánh dấu đã hiểu"** button (`data-slot="mark-mistake-repaired-btn"`), and an **"Ôn lại chuyên đề"** button (`data-slot="open-mistake-repair-lesson-btn"`) that jumps directly to that concept in `/learn`.
