# Ahademy Guest Mode, Login Gating, and K-12 Student/Teacher Onboarding Design

**Date:** 2026-11-07  
**Status:** Proposed for User Review  
**Scope:** `@ahademy/domain`, `@ahademy/auth`, `@ahademy/web`

---

## 1. Goal, Problem, and Smallest Complete Design

### Goal
Establish a clear boundary between **Guest (unauthenticated)** visitors and **Authenticated Student / Teacher** accounts across `/settings`, `/exam`, `/community`, `/login`, and `/onboarding`, with full K-12 grade tracks (`Primary`, `Secondary`, `High School`) and privacy-safe, zero-ID-card Teacher verification.

### Problem (`Measured`)
1. [`createDefaultUserAcademicProfile`](./packages/domain/src/domains/identity/academic-profile.ts#L103-L116) populates every `"guest"` session with fabricated identity fields (`displayName: "Học sinh (Chế độ Khách)"`, `gradeOrTrack: "grade_12"`, `schoolName: "THPT Chuyên Hà Nội - Amsterdam"`, `email: "guest@student.ahademy.vn"`).
2. [`UserSettingsScreen`](./apps/web/src/domains/identity/UserSettingsScreen.tsx#L143-L390) renders those fabricated fields alongside editable Academic Profile and Teacher Verification forms even when the visitor is not logged in.
3. [`packages/auth/src/config.ts`](./packages/auth/src/config.ts#L255-L327) configures Better Auth (`emailAndPassword`, `magicLink`, `emailHarmony`, Google/Facebook OAuth, and `errorURL: "${webOrigin}/login"`), but [`apps/web/src/router.tsx`](./apps/web/src/router.tsx#L87-L250) has no `/login` or `/onboarding` routes.
4. [`StudentGradeTrack`](./packages/domain/src/domains/identity/academic-profile.ts#L9-L15) only supports high-school grades (`grade_10`, `grade_11`, `grade_12`, `university_prep`), omitting Primary (`grade_4`, `grade_5`, `grade_6_clc_prep`) and Secondary (`grade_8`, `grade_9`, `grade_10_entrance_prep`).

### Smallest Complete Change
1. **Domain Model (`@ahademy/domain`):**
   - Add `authStatus: "guest" | "authenticated"` and `onboardingCompleted: boolean` to [`UserAcademicProfile`](./packages/domain/src/domains/identity/academic-profile.ts#L33-L47).
   - Expand [`StudentGradeTrack`](./packages/domain/src/domains/identity/academic-profile.ts#L9-L15) across all 3 K-12 stages (`grade_4`, `grade_5`, `grade_6_clc_prep`, `grade_8`, `grade_9`, `grade_10_entrance_prep`, `grade_10`, `grade_11`, `grade_12`, `university_prep`) with a helper `resolveEducationStageForGradeTrack(gradeOrTrack)` that maps each grade track to its `EducationStage` (`primary` | `middle` | `high_school`).
   - Make [`createGuestAcademicProfile()`](./packages/domain/src/domains/identity/academic-profile.ts) return an honest guest state (`authStatus: "guest"`, `onboardingCompleted: false`, `schoolName: ""`, `email: ""`) with no fabricated school or grade badge.
2. **Guest vs. Authenticated `/settings` (`UserSettingsScreen.tsx`):**
   - When `profile.authStatus === "guest"`:
     - Render `data-slot="guest-account-card"` showing **"Tài khoản Khách (Chưa đăng nhập)" / "Guest Account (Not signed in)"** with **no school badge, no grade badge, and no email**, plus a primary **"Đăng nhập / Tạo tài khoản"** CTA (`data-slot="settings-login-cta-button"`).
     - Hide the Academic Profile editor and Teacher Verification cards for guests.
     - Keep Interface Theme (`Sáng / Tối / Hệ thống`), Language (`Tiếng Việt / English`), and local BYOK Gemini key accessible.
   - When `profile.authStatus === "authenticated"`:
     - Render the user's real identity badge, K-12 grade/track selector (using `@ahademy/ui` `Select`), school input, focus STEM subjects, Teacher Verification card, and a **"Đăng xuất" (Sign Out)** action (`data-slot="settings-signout-button"`).
3. **Preview-Then-Gate on `/exam` and `/community`:**
   - **`/exam` (`ExamSimulator.tsx`):** Guests can view the exam lobby card (exam title, subject, duration, question count, official/community answer-key mode). When a guest (`isGuest === true`) clicks **"Bắt đầu làm bài"**, or if a guest attempts to start the timed exam, show a prominent login gate banner/action (`data-slot="exam-login-required-gate"`) routing to `/login?redirect=/exam` instead of starting the timed attempt.
   - **`/community` (`CommunityForum.tsx`):** Guests can read public threads and analogies, and see a **"Đăng nhập để đặt câu hỏi & bình chọn"** prompt (`data-slot="community-guest-login-banner"`) in place of the thread composer when `isGuest === true`.
4. **`/login` and `/onboarding` Routes & Screens (`router.tsx`, `AuthLoginScreen.tsx`, `OnboardingWizardScreen.tsx`):**
   - **`/login` (`AuthLoginScreen.tsx`):**
     - Supports Email + Password Sign In / Sign Up, Magic Link (`better-auth` magic link plugin), and Google / Facebook OAuth buttons.
     - After authenticating, if `onboardingCompleted === false`, navigates to `/onboarding?redirect=...`; otherwise navigates to the `redirect` target (default `/`).
   - **`/onboarding` (`OnboardingWizardScreen.tsx`):**
     - **Step 1 — Role Selection (`data-slot="onboarding-role-step"`):**
       - **Học sinh (Student):** Personalized K-12 learning path, interactive labs, and THPT mock exams.
       - **Giáo viên / Gia sư (Teacher / Educator):** Contribute solutions, endorse student explanations, and earn the `✓ Giáo viên Xác thực` badge.
     - **Step 2A — Student Academic Setup (`data-slot="onboarding-student-step"`):**
       - Select **Khối lớp / Lộ trình (K-12 Grade Track)** across Primary (`Lớp 4`, `Lớp 5`, `Ôn thi Lớp 6 CLC`), Secondary (`Lớp 8`, `Lớp 9`, `Ôn thi vào Lớp 10`), and High School (`Lớp 10`, `Lớp 11`, `Lớp 12`, `Ôn thi Tốt nghiệp THPT / ĐH`) using `@ahademy/ui` `Select`.
       - Enter **Trường học (School Name)** and choose **Môn học trọng tâm (Focus STEM Subjects)**.
     - **Step 2B — Teacher Zero-ID-Card Verification (`data-slot="onboarding-teacher-step"`):**
       - Explicit privacy notice: *"Ahademy tuyệt đối không yêu cầu CCCD/CMND hay giấy tờ tùy thân."* (Never asks for government ID cards).
       - **Dual-Track Verification:**
         - **Track 1 — Institutional Email (`.edu.vn`):** School/university email address (`@*.edu.vn`).
         - **Track 2 — Personal Email + Public Professional Proof:** School/institution name (`Trường công tác`), Subject Department (`Tổ bộ môn: Toán / Vật lí / Hóa học / KHTN...`), and a **Public Portfolio / School Faculty Directory Link** (`Liên kết danh sách giáo viên trường / Trang học liệu cá nhân / Google Drive / Violet`).
       - Submitting Teacher Onboarding completes onboarding immediately (`onboardingCompleted: true`, `accountRole: "teacher"`, `teacherVerificationStatus: "pending"`) and enqueues the request in `/admin/moderation` (`admin-teacher-verification-card`) for Admin approval.

---

## 2. Architecture & Data Flow Diagram

```mermaid
flowchart LR
    Guest["Guest Visitor (authStatus: 'guest')"] --> Learn["/learn & /applications (Open)"]
    Guest --> ExamLobby["/exam Lobby Preview"]
    ExamLobby -->|"Clicks 'Bắt đầu làm bài'"| LoginGate["/login?redirect=/exam"]
    Guest --> SettingsGuest["/settings (Guest Card + Theme/Locale/BYOK)"]
    SettingsGuest -->|"Clicks 'Đăng nhập / Tạo tài khoản'"| LoginScreen["/login"]
    LoginGate --> LoginScreen
    LoginScreen -->|"New user (onboardingCompleted: false)"| Onboarding["/onboarding (2-Step Wizard)"]
    Onboarding -->|"Role = Student"| StudentSetup["Select K-12 Grade Track + School + Subjects"]
    Onboarding -->|"Role = Teacher (No ID Card)"| TeacherSetup["School + Tổ bộ môn + .edu.vn OR Public Portfolio Link"]
    StudentSetup --> ActiveApp["Authenticated Workspace (Full Exam & Community Access)"]
    TeacherSetup -->|"Enqueues Pending Review"| AdminQueue["/admin/moderation Teacher Queue"]
    TeacherSetup --> ActiveApp
```

---

## 3. Principles Applied

- **`principle-attack-the-premise`:** Rejected government ID card / CCCD collection for teachers in favor of institutional `.edu.vn` email or public professional portfolio/school directory links reviewed in `/admin/moderation`.
- **`principle-model-the-domain`:** Modeled `authStatus: "guest" | "authenticated"`, `onboardingCompleted: boolean`, and all 10 K-12 `StudentGradeTrack` values directly in `@ahademy/domain` instead of inferring guest status from magic strings like `"Học sinh (Chế độ Khách)"`.
- **`principle-experience-first`:** Preserved zero-friction guest access to `/learn` (Interactive Labs, ELI5, Backward Stepper) while making `/settings` honest for guests and gating timed `/exam` attempts and `/community` posting behind sign-in.
- **`principle-boundary-discipline`:** Added `/login` and `/onboarding` routes to TanStack Router (`apps/web/src/router.tsx`) with validated `redirect` search params.
