# Track 1 Design: Settings Container, Progress Empty States, Community Question Modal with Admin Review, and Structured Admin Answer Key Dialog

## Overview

This specification defines Track 1 of the Ahademy UI and workflow improvements across four surfaces:
1. Aligning `UserSettingsScreen` (`/settings`) with the shared `max-w-6xl` application container.
2. Removing redundant double borders around empty states inside `StudentProgressDashboard` (`/progress`).
3. Moving the Community "Post a Question" form into a `<Dialog>` modal and routing newly submitted student threads through an Admin pre-moderation state (`isHidden: true` until approved).
4. Replacing the manual textarea answer key input in `AdminExamBuilder` (`/admin`) with a structured `<Dialog>` that renders per-question selectors matching the exam's Part I (A/B/C/D), Part II (`✓` Đúng / `✕` Sai per statement a-b-c-d), and Part III (short numeric input) counts.

## 1. Settings Container & Progress Empty-State Borders

### Settings Container (`apps/web/src/AhademyAppShell.tsx`)
- `UserSettingsScreen` currently sets `className="mx-auto max-w-3xl space-y-6"`, shrinking it relative to `/learn`, `/exam`, `/progress`, and `/community`, which all fill the `<main data-slot="app-container" className="mx-auto w-full max-w-6xl px-6 ...">` container.
- Change `UserSettingsScreen` root `<section>` class to `className="w-full space-y-6"`.

### Progress Empty States (`apps/web/src/StudentProgressDashboard.tsx`)
- `StudentProgressDashboard` wraps `<Empty data-slot="progress-empty">` and `<Empty data-slot="leaderboard-empty">` inside `<Card><CardContent>...</CardContent></Card>`.
- Because `<Card>` already renders `rounded border-2 border-border bg-card` and `<Empty>` renders `rounded border-2 border-border bg-background p-8 elevate`, nesting `<Empty>` inside `<CardContent>` creates double nested borders.
- Pass `className="border-0 bg-transparent p-6 shadow-none"` to `<Empty>` when rendered inside the two `<Card>` sections in `StudentProgressDashboard.tsx`, preserving `data-slot="progress-empty"` and `data-slot="leaderboard-empty"` without redundant inner borders.

## 2. Community Question Modal & Admin Pre-Moderation

### Domain & State (`apps/web/src/state/ahademy-atoms.ts`)
- When a student calls `createCommunityThreadInAtoms(registry, input)`, create the `ForumThread` with `isHidden: true` by default so it enters the Admin review queue before appearing publicly on `/community`.
- `visibleCommunityThreadsAtom` and `AhademyAppShell` already filter `threads.filter((item) => !item.thread.isHidden)`, ensuring unapproved threads do not appear in the public list until approved.

### Community Forum Modal (`apps/web/src/CommunityForum.tsx`)
- Replace the inline `<Card>` form with a header action button (`data-slot="open-post-question-modal"`, label `{t.community.postQuestionButton}`) next to the `/community` heading.
- Clicking the button opens a `<Dialog>` (`open={isQuestionModalOpen}`, `onOpenChange={setIsQuestionModalOpen}`) containing:
  - `<Dialog.Header>` with `<Dialog.Title>{t.community.newQuestionTitle}</Dialog.Title>` and `<Dialog.Description>{t.community.newQuestionDescription}</Dialog.Description>`
  - Title `<Input>` and body `<Textarea>`
  - Submit `<Button data-slot="submit-question-modal-button">` that calls `onCreateThread`, closes the modal, resets the form fields, and displays a confirmation status banner (`data-slot="community-pending-review-banner"`) informing the student that their question has been submitted and is awaiting Admin approval before public display.

### Admin Moderation View (`apps/web/src/AhademyAppShell.tsx`)
- In `AdminModerationView`, threads with `thread.isHidden === true` display a badge (`Chờ duyệt / Đã ẩn`) and an action button (`Duyệt hiển thị` / `Khôi phục hiển thị`) that calls `onToggleThreadHidden(thread.threadId, false)` to publish the question to `/community`.

## 3. Structured Answer Key Dialog in Admin Exam Builder

### Admin Answer Key Panel (`apps/web/src/AdminExamBuilder.tsx`)
- Remove the raw `<Textarea data-slot="answer-key-textarea">` block from `AdminExamBuilder`.
- Replace the toggle button with `<Button data-slot="open-answer-key-dialog">` ("Điền / Chỉnh sửa bảng đáp án chuẩn") which opens a `<Dialog>` (`data-slot="answer-key-dialog"`).
- Inside the dialog, render structured controls derived directly from `activeExam.questions` (which automatically reflects the Part I, Part II, and Part III question counts configured in `admin-section-counts`):
  - **Phần I (Trắc nghiệm ABCD)**: Grid of questions `Câu 1..N`. Beside each question label, render a `Select` or 4-option `ButtonGroup` (`A`, `B`, `C`, `D`) bound to `MultipleChoiceQuestion.correctOptionIndex` (`0 | 1 | 2 | 3`).
  - **Phần II (Trắc nghiệm Đúng / Sai)**: List of questions `Câu 1..M`. For each statement `a), b), c), d)`, render a toggle pair (`✓ Đúng` / `✕ Sai`) bound to `TrueFalseClusterQuestion.statements[idx].isTrue`.
  - **Phần III (Trả lời ngắn)**: Grid of questions `Câu 1..K`. Beside each question label, render a compact `<Input>` bound to `ShortResponseQuestion.expectedNumericAnswer`.
- Clicking **Lưu bảng đáp án chuẩn** (`data-slot="save-answer-key-dialog-button"`) updates `activeExam.questions` with the selected answers, sets `hasOfficialAnswerKey: true`, closes the dialog, and shows `data-slot="answer-key-saved-message"`.
