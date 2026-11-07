# Guest Mode, Admin Link Hiding, Exam Login Gate, and K-12 Onboarding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ensure unauthenticated guests see an honest Guest state in `/settings` (with zero fabricated school/grade/teacher data), hide `/admin` navigation links from non-admin users in the header/footer/learn bar, gate starting the THPT mock exam (`/exam`) and posting in `/community` behind login, and provide `/login` + 2-step `/onboarding` (K-12 Student & Zero-ID-Card Teacher verification).

**Architecture:** Extend `UserAcademicProfile` in `@ahademy/domain` with explicit `authStatus: "guest" | "authenticated"`, `onboardingCompleted: boolean`, and all 10 K-12 `StudentGradeTrack` literals (`grade_4` through `university_prep`). Normalize legacy cached `guest` profiles in `localStorage` so stale fake school/teacher data is stripped on load. Filter `"admin"` out of header/footer navigation unless the actor has the `"admin"` role, and wire `/login` (`AuthLoginScreen`) and `/onboarding` (`OnboardingWizardScreen`) into `AhademyAppShell` and `router.tsx`.

**Tech Stack:** TypeScript, Effect v4 (`4.1.2`), `@ahademy/domain`, `@ahademy/ui` (`Select`, `Input`, `Card`, `Button`, `Badge`), React 19, TanStack Router, Vitest (`vite-plus/test`).

---

### Task 1: Expand `StudentGradeTrack` and Explicit Guest State in `@ahademy/domain`

**Files:**
- Modify: `packages/domain/src/domains/identity/academic-profile.ts`
- Modify: `packages/domain/test/learning-loop.test.ts`

- [ ] **Step 1: Add all 10 K-12 `StudentGradeTrack` literals (`grade_4`, `grade_5`, `grade_6_clc_prep`, `grade_8`, `grade_9`, `grade_10_entrance_prep`, `grade_10`, `grade_11`, `grade_12`, `university_prep`), `authStatus`, `onboardingCompleted`, and `isGuestAcademicProfile` in `packages/domain/src/domains/identity/academic-profile.ts`.**
- [ ] **Step 2: Update `createDefaultUserAcademicProfile` so `"guest"` profiles have `authStatus: "guest"`, `onboardingCompleted: false`, `schoolName: ""`, `email: ""`, and `displayName: "Khách (Chưa đăng nhập)"`.**
- [ ] **Step 3: Run `pnpm --filter @ahademy/domain test` and verify all domain tests pass.**

---

### Task 2: Normalize Cached `localStorage` Guest Profiles & Add Sign-In / Onboarding / Sign-Out Atom Actions

**Files:**
- Modify: `apps/web/src/domains/progress/atoms.ts`
- Modify: `apps/web/src/domains/identity/atoms.ts`
- Modify: `apps/web/src/state/ahademy-atoms.tsx`

- [ ] **Step 1: Normalize legacy `localStorage` guest profiles in `loadStudentProgressFromStorage` so any unauthenticated `"guest"` record strips fabricated school/email/teacher status.**
- [ ] **Step 2: Add `signInUserInAtoms`, `completeUserOnboardingInAtoms`, and `signOutUserInAtoms` in `apps/web/src/domains/identity/atoms.ts` and re-export them from `apps/web/src/state/ahademy-atoms.tsx` and `apps/web/src/index.ts`.**

---

### Task 3: Honest Guest `/settings`, `/login`, and 2-Step `/onboarding` Screens

**Files:**
- Modify: `apps/web/src/domains/identity/UserSettingsScreen.tsx`
- Create: `apps/web/src/domains/identity/AuthLoginScreen.tsx`
- Create: `apps/web/src/domains/identity/OnboardingWizardScreen.tsx`

- [ ] **Step 1: Update `UserSettingsScreen.tsx` so `isGuestAcademicProfile(profile)` renders `data-slot="guest-account-card"` with `data-slot="settings-login-cta-button"` and hides `academic-profile-settings-card` and `teacher-verification-settings-card` until signed in.**
- [ ] **Step 2: Build `AuthLoginScreen.tsx` (`data-slot="auth-login-screen"`) with Email/Password, Magic Link, and OAuth sign-in, routing new users (`!onboardingCompleted`) to `/onboarding`.**
- [ ] **Step 3: Build `OnboardingWizardScreen.tsx` (`data-slot="onboarding-wizard-screen"`) with Step 1 Role Selection (`student` vs `teacher`), Step 2A Student K-12 Grade Track (`Select` from `@ahademy/ui`) + School + Subjects, and Step 2B Teacher Zero-ID-Card Verification (`institutional_email` `.edu.vn` or `portfolio_proof` School + `Tổ bộ môn` + Public Portfolio Link).**

---

### Task 4: Hide Admin Links for Non-Admins & Gate `/exam` and `/community` for Guests

**Files:**
- Modify: `apps/web/src/AhademyAppShell.tsx`
- Modify: `apps/web/src/ExamSimulator.tsx`
- Modify: `apps/web/src/CommunityForum.tsx`
- Modify: `apps/web/src/router.tsx`
- Modify: `apps/web/test/AhademyAppShell.test.tsx`

- [ ] **Step 1: In `AhademyAppShell.tsx`, hide `"admin"` (`Quản trị đề thi`) from the top `NavigationMenu` and `AhademyFooter`, and hide `data-slot="open-admin-lesson-builder-btn"` in `/learn` unless the actor is an Admin (`adminGuardActor?.role === "admin" && !adminGuardActor.banned`).**
- [ ] **Step 2: In `ExamSimulator.tsx`, when `isGuest === true` in the lobby, render `data-slot="exam-login-required-gate"` and route to `/login` when clicking the start CTA.**
- [ ] **Step 3: In `CommunityForum.tsx`, when `isGuest === true`, render `data-slot="community-guest-login-banner"` in place of the new-thread form.**
- [ ] **Step 4: Register `/login` and `/onboarding` routes in `apps/web/src/router.tsx` and update `apps/web/test/AhademyAppShell.test.tsx` to verify guest `/settings`, hidden admin links for non-admins, `/exam` login gate, and `/login` + `/onboarding`.**
