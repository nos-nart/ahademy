# AI Tutor Subject Tree, WAI-ARIA Tree Primitive, Per-Subject Prompts, and `@skill` Gating

## 1. Goal

Replace the redundant lesson dropdown and flat lesson folder tree in `/tutor` with a real subject-grouped conversation tree backed by per-subject tutor prompt overlays, a reusable WAI-ARIA `Tree` primitive in `@ahademy/ui`, 2px panel borders matching `packages/ui`, compact icon-only Home + Settings navigation in the sidebar footer, and context-gated `@skill` suggestions that hide non-functional Studio skills on `/tutor`.

## 2. Architecture & Data Model (`packages/domain`)

### 2.1 `TutorSubjectScope` and Persisted Threads
- Add `TUTOR_SUBJECT_SCOPES` in `packages/domain/src/ai/byok-tutor.ts`:
  - `["math", "physics", "chemistry", "biology", "natural_science", "informatics", "technology", "general"] as const`
  - `TutorSubjectScope = Schema.Literals(TUTOR_SUBJECT_SCOPES)`
- Extend `PersistedTutorThreadDraftSchema` with two backward-compatible optional fields:
  - `subject: Schema.optional(TutorSubjectScope)` (legacy threads without `subject` resolve to `"general"`).
  - `conceptId: Schema.optional(ConceptId)` (optional per-thread lesson grounding).
- Extend `StudentTutorContext` with `readonly subject?: TutorSubjectScope | undefined`.

### 2.2 Per-Subject Tutor System Prompt Overlays
- Add `SUBJECT_TUTOR_PROMPT_OVERLAYS: Readonly<Record<Subject, string>>` and `buildStudentTutorSystemPrompt(subject?: TutorSubjectScope): string` in `packages/domain/src/ai/byok-tutor.ts`.
- Keep `STUDENT_TUTOR_BASE_SYSTEM_PROMPT` as the shared 4-step backward-chaining base prompt (all Vietnamese copy authored with full diacritics, *Tiếng Việt có dấu*).
- When `subject` is a STEM subject (resolved from explicit `context.subject`, falling back to `context.conceptPack?.subject`), append a focused overlay referencing `SUBJECT_METHODOLOGY_LABELS[subject]` and concrete subject rigor rules (domain conditions and exact forms for Math, reference frames and SI units for Physics, reaction stoichiometry and conservation laws for Chemistry, mechanism and pedigree/probability rigor for Biology, everyday phenomena and unit consistency for Natural Science, brute-force vs optimal algorithms and Big-O complexity for Informatics, and system principles/safety trade-offs for Technology).
- `"general"` or `undefined` returns `STUDENT_TUTOR_BASE_SYSTEM_PROMPT` unchanged.
- Route `makeStudentTutorPrompt`, `formatCopyableStudentPrompt`, `generateByokHomeworkBreakdownWithTanStackAi`, and `streamByokFollowUpWithTanStackAi` through `buildStudentTutorSystemPrompt(resolveContextSubject(context))`.

### 2.3 Context-Gated `@skill` Filtering
- Update `filterLocalTutorSkills(query, options?: { readonly includeStudioSkills?: boolean })` in `packages/domain/src/ai/local-tutor-skills.ts`:
  - Default `includeStudioSkills` to `false` (or filter to `skill.kind === "coaching"` unless `includeStudioSkills === true`).
  - When `includeStudioSkills === true` (Tutor drawer open beside Study Studio where `onFocusStudioTool` is defined), include only canvas-backed Studio skills (`@mindmap`, `@whiteboard`) alongside coaching skills (`@eli5`, `@step-hint`, `@formula`).
  - Update `@mindmap` and `@whiteboard` descriptions to describe editing/sketching directly on Study Studio rather than referencing an obsolete right panel.
  - Keep `parseMentionedLocalTutorSkills` and `applyLocalTutorSkillEnrichment` backward-compatible for any typed mention.

## 3. UI Primitives (`packages/ui`)

### 3.1 WAI-ARIA `Tree` Component (`packages/ui/src/components/tree.tsx`)
- Built on `@base-ui/react/collapsible` and `lucide-react` `ChevronRight` (single headless stack, zero beta dependencies).
- Exported from `packages/ui/src/index.ts` as `Tree` namespace (`Root`, `Item`, `ItemRow`, `ItemTrigger`, `ItemAction`, `Group`) plus flat named exports (`TreeRoot`, `TreeItem`, `TreeItemRow`, `TreeItemTrigger`, `TreeItemAction`, `TreeGroup`).
- Accessibility & keyboard contract (WAI-ARIA TreeView APG):
  - `TreeRoot`: `role="tree"`, `aria-label`, manages roving `tabIndex` across visible `[role="treeitem"]` nodes.
    - `ArrowDown`: focus next visible treeitem.
    - `ArrowUp`: focus previous visible treeitem.
    - `ArrowRight`: expand collapsed branch, or move to first visible child if expanded.
    - `ArrowLeft`: collapse expanded branch, or move to parent branch treeitem if collapsed/leaf.
    - `Home` / `End`: focus first / last visible treeitem.
  - `TreeItem`: `role="treeitem"`, `aria-expanded` (branches only), `aria-selected`, `aria-level`, `data-slot="tree-item"`, `data-open`, `data-selected`, wraps `Collapsible.Root` for branch nodes.
  - `TreeItemRow`: flex container holding `TreeItemTrigger` and optional sibling `TreeItemAction` buttons (avoiding nested `<button>` inside `<button>`).
  - `TreeItemTrigger`: renders rotating `<ChevronRight>` icon for branch rows (zero Unicode text arrows) and handles expand/select activation.
  - `TreeGroup`: `role="group"`, `data-slot="tree-group"`, wraps `Collapsible.Panel` with 2px left guide rail (`border-l-2 border-border`).
- Styling strictly follows `packages/ui` tokens (`rounded-sm`, `border-2`, `focus-visible:ring-2 focus-visible:ring-primary-border`, semantic surface tokens).

### 3.2 2px `ResizableHandle` (`packages/ui/src/components/resizable.tsx`)
- Upgrade `ResizableHandle` from `w-px` / `aria-[orientation=horizontal]:h-px` to `w-0.5` (`2px`) / `aria-[orientation=horizontal]:h-0.5` (`2px`) so split-pane dividers match `border-2 border-border`.

## 4. `/tutor` Workspace & Paraglide i18n (`apps/web`, `messages/`)

- **Sidebar header:** Clean workspace title only (`Gia sư AI` / `AI Tutor`) with `border-b-2 border-border`. Remove top `← Ahademy` text button, top global `+` button, `BÀI HỌC NGUỒN` dropdown, and `THƯ MỤC BÀI HỌC` flat folder list.
- **Subject tree body (`tutor-conversation-tree`):**
  - Renders `Tree.Root` containing all 8 `TUTOR_SUBJECT_SCOPES` branches (`Toán`, `Vật lí`, `Hóa học`, `Sinh học`, `Khoa học tự nhiên`, `Tin học`, `Công nghệ`, `Chung`).
  - Active subject and any subject with saved threads start expanded; empty subjects start collapsed.
  - Each subject branch row shows rotating `<ChevronRight>`, localized subject label, non-zero thread count badge, and an inline `+` `Tree.ItemAction` button (`data-slot="tutor-subject-new-chat-btn"`, `data-subject={subject}`) that starts a fresh draft chat in that subject.
  - Each thread leaf under its subject shows title, message/solved badge, 1-line preview, optional compact lesson title indicator when `thread.conceptId` is linked, and inline delete button (`Tree.ItemAction`).
- **Sidebar footer (`tutor-sidebar-footer`, `border-t-2 border-border`):**
  - Icon-only `Home` button (`data-slot="tutor-back-home-button"`, `<Home className="size-4" />`) next to `Settings` icon button (`data-slot="tutor-provider-settings-trigger"` + `StatusDot`).
- **Main canvas header (`tutor-center-thread-header`, `border-b-2 border-border`):**
  - Shows active subject badge, thread title, and optional compact lesson grounding control (shows linked lesson pill with detach `×` button when attached, or compact button/popover to link a lesson from `availableConceptPacks`).
  - Opening `/tutor` from a lesson initializes the draft thread with `subject = conceptPack.subject` and `conceptId = conceptPack.conceptId`.
- **2px borders throughout `/tutor`:** Upgrade remaining 1px borders (`border-b`, `border-t`) in `/tutor` header, composer attachments bar, and error banner to `border-2` / `border-b-2` / `border-t-2`.
- **i18n (`messages/vi.json`, `messages/en.json`, `apps/web/src/i18n.tsx`):** Add localized labels for `general` subject (`Chung` / `General`), Home icon `aria-label`, per-subject new chat action, and optional lesson grounding attach/detach labels; recompile Paraglide cleanly.

## 5. Verification
- Unit tests in `packages/domain/test/byok-tutor.test.ts`, `packages/ui/test/ui.test.tsx`, `apps/web/test/AhademyAppShell.test.tsx`, and `apps/web/test/CommunityAndByok.test.tsx`.
- Full `pnpm typecheck`, `pnpm lint`, `pnpm test`, and `pnpm --filter @ahademy/web build`.
- Live browser verification on `/tutor` checking layout, 2px borders, chevron icons, Home + Settings footer icons, per-subject `+`, keyboard tree navigation, and `@` skill list without Studio items.
