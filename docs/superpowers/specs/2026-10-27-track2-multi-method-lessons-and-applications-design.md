# Track 2 Design: Multi-Method Problem-Solving Lessons across STEM Subjects and Dedicated Real-World Applications Route

## Overview

This specification defines Track 2 of the Ahademy curriculum and navigation architecture:
1. **Dedicated Real-World Applications Route (`/applications`)**: Separates real-world engineering/nature hooks (`realWorldHook`) and everyday analogies (`analogyBlock`) into a dedicated exploration tab and route (`Ứng dụng thực tế` / `Real-World STEM`) with subject filters and direct links back to each topic's problem-solving lesson.
2. **Multi-Archetype, Multi-Method Lesson Model (`ProblemType` & `SolutionMethod`)**: Extends `ConceptPack` in `@ahademy/domain` so each STEM lesson (Toán học, Vật lí, Hóa học, Sinh học, Tin học) organizes around problem-solving thinking (*Tư duy giải quyết bài tập*):
   - Multiple problem archetypes (`ProblemType`: Dạng 1, Dạng 2...) with recognition signals (`recognitionSignals`) and representative problem statements (`problemStatementMarkdown`).
   - Multiple solution strategies per problem (`SolutionMethod`: Cách 1, Cách 2...) with `whenToUse`, `comparisonNote` (pros/cons, algorithmic complexity, or biological mechanism), and dedicated `BackwardTree` + `ForwardExecution`.
3. **Community/Teacher Lesson & Method Contribution with Admin Review**: Provides a `<Dialog>` modal on `/learn` (`data-slot="open-contribute-lesson-modal"`) where teachers or students submit new problem types or solution methods into a pending review queue (`status: "pending"`), which Admins review and approve in `/admin`.

## 1. Domain Model (`packages/domain/src/curriculum.ts`)

```ts
export const SolutionMethod = Schema.Struct({
	methodId: Schema.String,
	label: Schema.String,
	whenToUse: Schema.String,
	comparisonNote: Schema.String,
	backwardTree: BackwardTree,
	forwardExecution: ForwardExecution
})
export type SolutionMethod = typeof SolutionMethod.Type

export const ProblemType = Schema.Struct({
	typeId: Schema.String,
	title: Schema.String,
	recognitionSignals: Schema.String,
	problemStatementMarkdown: Schema.String,
	methods: Schema.Array(SolutionMethod)
})
export type ProblemType = typeof ProblemType.Type
```

`ConceptPack` gains `problemTypes: Schema.optional(Schema.Array(ProblemType))`, and `validateBackwardTree` validates every `SolutionMethod.backwardTree` in `problemTypes` when present.

## 2. Subject-Specific Methodology Framing

Each STEM subject surfaces its tailored problem-solving focus:
- **Toán học (`math`)**: Phân dạng bài toán & Đa hướng tiếp cận (Đại số, Hình học hóa, Ghép trục / Đổi biến).
- **Vật lí (`physics`)**: Phân tích hiện tượng, Chọn hệ quy chiếu & Đa phương pháp (Động lực học vs Bảo toàn năng lượng).
- **Hóa học (`chemistry`)**: Nhận diện bản chất phản ứng & Giải nhanh bằng Định luật bảo toàn (Bảo toàn mol, Bảo toàn nguyên tố, Bảo toàn electron).
- **Sinh học (`biology`)**: Cơ chế sinh học & Quy luật xác suất bài toán di truyền / phả hệ.
- **Tin học (`informatics`)**: Thiết kế ý tưởng thuật toán (Vét cạn, Tham lam, Quy hoạch động, Đồ thị) & Đánh giá độ phức tạp.

## 3. Navigation & Routes (`apps/web/src/router.tsx` & `apps/web/src/AhademyAppShell.tsx`)

- Add `"applications"` to `AhademyNavTab` and `NAV_TABS` (`learn`, `applications`, `exam`, `progress`, `community`, `admin`) mapped to `/applications`.
- `RealWorldApplicationsView` renders filterable cards for all STEM subjects showing `realWorldHook` and `analogyBlock`, plus an action button to jump to the corresponding problem-solving lesson on `/learn`.

## 4. Lesson Contribution Modal & Admin Approval (`apps/web/src/ConceptReader.tsx` & `apps/web/src/state/ahademy-atoms.ts`)

- `ConceptReader` includes a `"Đóng góp Dạng bài / Cách giải"` button (`data-slot="open-contribute-lesson-modal"`) that opens `data-slot="contribute-lesson-dialog"`.
- Submitted contributions are stored in `communityStateAtom` (`lessonContributions` with `status: "pending" | "approved" | "hidden"`) and reviewed by Admin in `AdminModerationView`.
