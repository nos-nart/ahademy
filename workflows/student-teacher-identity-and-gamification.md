# Student & Teacher Identity, Verification, and XP Gamification Workflow

## Actors
1. **High School STEM Student (`accountRole: "student"`)** configuring their grade (`Lớp 10`, `Lớp 11`, `Lớp 12`, `Ôn thi ĐH`), school name (`THPT...`), and target STEM subjects, earning XP and achievement badges across drills, mock exams, and community Q&A.
2. **STEM Teacher (`accountRole: "teacher"`)** applying for educator verification with their school, teaching subjects, and credential note, and endorsing or explaining concepts in `/community` and `/exam`.
3. **Platform Admin (`accountRole: "admin"`)** reviewing pending teacher verification requests in `/admin` (`ReviewTeacherVerificationRpc`) to grant or revoke the `Giáo viên xác thực ✓` badge.

## End-to-End Flows

### Flow 1. Student Academic Profile & Grade-Aware Personalization (`/settings` -> `/learn` & `/progress`)
1. The student opens `/settings` (`UserSettingsScreen`) and edits their **Hồ sơ Học tập (Academic Profile)**:
   - Display name (`displayName`)
   - Grade or track (`gradeOrTrack`: `"grade_10" | "grade_11" | "grade_12" | "university_prep"`)
   - High school name (`schoolName`, e.g., `"THPT Chuyên Hà Nội - Amsterdam"`)
   - Focus STEM subjects (`focusSubjects`)
2. Saving the profile persists to local storage and dispatches `UpsertUserAcademicProfileRpc`.
3. In `/progress` (`StudentProgressDashboard`) and `/community` (`CommunityForum`), the user's identity pill renders their grade, school name, current STEM Level (`Lv.1` to `Lv.5`), and unlocked badges.

### Flow 2. Two-Stage Anti-Farming XP & Achievement Progression (`/learn`, `/exam`, `/community` -> `/progress`)
1. As the student studies in `/learn`, takes mock exams in `/exam`, or participates in `/community`, deterministic XP is computed from unique milestones and validated contributions:
   - **Self-Study & Mistake Repair:** Completing a Backward-Chaining Goal Tree (`+15 XP`), passing Pre-Solve Method Recognition (`+10 XP`), solving unique `basic` (`+15 XP`), `intermediate` (`+25 XP`), or `advanced` (`+40 XP`) exercises, passing a Counterfactual What-If Twist (`+20 XP`), and repairing an active mistake (`+30 XP`).
   - **Mock Exams & Crowdsourced Keys:** Completing a Mock Exam with at least half the paper answered (`+40 XP` base + up to `+60 XP` accuracy bonus at `6 XP` per MoET point), proposing an answer key explanation (`+15 XP`), and receiving peer agreement votes (`+10 XP` per vote).
   - **Community Q&A & Analogies:** Posting a question thread (`+5 XP`, capped 1 per concept), posting a standard reply (`+5 XP` first reply in thread) or Backward-Chaining Hint reply (`+15 XP`), receiving Helpful votes (`+20 XP` per vote), receiving a Verified Teacher endorsement (`+50 XP`), submitting an ELI5 analogy (`+15 XP`), receiving analogy upvotes (`+15 XP`), and having an analogy approved (`+75 XP`).
2. The student advances across 5 named STEM levels (`Lv.1 Tân binh STEM` at `0 XP`, `Lv.2 Thợ săn Công thức` at `100 XP`, `Lv.3 Bậc thầy Suy luận ngược` at `250 XP`, `Lv.4 Chuyên gia Đa phương pháp` at `500 XP`, `Lv.5 Học giả Mở đường` at `1000 XP`) and unlocks 7 milestone badges in `/progress`.

### Flow 3. Teacher Verification Request & Admin Review (`/settings` -> `/admin` -> `/community`)
1. A teacher opens `/settings` and submits the **Đăng ký Xác thực Giáo viên (Teacher Verification Application)** form with their school name, teaching subject(s), and credential note (work email `.edu.vn`, staff ID, or school profile link).
2. Their profile transitions to `accountRole: "teacher"` and `teacherVerificationStatus: "pending"`, dispatching `RequestTeacherVerificationRpc`. While pending, they do not yet carry the public `Giáo viên xác thực ✓` badge.
3. An Admin opens `/admin` -> **Kiểm duyệt & Xác thực Giáo viên (`AdminModerationView`)**, inspects the pending teacher application, and clicks **Duyệt cấp tích xanh Giáo viên (`Approve`)** or **Từ chối (`Reject`)**, invoking `ReviewTeacherVerificationRpc`.
4. Once approved (`teacherVerificationStatus: "verified"`), the teacher's identity pill in `/community`, `/progress`, and `/settings` displays the **`Giáo viên xác thực ✓`** badge alongside their teaching subject and school, and they can endorse student replies in `/community` (`+50 XP` bonus to the student).
