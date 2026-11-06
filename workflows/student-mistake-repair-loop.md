# Workflow: Student Mistake Repair & Deep Understanding Loop

## Trigger
- **Event-driven during study (`/learn`):** Triggered whenever a student interacts with a `ConceptPack` in `ConceptReader` (testing the Active Method-Recognition & Misconception Trap check, answering a `PracticeCheckpointStep`, checking a `PracticeExercise`, or completing the "What-If Twist" counterfactual check).
- **Event-driven after assessment (`/exam`):** Triggered whenever a student finalizes a mock exam submission in `ExamSimulator`.

## System Work (Deterministic Domain Loop)
1. **Synthesize Active Intuition Checks (`deriveMethodRecognitionAndTrapCheck`):**
   - Extracts a fast Method-Recognition prompt from `ProblemType.methods` (`whenToUse` signal matching) and a Common Misconception Trap comparison from `BackwardTree` (`correctRuleNodeId` vs `distractorRuleNodeIds` + `distractorHint`).
2. **Track Attempt Outcomes (`recordConceptAttemptOutcome`):**
   - When a student misses a misconception trap, intermediate checkpoint, practice exercise, or mock-exam question:
     - Increments `attemptsCount` on the corresponding `ConceptMasteryRecord` and records `lastFailedNodeId`.
     - Upserts a deterministic `StudentMistakeItem` (`status: "needs_repair"`, incremented `failureCount`, `repairHintMarkdown`) into `mistakeQueue`.
   - When a student solves the practice exercise (or explicitly completes the repair drill):
     - Increments `correctCount` on `ConceptMasteryRecord`.
     - Transitions matching `StudentMistakeItem` entries for that target to `status: "repaired"`.
3. **Compile Decision-Ready Weakness Brief (`buildWeaknessRepairBrief`):**
   - Aggregates `pendingRepairCount`, `repairedCount`, priority mistakes sorted by `failureCount` descending, and a single `recommendedNextAction` pointing to the highest-priority `ConceptId` and `ProblemType`.

## Push-Right Checkpoint (Student Verification Gate)
- **Counterfactual "What-If Twist" Check (`resolveExerciseCounterfactualTwist`):**
  - Unlocks immediately after a student answers a `PracticeExercise` correctly.
  - Verifies conceptual transfer in 10 seconds by asking how the equilibrium, conservation law, or optimal solution method changes when a boundary condition twists.

## Brief Output
- **In-Lesson Repair Banner (`data-slot="topic-mistake-repair-banner"`):** Displayed inside `ConceptReader` when the active topic has pending mistakes, with a 1-click action to mark repaired after reviewing the hint.
- **Progress Dashboard Weakness Brief (`data-slot="mistake-repair-brief-card"`):** Displayed in `StudentProgressDashboard` (`/progress`) with each pending mistake's source badge, repair hint, failure count, and a 1-click **"Ôn lại & Sửa lỗi ngay"** button that jumps directly to that topic in `/learn`.
