import {
	BackwardNodeId,
	ConceptId,
	ExamId,
	type MockExam,
	MultipleChoiceAnswer,
	QuestionId
} from "@ahademy/domain"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { beforeEach, describe, expect, it } from "vitest"
import {
	EMPTY_PROGRESS_VIEW_DATA,
	loadStudentProgressFromStorage,
	markMistakeRepairedInAtoms,
	recordLearningAttemptInAtoms,
	recordSubmittedExamInProgressAtoms,
	STUDENT_PROGRESS_STORAGE_KEY,
	studentProgressAtom
} from "../src/state/ahademy-atoms"

describe("Student Learning Loop Atoms & Persistence", () => {
	beforeEach(() => {
		if (
			typeof window !== "undefined" &&
			typeof window.localStorage !== "undefined"
		) {
			window.localStorage.removeItem(STUDENT_PROGRESS_STORAGE_KEY)
		}
	})

	it("records practice and trap mistakes into studentProgressAtom and marks repaired", () => {
		const registry = AtomRegistry.make()
		registry.set(
			studentProgressAtom,
			AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA)
		)

		recordLearningAttemptInAtoms(registry, {
			conceptId: ConceptId.makeUnsafe("chem-11-can-bang-hoa-hoc"),
			conceptTitle: "Cân bằng hóa học & Nguyên lý Le Chatelier",
			subject: "chemistry",
			problemTypeId: "type-kc-ice",
			problemTypeTitle: "Dạng 1: Tính K_c",
			exerciseId: "ex-chem-1",
			failedNodeId: BackwardNodeId.makeUnsafe("rule-kc-trap"),
			source: "practice_exercise",
			isCorrect: false,
			promptSummary: "Bài 1: Nhận diện chất trong biểu thức K_c",
			repairHintMarkdown: "Chất rắn C(s) không có mặt trong biểu thức K_c."
		})

		const afterFail = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(afterFail.mistakeQueue).toHaveLength(1)
		expect(afterFail.mistakeQueue?.[0]?.status).toBe("needs_repair")
		expect(afterFail.summary.needsReviewConceptIds).toContain(
			"chem-11-can-bang-hoa-hoc"
		)

		const loadedFromStorage = loadStudentProgressFromStorage()
		expect(loadedFromStorage.summary.userId).toBe("guest")

		const mistakeId = afterFail.mistakeQueue?.[0]?.mistakeId ?? ""
		markMistakeRepairedInAtoms(registry, mistakeId)

		const afterRepair = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(afterRepair.mistakeQueue?.[0]?.status).toBe("repaired")
		expect(afterRepair.summary.needsReviewConceptIds).toHaveLength(0)
	})

	it("records submitted mock exams into studentProgressAtom", () => {
		const registry = AtomRegistry.make()
		registry.set(
			studentProgressAtom,
			AsyncResult.success(EMPTY_PROGRESS_VIEW_DATA)
		)

		const exam: MockExam = {
			examId: ExamId.makeUnsafe("exam-phys-1"),
			version: 1,
			title: "Đề thi thử Vật lí 12",
			stage: "high_school",
			gradeOrTrack: "Lớp 12",
			subject: "physics",
			durationSeconds: 900,
			questions: [
				{
					_tag: "MultipleChoiceQuestion",
					questionId: QuestionId.makeUnsafe("q-phys-1"),
					promptMarkdown: "Câu hỏi dao động điều hòa",
					options: ["A", "B", "C", "D"],
					correctOptionIndex: 1,
					explanationMarkdown: "Biên độ A luôn dương.",
					conceptId: ConceptId.makeUnsafe("phys-12-dao-dong-dieu-hoa")
				}
			]
		}

		recordSubmittedExamInProgressAtoms(registry, exam, [
			MultipleChoiceAnswer.makeUnsafe({
				_tag: "MultipleChoiceAnswer",
				questionId: QuestionId.makeUnsafe("q-phys-1"),
				selectedOptionIndex: 0
			})
		])

		const afterExam = AsyncResult.getOrElse(
			registry.get(studentProgressAtom),
			() => EMPTY_PROGRESS_VIEW_DATA
		)
		expect(afterExam.summary.completedExamCount).toBe(1)
		expect(afterExam.mistakeQueue).toHaveLength(1)
		expect(afterExam.mistakeQueue?.[0]?.source).toBe("mock_exam")
	})
})
