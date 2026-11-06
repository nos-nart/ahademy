# Ahademy Canonical Domain & Loop Notes

## Core Product Goal
Ahademy helps Vietnamese high school STEM students deeply understand problem-solving rather than memorizing formulas. Every topic (`ConceptPack`) teaches intuition (`ELI5`, `Analogy`, `Real-World Hook`), problem archetypes (`ProblemType`) with recognition signals, multiple solution methods (`SolutionMethod`), backward-chaining reasoning (`BackwardTree`), and a 3-tier progressive practice ladder (`basic`, `intermediate`, `advanced`).

## Decisions & Preferences
- **Active Intuition Over Passive Reading:** Students must actively test method recognition ("Which method fits this signal?") and spot common misconception traps (`distractorRuleNodeIds` + `distractorHint`) before or alongside reading multi-method worked solutions.
- **Counterfactual Transfer Verification ("What-If Twist"):** Solving for a number is not enough to prove conceptual mastery. After solving a practice exercise, students unlock a 1-click "What-If Twist" counterfactual check that modifies one condition or asks how the strategy shifts.
- **Unified Mistake-to-Mastery Repair Loop:** Mistakes across practice exercises, intermediate checkpoints, misconception traps, and mock exams (`ExamSimulator`) all feed one shared `StudentMistakeQueue` in `@ahademy/domain`.
- **Decision-Ready Weakness Brief:** Both `/learn` (`ConceptReader`) and `/progress` (`StudentProgressDashboard`) surface a concise Mistake Repair Brief linking every missed step directly back to the exact `ConceptId`, `ProblemType`, and repair hint.
- **Academic Identity & Two-Stage Teacher Verification:** Students set their grade track (`Lớp 10`, `Lớp 11`, `Lớp 12`, `Ôn thi ĐH`), school name, and focus STEM subjects in `/settings`, which personalizes their profile and forum badge. Teachers submit verification requests (`teacherVerificationStatus: "pending"`) with school affiliation, teaching subjects, and credential note; only after Admin approval in `/admin` (`ReviewTeacherVerificationRpc`) does an educator receive the `Giáo viên xác thực ✓` (`"verified"`) badge and official endorsement authority.
- **Two-Stage Anti-Farming XP & Achievement Economy:** XP scales with cognitive depth in `/learn` and `/exam` (`+15/+25/+40 XP` across `basic`/`intermediate`/`advanced` tiers, `+20 XP` for Counterfactual What-If Twists, `+30 XP` for Mistake Repair, `+40 XP` base + accuracy bonus for Mock Exams) and separates Action XP from Validation XP in `/community` so peer Helpful votes (`+20 XP`), Analogy approvals (`+75 XP`), and Verified Teacher endorsements (`+50 XP`) drive progression through 5 named STEM levels (`Lv.1` to `Lv.5`) and 7 milestone badges.

## Active Workflows
- [Student Mistake Repair & Deep Understanding Loop](workflows/student-mistake-repair-loop.md)
- [Student & Teacher Identity, Verification, and XP Gamification](workflows/student-teacher-identity-and-gamification.md)
