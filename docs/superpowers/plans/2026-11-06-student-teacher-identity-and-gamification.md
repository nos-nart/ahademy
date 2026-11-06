# Student & Teacher Identity, Verification, and XP Gamification Implementation Plan

> **For agentic workers:** Follow `test-driven-development` and `principle-sequence-verifiable-units` to implement each unit with failing tests first, minimal passing implementation second, and full verification at each boundary.

**Goal:** Build student & teacher academic profiles (`gradeOrTrack`, `schoolName`, `focusSubjects`), the two-stage anti-farming XP + 5-Level + 7-Badge gamification engine, and the Admin-verified Teacher workflow (`RequestTeacherVerificationRpc` / `ReviewTeacherVerificationRpc`) across `@ahademy/domain`, `@ahademy/database`, `@ahademy/server`, and `@ahademy/web`.

---

### Task 1: Domain Model for Academic Profile, Teacher Verification, and Two-Stage XP Gamification (`@ahademy/domain` & `@ahademy/database`)

**Files:**
- Modify: `packages/database/src/schema.ts`
- Modify: `packages/domain/src/learning-loop.ts`
- Modify: `packages/domain/src/rpc/admin-rpcs.ts`
- Test: `packages/domain/test/learning-loop.test.ts`

**Steps:**
1. Write failing tests in `packages/domain/test/learning-loop.test.ts` covering:
   - `UserAcademicProfile` defaults and grade-to-curriculum label formatting (`Lớp 10`, `Lớp 11`, `Lớp 12`, `Ôn thi ĐH`).
   - Two-stage anti-farming XP calculation (`computeStudentGamificationState`) across self-study (`basic` +15, `intermediate` +25, `advanced` +40, backward tree +15, method recognition +10, What-If Twist +20, mistake repair +30), mock exams (blank exam `<50%` answered gives `0 XP`; valid exam gives `+40 XP` base + accuracy bonus up to `+60 XP`; proposal `+15 XP`; peer vote `+10 XP`), and community Q&A (question `+5 XP` capped per concept, first reply `+5 XP`, backward hint `+15 XP`, helpful vote `+20 XP`, teacher endorsement `+50 XP`, analogy submit `+15 XP`, analogy vote `+15 XP`, approved analogy `+75 XP`, approved content `+100 XP`).
   - Level progression across `Lv.1` (`0 XP`), `Lv.2` (`100 XP`), `Lv.3` (`250 XP`), `Lv.4` (`500 XP`), and `Lv.5` (`1000 XP`).
   - Unlocking all 7 achievement badges (`backward-chain-initiate`, `counterfactual-thinker`, `mistake-repair-champion`, `mock-exam-finisher`, `backward-hint-mentor`, `approved-analogy-author`, `verified-teacher`) and ensuring an unverified/pending teacher does NOT unlock `verified-teacher` until admin approval.
2. Implement the schemas, types, and pure functions in `packages/domain/src/learning-loop.ts`, add `RequestTeacherVerificationRpc`, `ReviewTeacherVerificationRpc`, and `ListTeacherVerificationRequestsRpc` in `packages/domain/src/rpc/admin-rpcs.ts`, and extend `users` in `packages/database/src/schema.ts`.
3. Run `pnpm --filter @ahademy/domain test` and verify all tests pass.

---

### Task 2: Server Admin Store & RPC Handlers for Teacher Verification (`@ahademy/server`)

**Files:**
- Modify: `apps/server/src/admin-service.ts`
- Test: `apps/server/test/admin-service.test.ts` (or existing server RPC test suite)

**Steps:**
1. Extend `AdminStore` and `AdminRpcHandlersLive` in `apps/server/src/admin-service.ts` to support `requestTeacherVerification`, `reviewTeacherVerification`, and `listTeacherVerificationRequests`, enforcing `verifyAdmin(actorUserId)` on `reviewTeacherVerification` and `listTeacherVerificationRequests`.
2. Add unit test coverage in `apps/server/test/` verifying that a teacher verification request starts as `"pending"`, non-admins cannot approve it (`ForbiddenAdminError`), and an admin approval transitions it to `"verified"`.
3. Run `pnpm --filter @ahademy/server test`.

---

### Task 3: Web Reactive Atoms & Local Storage Persistence (`@ahademy/web`)

**Files:**
- Modify: `apps/web/src/state/ahademy-atoms.ts`
- Modify: `apps/web/src/ConceptReader.tsx`
- Modify: `apps/web/src/ExamSimulator.tsx`
- Test: `apps/web/test/learning-loop-atoms.test.ts`

**Steps:**
1. Write failing tests in `apps/web/test/learning-loop-atoms.test.ts` verifying:
   - Updating the student/teacher academic profile (`updateUserAcademicProfileInAtoms`) persists grade, school, and focus subjects.
   - Submitting a teacher verification request (`requestTeacherVerificationInAtoms`) sets `teacherVerificationStatus: "pending"` and adds an entry to the admin verification queue, and admin approval (`reviewTeacherVerificationInAtoms`) flips status to `"verified"` and unlocks the `verified-teacher` badge.
   - Recording practice exercises by tier (`basic`/`intermediate`/`advanced`), What-If Twists, backward trees, method recognition, mock exams, and community actions updates `xpCounters` and recomputes XP, Level, and Badges.
2. Implement the atom helpers in `apps/web/src/state/ahademy-atoms.ts` and wire `ConceptReader.tsx` and `ExamSimulator.tsx` to pass exercise difficulty tier, What-If Twist completion, backward tree completion, and method recognition outcomes.
3. Run `pnpm --filter @ahademy/web test apps/web/test/learning-loop-atoms.test.ts`.

---

### Task 4: UI Integration Across `/settings`, `/progress`, `/community`, and `/admin` (`@ahademy/web`)

**Files:**
- Modify: `apps/web/src/StudentProgressDashboard.tsx`
- Modify: `apps/web/src/CommunityForum.tsx`
- Modify: `apps/web/src/AhademyAppShell.tsx`
- Test: `apps/web/test/AhademyAppShell.test.tsx`

**Steps:**
1. Update `StudentProgressDashboard.tsx` to display the Student/Teacher Identity Banner (`gradeOrTrack`, `schoolName`, `Lv.X` rank title, XP progress bar, XP breakdown across Study/Exam/Community) and the 7 Achievement Badges showcase.
2. Update `CommunityForum.tsx` to render author identity pills (`Lớp 12 • THPT... • Lv.X` or `✓ Giáo viên xác thực`), award XP on threads/replies/helpful votes, and allow Verified Teachers to endorse helpful student replies (`+50 XP`).
3. Update `UserSettingsScreen` and `AdminModerationView` in `AhademyAppShell.tsx` so users can edit their academic profile or apply for Teacher Verification in `/settings`, default the `/learn` grade context when configured, and let Admins approve or reject pending teacher verification requests in `/admin`.
4. Add integration tests in `apps/web/test/AhademyAppShell.test.tsx` and run full verification (`pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`).
