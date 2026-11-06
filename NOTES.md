# Ahademy Canonical Domain & Loop Notes

## Core Product Goal
Ahademy helps Vietnamese high school STEM students deeply understand problem-solving rather than memorizing formulas. Every topic (`ConceptPack`) teaches intuition (`ELI5`, `Analogy`, `Real-World Hook`), problem archetypes (`ProblemType`) with recognition signals, multiple solution methods (`SolutionMethod`), backward-chaining reasoning (`BackwardTree`), and a 3-tier progressive practice ladder (`basic`, `intermediate`, `advanced`).

## Decisions & Preferences
- **Active Intuition Over Passive Reading:** Students must actively test method recognition ("Which method fits this signal?") and spot common misconception traps (`distractorRuleNodeIds` + `distractorHint`) before or alongside reading multi-method worked solutions.
- **Counterfactual Transfer Verification ("What-If Twist"):** Solving for a number is not enough to prove conceptual mastery. After solving a practice exercise, students unlock a 1-click "What-If Twist" counterfactual check that modifies one condition or asks how the strategy shifts.
- **Unified Mistake-to-Mastery Repair Loop:** Mistakes across practice exercises, intermediate checkpoints, misconception traps, and mock exams (`ExamSimulator`) all feed one shared `StudentMistakeQueue` in `@ahademy/domain`.
- **Decision-Ready Weakness Brief:** Both `/learn` (`ConceptReader`) and `/progress` (`StudentProgressDashboard`) surface a concise Mistake Repair Brief linking every missed step directly back to the exact `ConceptId`, `ProblemType`, and repair hint.

## Active Workflows
- [Student Mistake Repair & Deep Understanding Loop](workflows/student-mistake-repair-loop.md)
