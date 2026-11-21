# AI Tutor Subject Tree & WAI-ARIA Tree Primitive Implementation Plan

1. **Commit 1 (`packages/domain`):**
   - Add `TUTOR_SUBJECT_SCOPES`, `TutorSubjectScope`, `SUBJECT_TUTOR_PROMPT_OVERLAYS`, `buildStudentTutorSystemPrompt`, and optional `subject` + `conceptId` on `PersistedTutorThreadDraftSchema` and `StudentTutorContext` in `packages/domain/src/ai/byok-tutor.ts`.
   - Gate Studio skills in `filterLocalTutorSkills(query, { includeStudioSkills })` and update `@mindmap`/`@whiteboard` descriptions in `packages/domain/src/ai/local-tutor-skills.ts`.
   - Add unit tests in `packages/domain/test/byok-tutor.test.ts`.
   - Verify with `pnpm --filter @ahademy/domain exec vp test run test/byok-tutor.test.ts` and `pnpm typecheck`.

2. **Commit 2 (`packages/ui`):**
   - Build WAI-ARIA `Tree` component (`packages/ui/src/components/tree.tsx`) on `@base-ui/react/collapsible` + `lucide-react` `ChevronRight` with roving `tabIndex` and Arrow/Home/End keyboard navigation; export from `packages/ui/src/index.ts`.
   - Upgrade `ResizableHandle` in `packages/ui/src/components/resizable.tsx` to `2px` (`w-0.5` / `h-0.5`).
   - Add SSR and keyboard/ARIA unit tests in `packages/ui/test/ui.test.tsx`.
   - Verify with `pnpm --filter @ahademy/ui exec vp test run` and `pnpm lint`.

3. **Commit 3 (`messages/`, `apps/web`):**
   - Add new Paraglide i18n keys (`messages/vi.json`, `messages/en.json`), compile via `pnpm --filter @ahademy/web run i18n:compile`, and expose on `t.tutorWorkspace` in `apps/web/src/i18n.tsx`.
   - Refactor `/tutor` sidebar in `apps/web/src/ByokHomeworkSolverDrawer.tsx` to use `Tree` grouped by `TUTOR_SUBJECT_SCOPES` with per-subject `+` buttons, move Home icon beside Settings in the footer, enforce 2px panel borders, add optional per-thread lesson grounding pill/picker in the chat header, pass `subject` + `conceptId` into persisted threads and `StudentTutorContext`, and pass `includeStudioSkills={onFocusStudioTool !== undefined}` to `ByokFollowUpChatCard`.
   - Update tests in `apps/web/test/AhademyAppShell.test.tsx` and `apps/web/test/CommunityAndByok.test.tsx`.
   - Update `AGENTS.md` Enforcement Table if any contract changed.

4. **Full Verification & Live Browser Inspection:**
   - Run `pnpm typecheck && pnpm lint && pnpm test && pnpm --filter @ahademy/web build`.
   - Start local web dev server and verify `/tutor` interactively with the `browser` subagent (screenshots + keyboard tree navigation + `@` skill popup + per-subject `+` + footer Home/Settings icons).
