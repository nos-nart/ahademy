# Student & Teacher Identity, Verification, and XP Gamification Design Spec

## 1. Problem & Goal
Ahademy needs a rich academic identity system for students and educators, a two-stage anti-farming XP and achievement badge economy across learning, exams, and community Q&A, and an admin-gated teacher verification workflow so students can distinguish verified educators (`Giáo viên xác thực ✓`) from unverified accounts.

## 2. Domain Model (`@ahademy/domain`)

### 2.1 Academic Profile & Teacher Verification (`packages/domain/src/user-profile.ts` / `learning-loop.ts`)
- `AccountRole = Schema.Literals(["student", "teacher", "admin"])`
- `StudentGradeTrack = Schema.Literals(["grade_10", "grade_11", "grade_12", "university_prep"])`
- `TeacherVerificationStatus = Schema.Literals(["none", "pending", "verified", "rejected"])`
- `UserAcademicProfile = Schema.Struct({ userId, displayName, email, accountRole, gradeOrTrack, schoolName, focusSubjects, teacherVerificationStatus, verificationCredentialNote, verifiedByAdminId, verifiedAtEpochMs, rejectionReason })`
- `TeacherVerificationRequestRecord = Schema.Struct({ userId, displayName, email, schoolName, focusSubjects, credentialNote, status: TeacherVerificationStatus, submittedAtEpochMs, reviewedByAdminId, reviewedAtEpochMs, reviewNote })`

### 2.2 Two-Stage Anti-Farming XP & Achievement Economy
- `XpActivityCounterState = Schema.Struct({ completedBackwardTreeConceptIds, passedMethodRecognitionConceptIds, solvedBasicExerciseIds, solvedIntermediateExerciseIds, solvedAdvancedExerciseIds, passedWhatIfTwistIds, repairedMistakeIds, completedMockExamScores, submittedExamProposalIds, examProposalPeerVotes, askedQuestionConceptIds, repliedThreadIds, backwardHintReplyCount, helpfulVotesReceived, teacherEndorsementsReceived, submittedAnalogyCount, analogyUpvotesReceived, approvedAnalogyCount, approvedContentContributionCount })`
- **XP Calculation Rules (`computeStudentGamificationState`):**
  1. **Self-Study & Mistake Repair (`/learn` & `/progress`):**
     - Unique Backward-Chaining Goal Tree completed: `+15 XP` each
     - Unique Pre-Solve Method Recognition passed on first try: `+10 XP` each
     - Unique Tier 1 (`basic`) exercise solved: `+15 XP` each
     - Unique Tier 2 (`intermediate`) exercise solved: `+25 XP` each
     - Unique Tier 3 (`advanced`) exercise solved: `+40 XP` each
     - Unique Counterfactual What-If Twist passed: `+20 XP` each
     - Unique Mistake repaired from the Active Queue: `+30 XP` each
  2. **Mock Exams & Crowdsourced Answer Keys (`/exam`):**
     - Completed Timed Mock Exam (where `answeredRatio >= 0.5`): `+40 XP` base + `Math.min(60, Math.round(scoreOutOf10 * 6))` accuracy bonus on first scored submission per exam ID
     - Answer Key Proposal with non-empty explanation: `+15 XP` per unique proposal ID
     - Peer Agreement Vote on Exam Proposal: `+10 XP` per vote
  3. **Community Questions, Comments, Answers & Analogies (`/community` & `/contribute`):**
     - Question thread posted (meaningful body, 1 per concept pack): `+5 XP`
     - First reply in a thread (`repliedThreadIds`): `+5 XP`
     - Backward-Chaining Hint reply (`backwardHintReplyCount`): `+15 XP`
     - Helpful vote received on a reply (`helpfulVotesReceived`): `+20 XP` per vote
     - Verified Teacher Endorsement on a reply or exam explanation (`teacherEndorsementsReceived`): `+50 XP` per endorsement
     - Real-life ELI5 Analogy submitted (`submittedAnalogyCount`): `+15 XP`
     - Upvote received on an Analogy (`analogyUpvotesReceived`): `+15 XP` per vote
     - Analogy approved into Concept Pack (`approvedAnalogyCount`): `+75 XP` bonus
     - Approved Lesson Method or Exam Contribution (`approvedContentContributionCount`): `+100 XP`
- **Named STEM Level Progression (`StudentLevelRank`):**
  - `Lv.1` (`0 - 99 XP`): `Tân binh STEM` (`STEM Rookie`)
  - `Lv.2` (`100 - 249 XP`): `Thợ săn Công thức` (`Formula Hunter`)
  - `Lv.3` (`250 - 499 XP`): `Bậc thầy Suy luận ngược` (`Backward-Chaining Adept`)
  - `Lv.4` (`500 - 999 XP`): `Chuyên gia Đa phương pháp` (`Multi-Method Specialist`)
  - `Lv.5` (`1000+ XP`): `Học giả Mở đường` (`Pathfinding Scholar`)
- **7 Milestone Achievement Badges (`AchievementBadgeId`):**
  1. `backward-chain-initiate` (`Thông suốt Suy luận ngược` / `Backward-Chain Initiate`): Completed >= 1 Backward Tree and >= 1 Practice Exercise.
  2. `counterfactual-thinker` (`Tư duy Phản biện What-If` / `Counterfactual What-If Thinker`): Passed >= 3 Counterfactual What-If Twists.
  3. `mistake-repair-champion` (`Thợ săn Lỗ hổng` / `Mistake Repair Champion`): Repaired >= 1 mistake from the Mistake Repair Queue.
  4. `mock-exam-finisher` (`Chiến binh Phòng thi` / `Mock Exam Finisher`): Completed a Mock Exam with score `>= 7.0 / 10`.
  5. `backward-hint-mentor` (`Người dẫn đường Suy luận` / `Backward-Hint Mentor`): Posted >= 1 Backward-Chaining Hint in `/community` and received >= 1 Helpful vote.
  6. `approved-analogy-author` (`Kiến trúc sư Trực giác` / `Approved Analogy Author`): Authored >= 1 approved ELI5 analogy or received a Verified Teacher endorsement.
  7. `verified-teacher` (`Giáo viên Xác thực ✓` / `Verified Educator ✓`): `accountRole === "teacher"` and `teacherVerificationStatus === "verified"`.

### 2.3 Admin & Community RPC Extensions (`packages/domain/src/rpc/admin-rpcs.ts`)
- `RequestTeacherVerificationRpc`: Submits or updates a teacher verification request (`pending`).
- `ReviewTeacherVerificationRpc`: Admin approves (`verified`) or rejects (`rejected`) a teacher verification request.
- `ListTeacherVerificationRequestsRpc`: Lists pending/reviewed teacher verification requests for `/admin`.

## 3. Database Schema (`@ahademy/database`)
- Extend `users` table in `packages/database/src/schema.ts` with `gradeOrTrack`, `schoolName`, `focusSubjectsJson`, `teacherVerificationStatus`, `verificationCredentialNote`, `verifiedByAdminId`, and `verifiedAt`.

## 4. Web State & UI Integration (`@ahademy/web`)
1. **Profile & Teacher Verification in `/settings` (`UserSettingsScreen` in `AhademyAppShell.tsx`):**
   - Student & Teacher Academic Profile editor (`displayName`, `gradeOrTrack`, `schoolName`, `focusSubjects`) with live Identity Badge preview (`Lv.X`, school, grade/verified status).
   - Teacher Verification Application card (`Đăng ký Xác thực Giáo viên`) with credential note input and live status badge (`Chờ Quản trị viên duyệt` / `Đã xác thực Giáo viên ✓` / `Bị từ chối`).
2. **Gamification Showcase in `/progress` (`StudentProgressDashboard.tsx`):**
   - Displays Academic Identity header, Level Rank card (`Lv.1` - `Lv.5`), XP progress bar to next level, XP Breakdown across Self-Study / Exam / Community, and the 7 Achievement Badges grid (unlocked vs locked with progress hints).
3. **Identity Pills & Verified Teacher Endorsement in `/community` (`CommunityForum.tsx`):**
   - Renders author identity pills (`[Lớp 12 • THPT Chuyên... • Lv.3]` for students, `[✓ Giáo viên Vật lí • THPT...]` for verified teachers) on threads and replies, plus a Verified Teacher Endorse button (`+50 XP`) and Backward-Chaining Hint XP indicator.
4. **Teacher Verification Queue in `/admin` (`AdminModerationView` in `AhademyAppShell.tsx`):**
   - Dedicated moderation card listing teacher verification requests with `Duyệt cấp tích xanh Giáo viên` (`Approve`) and `Từ chối` (`Reject`) buttons wired to atoms and RPCs.
