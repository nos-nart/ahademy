// @vitest-environment jsdom
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { type ConceptPack, QuestionId } from "@ahademy/domain"
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { AdminLessonEditorSurface } from "../src/AdminLessonBuilder"
import {
	CONCEPT_PACK_PREVIEW_SECTION_ORDER,
	type ConceptPackContentKey,
	ConceptPackJsonPreview,
	resolveConceptPackJsonPreview
} from "../src/domains/admin/ConceptPackJsonPreview"
import { AhademyI18nProvider, MESSAGES } from "../src/i18n"

interface CodeMirrorEditorViewHandle {
	readonly state: {
		readonly doc: {
			readonly length: number
			toString(): string
		}
	}
	readonly dispatch: (spec: {
		readonly changes: {
			readonly from: number
			readonly to: number
			readonly insert: string
		}
	}) => void
}

interface CodeMirrorDomElement extends HTMLElement {
	readonly cmTile?: {
		readonly root?: {
			readonly view?: CodeMirrorEditorViewHandle
		}
	}
}

afterEach(() => {
	cleanup()
})

function buildFullRichConceptPack(): ConceptPack {
	const seed = HIGH_SCHOOL_SEED_PACKS.find((p) => p.conceptId === "chem-10-mol-mass")
	if (seed === undefined) {
		throw new Error("Expected chem-10-mol-mass seed pack")
	}
	const baseProblemType = seed.problemTypes?.[0]
	if (baseProblemType === undefined) {
		throw new Error("Expected at least one problemType on chem-10-mol-mass")
	}
	const baseMethod = baseProblemType.methods[0]
	if (baseMethod === undefined) {
		throw new Error("Expected at least one method on chem-10-mol-mass")
	}
	return {
		...seed,
		status: "draft",
		chapterSlug: "chuong-1-mol-hoa-hoc",
		realWorldHook: {
			...seed.realWorldHook,
			articleMarkdown:
				"## Cơ chế túi khí ô tô\n\nPhản ứng phân hủy nhanh tạo khí $N_2$ bảo vệ người lái trong 30 mili giây."
		},
		problemTypes: [
			{
				...baseProblemType,
				examFrequency: "Xuất hiện thường xuyên THPT",
				commonTraps: ["Quên nhân chỉ số nguyên tử khi tính khối lượng mol M."],
				casioGuideMarkdown: "Bấm trực tiếp `0.25 × (2×56 + 3×16) = 40` trên Casio fx-580VN X.",
				methods: [
					{
						...baseMethod,
						forwardExecution: {
							...baseMethod.forwardExecution,
							finalAnswerText: "m(Fe2O3) = 40 g (kết quả chuẩn phương pháp 1)"
						}
					},
					...baseProblemType.methods.slice(1)
				],
				practiceExercises: [
					{
						exerciseId: "preview-ex-mcq",
						difficulty: "basic",
						title: "Bài MCQ: Khối lượng mol sắt(III) oxit",
						question: {
							_tag: "MultipleChoiceQuestion",
							questionId: QuestionId.makeUnsafe("q-preview-mcq"),
							promptMarkdown: "Khối lượng mol của $Fe_2O_3$ bằng bao nhiêu g/mol?",
							options: ["72 g/mol", "160 g/mol", "112 g/mol", "232 g/mol"],
							correctOptionIndex: 1,
							explanationMarkdown: "Ta có $M = 2 \\times 56 + 3 \\times 16 = 160$ g/mol."
						},
						checkpointSteps: [
							{
								stepId: "chk-1",
								promptMarkdown:
									"Bước trung gian: Tổng số nguyên tử O trong một phân tử $Fe_2O_3$ là bao nhiêu?",
								options: ["1", "2", "3", "5"],
								correctOptionIndex: 2,
								explanationMarkdown: "Chỉ số chân của O trong $Fe_2O_3$ là 3."
							}
						],
						solutionMethods: [
							{
								methodId: "ex-sol-1",
								label: "Cách tách theo từng nguyên tố",
								whenToUse: "Khi mới làm quen công thức phân tử.",
								comparisonNote: "Ít nhầm lẫn hệ số chân.",
								steps: [
									{
										stepNumber: 1,
										description: "Cộng tổng khối lượng mol Fe và O.",
										latexExpression: "M = 2 \\times 56 + 3 \\times 16 = 160"
									}
								]
							}
						],
						whatIfTwist: {
							promptMarkdown:
								"Nếu thay $Fe_2O_3$ bằng $Fe_3O_4$ thì khối lượng mol thay đổi thế nào?",
							options: ["Giảm xuống 144 g/mol", "Tăng lên 232 g/mol", "Giữ nguyên 160 g/mol"],
							correctOptionIndex: 1,
							explanationMarkdown: "Thêm 1 Fe (56) và 1 O (16) nên $M = 160 + 72 = 232$ g/mol."
						}
					},
					{
						exerciseId: "preview-ex-tf",
						difficulty: "intermediate",
						title: "Bài Đúng/Sai: Nhận định về số mol",
						question: {
							_tag: "TrueFalseClusterQuestion",
							questionId: QuestionId.makeUnsafe("q-preview-tf"),
							promptMarkdown: "Xét các phát biểu về $0.25\\text{ mol } Fe_2O_3$:",
							statements: [
								{ textMarkdown: "Khối lượng mol của hợp chất là 160 g/mol.", isTrue: true },
								{ textMarkdown: "Khối lượng mẫu chất bằng 80 g.", isTrue: false },
								{ textMarkdown: "Số mol nguyên tử Fe là 0.5 mol.", isTrue: true },
								{ textMarkdown: "Thể tích chất rắn luôn bằng 6.2 lít.", isTrue: false }
							],
							explanationMarkdown: "Kiểm tra lần lượt theo $m = n \\times M$."
						},
						solutionMethods: []
					},
					{
						exerciseId: "preview-ex-sr",
						difficulty: "advanced",
						title: "Bài Trả lời ngắn: Tính khối lượng mẫu",
						question: {
							_tag: "ShortResponseQuestion",
							questionId: QuestionId.makeUnsafe("q-preview-sr"),
							promptMarkdown: "Tính khối lượng của $0.25\\text{ mol } Fe_2O_3$ theo đơn vị gam.",
							expectedNumericAnswer: 40,
							tolerance: 0.1,
							unitLabel: "g",
							explanationMarkdown: "$m = 0.25 \\times 160 = 40$ g."
						},
						solutionMethods: []
					}
				]
			}
		]
	}
}

describe("ConceptPackJsonPreview", () => {
	it("renders all 7 ConceptPack content sections and rich sub-content in live mode", () => {
		const richPack = buildFullRichConceptPack()
		const jsonText = JSON.stringify(richPack, null, 2)

		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<ConceptPackJsonPreview jsonInputText={jsonText} fallbackPack={richPack} />
			</AhademyI18nProvider>
		)

		const previewRoot = container.querySelector('[data-slot="concept-pack-json-preview"]')
		expect(previewRoot).not.toBeNull()
		expect(previewRoot?.getAttribute("data-preview-state")).toBe("live")
		expect(container.querySelector('[data-slot="json-preview-stale-notice"]')).toBeNull()
		expect(previewRoot?.textContent).toContain(MESSAGES.vi.admin.jsonPreviewStatusLive)
		expect(previewRoot?.textContent).toContain(richPack.title)
		expect(previewRoot?.textContent).toContain(richPack.conceptId)
		expect(previewRoot?.textContent).toContain(richPack.topicSlug)
		expect(previewRoot?.textContent).toContain("chuong-1-mol-hoa-hoc")
		expect(
			previewRoot?.querySelector('[data-slot="json-preview-pack-status"]')?.textContent
		).toContain(MESSAGES.vi.admin.lessonsStatusDraft)

		const expectedSections: ReadonlyArray<ConceptPackContentKey> = [
			"eli5Block",
			"realWorldHook",
			"analogyBlock",
			"interactiveLab",
			"backwardTree",
			"forwardExecution",
			"problemTypes"
		]
		expect(CONCEPT_PACK_PREVIEW_SECTION_ORDER).toEqual(expectedSections)

		for (const sectionKey of expectedSections) {
			const sectionEl = previewRoot?.querySelector(
				`[data-slot="json-preview-section-${sectionKey}"]`
			)
			expect(sectionEl).not.toBeNull()
		}

		const eli5El = previewRoot?.querySelector('[data-slot="json-preview-section-eli5Block"]')
		expect(eli5El?.textContent).toContain(richPack.eli5Block!.summaryQuestion)

		const realWorldEl = previewRoot?.querySelector(
			'[data-slot="json-preview-section-realWorldHook"]'
		)
		expect(realWorldEl?.textContent).toContain(richPack.realWorldHook.phenomenonQuestion)
		expect(realWorldEl?.textContent).toContain("Cơ chế túi khí ô tô")
		expect(realWorldEl?.querySelector('[data-slot="comark-markdown"]')).not.toBeNull()

		const analogyEl = previewRoot?.querySelector('[data-slot="json-preview-section-analogyBlock"]')
		expect(analogyEl?.textContent).toContain(richPack.analogyBlock.title)

		const labEl = previewRoot?.querySelector('[data-slot="json-preview-section-interactiveLab"]')
		expect(labEl?.textContent).toContain(richPack.interactiveLab!.title)
		expect(labEl?.textContent).toContain("BalanceScaleManipulative")

		const treeEl = previewRoot?.querySelector('[data-slot="json-preview-section-backwardTree"]')
		expect(treeEl?.querySelector('[data-math-inline="m(Fe_2O_3)"]')).not.toBeNull()
		expect(treeEl?.textContent).toContain("m(Fe2O3)")
		expect(treeEl?.textContent).toContain("Đề bài cho n(Fe2O3) = 0.25 mol")
		expect(treeEl?.textContent?.split("0.25 mol").length).toBe(2)
		expect(treeEl?.textContent?.split("Fe = 56, O = 16").length).toBe(2)
		expect(previewRoot?.querySelector('[class*="border-l-2"]')).toBeNull()

		const forwardEl = previewRoot?.querySelector(
			'[data-slot="json-preview-section-forwardExecution"]'
		)
		expect(forwardEl?.textContent).toContain(richPack.forwardExecution.steps[0]!.description)
		expect(forwardEl?.textContent).toContain(richPack.forwardExecution.finalAnswerText)

		const ptEl = previewRoot?.querySelector('[data-slot="json-preview-section-problemTypes"]')
		expect(ptEl?.textContent).toContain(richPack.problemTypes![0]!.title)
		expect(ptEl?.textContent).toContain("Xuất hiện thường xuyên THPT")
		expect(ptEl?.textContent).toContain("Quên nhân chỉ số nguyên tử")
		expect(ptEl?.textContent).toContain("fx-580VN X")
		expect(ptEl?.textContent).toContain(richPack.problemTypes![0]!.methods[0]!.label)
		expect(
			ptEl?.querySelector('[data-slot="json-preview-method-final-answer"]')?.textContent
		).toContain("m(Fe2O3) = 40 g (kết quả chuẩn phương pháp 1)")
		expect(ptEl?.textContent).toContain("Bài MCQ: Khối lượng mol sắt(III) oxit")
		expect(
			ptEl?.querySelector('[data-slot="json-preview-exercise-methods"]')?.textContent
		).toContain("Cách tách theo từng nguyên tố")
		expect(
			ptEl?.querySelector('[data-slot="json-preview-exercise-checkpoints"]')?.textContent
		).toContain("Bước trung gian: Tổng số nguyên tử O")
		expect(ptEl?.querySelector('[data-slot="json-preview-exercise-twist"]')?.textContent).toContain(
			"Nếu thay"
		)
		expect(ptEl?.querySelector('[data-slot="json-preview-exercise-twist"]')?.textContent).toContain(
			"Tăng lên 232 g/mol"
		)
		expect(ptEl?.textContent).toContain("Bài Đúng/Sai: Nhận định về số mol")
		expect(ptEl?.textContent).toContain("Bài Trả lời ngắn: Tính khối lượng mẫu")
		expect(ptEl?.textContent).toContain("40 g")
	})

	it("updates live preview immediately from edited jsonInputText instead of stale fallbackPack", () => {
		const fallbackPack = buildFullRichConceptPack()
		const editedPack: ConceptPack = {
			...fallbackPack,
			title: "Tiêu đề mới chỉnh trực tiếp trong JSON",
			realWorldHook: {
				...fallbackPack.realWorldHook,
				phenomenonQuestion: "Câu hỏi hiện tượng thực tế mới từ JSON?"
			},
			analogyBlock: {
				...fallbackPack.analogyBlock,
				title: "Ẩn dụ mới chỉnh trực tiếp trong JSON"
			}
		}
		const editedJson = JSON.stringify(editedPack, null, 2)

		const resolution = resolveConceptPackJsonPreview(editedJson, fallbackPack)
		expect(resolution._tag).toBe("Live")
		expect(resolution.pack.title).toBe(editedPack.title)
		expect(resolution.pack.realWorldHook.phenomenonQuestion).toBe(
			editedPack.realWorldHook.phenomenonQuestion
		)
		expect(resolution.pack.analogyBlock.title).toBe(editedPack.analogyBlock.title)

		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<ConceptPackJsonPreview jsonInputText={editedJson} fallbackPack={fallbackPack} />
			</AhademyI18nProvider>
		)

		const previewRoot = container.querySelector('[data-slot="concept-pack-json-preview"]')
		expect(previewRoot?.getAttribute("data-preview-state")).toBe("live")
		expect(previewRoot?.textContent).toContain(editedPack.title)
		expect(previewRoot?.textContent).toContain(editedPack.realWorldHook.phenomenonQuestion)
		expect(previewRoot?.textContent).toContain(editedPack.analogyBlock.title)
		expect(previewRoot?.textContent).not.toContain(fallbackPack.title)
		expect(previewRoot?.textContent).not.toContain(fallbackPack.realWorldHook.phenomenonQuestion)
		expect(previewRoot?.textContent).not.toContain(fallbackPack.analogyBlock.title)
	})

	it("falls back to fallbackPack with explicit stale notice on broken JSON syntax and incomplete ConceptPack schema", () => {
		const fallbackPack = buildFullRichConceptPack()

		const syntaxResolution = resolveConceptPackJsonPreview("{broken", fallbackPack)
		expect(syntaxResolution).toEqual({
			_tag: "StaleFallback",
			pack: fallbackPack,
			reason: "syntax"
		})

		const schemaResolution = resolveConceptPackJsonPreview('{"title":"Only title"}', fallbackPack)
		expect(schemaResolution).toEqual({
			_tag: "StaleFallback",
			pack: fallbackPack,
			reason: "schema"
		})

		const { container, rerender } = render(
			<AhademyI18nProvider initialLocale="vi">
				<ConceptPackJsonPreview jsonInputText="{broken" fallbackPack={fallbackPack} />
			</AhademyI18nProvider>
		)

		let previewRoot = container.querySelector('[data-slot="concept-pack-json-preview"]')
		expect(previewRoot?.getAttribute("data-preview-state")).toBe("stale")
		let staleNotice = container.querySelector('[data-slot="json-preview-stale-notice"]')
		expect(staleNotice?.textContent).toContain(MESSAGES.vi.admin.jsonPreviewStatusStaleSyntax)
		expect(previewRoot?.textContent).toContain(fallbackPack.title)

		rerender(
			<AhademyI18nProvider initialLocale="en">
				<ConceptPackJsonPreview
					jsonInputText='{"title":"Only title"}'
					fallbackPack={fallbackPack}
				/>
			</AhademyI18nProvider>
		)

		previewRoot = container.querySelector('[data-slot="concept-pack-json-preview"]')
		expect(previewRoot?.getAttribute("data-preview-state")).toBe("stale")
		staleNotice = container.querySelector('[data-slot="json-preview-stale-notice"]')
		expect(staleNotice?.textContent).toContain(MESSAGES.en.admin.jsonPreviewStatusStaleSchema)
		expect(previewRoot?.textContent).toContain(fallbackPack.title)
	})

	it("syncs valid JSON edits into draftPack for header Save, handles rejected saves cleanly, and prefixes delete button aria-labels", async () => {
		const initialPack = buildFullRichConceptPack()
		const onSaveConceptPack = vi
			.fn<(pack: ConceptPack) => Promise<boolean>>()
			.mockResolvedValueOnce(true)
			.mockRejectedValueOnce(new Error("Network error"))

		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminLessonEditorSurface
					initialPack={initialPack}
					existingPacks={[initialPack]}
					onSaveConceptPack={onSaveConceptPack}
				/>
			</AhademyI18nProvider>
		)

		const practiceTab = container.querySelector<HTMLButtonElement>(
			'[data-slot="admin-lesson-tab-practice"]'
		)
		expect(practiceTab).not.toBeNull()
		fireEvent.click(practiceTab!)

		const deleteExerciseBtn = container.querySelector<HTMLButtonElement>(
			'[data-slot="admin-delete-exercise-btn"]'
		)
		expect(deleteExerciseBtn?.getAttribute("aria-label")).toBe(
			`${MESSAGES.vi.admin.examsActionDelete}: Bài MCQ: Khối lượng mol sắt(III) oxit`
		)

		const jsonTab = container.querySelector<HTMLButtonElement>('[data-slot="admin-lesson-tab-json"]')
		expect(jsonTab).not.toBeNull()
		fireEvent.click(jsonTab!)

		let jsonEditorView: CodeMirrorEditorViewHandle | null = null
		await waitFor(() => {
			const cmContent = container.querySelector<CodeMirrorDomElement>(
				'[data-slot="json-code-editor"] .cm-content[aria-label="JSON ConceptPack"]'
			)
			expect(cmContent).not.toBeNull()
			jsonEditorView = cmContent?.cmTile?.root?.view ?? null
			expect(jsonEditorView).not.toBeNull()
		})

		const editedPack: ConceptPack = {
			...initialPack,
			title: "Chuyên đề đồng bộ trực tiếp từ JSON"
		}
		act(() => {
			jsonEditorView!.dispatch({
				changes: {
					from: 0,
					to: jsonEditorView!.state.doc.length,
					insert: JSON.stringify(editedPack, null, 2)
				}
			})
		})

		const saveBtn = container.querySelector<HTMLButtonElement>(
			'[data-slot="admin-save-lesson-btn"]'
		)
		expect(saveBtn).not.toBeNull()
		await act(async () => {
			fireEvent.click(saveBtn!)
		})

		expect(onSaveConceptPack).toHaveBeenCalledTimes(1)
		expect(onSaveConceptPack.mock.calls[0]?.[0]?.title).toBe("Chuyên đề đồng bộ trực tiếp từ JSON")

		await act(async () => {
			fireEvent.click(saveBtn!)
		})

		await waitFor(() => {
			const banner = container.querySelector('[data-slot="admin-lesson-status-banner"]')
			expect(banner?.textContent).toContain(MESSAGES.vi.admin.moderationStatusFailed)
		})
	})

	it("unmounts inactive practice/json tabs, skips JSON.stringify on overview edits, and lazily syncs JSON tab on entry", () => {
		const initialPack = buildFullRichConceptPack()
		const stringifySpy = vi.spyOn(JSON, "stringify")
		const countPackSerializations = (): number =>
			stringifySpy.mock.calls.filter(
				([value]) => typeof value === "object" && value !== null && "conceptId" in value
			).length

		const { container } = render(
			<AhademyI18nProvider initialLocale="vi">
				<AdminLessonEditorSurface
					initialPack={initialPack}
					existingPacks={[initialPack]}
					onSaveConceptPack={() => {}}
				/>
			</AhademyI18nProvider>
		)

		expect(container.querySelector('[data-slot="admin-lesson-json-panel"]')).toBeNull()
		expect(container.querySelector('[data-slot="concept-pack-json-preview"]')).toBeNull()
		expect(container.querySelector('[data-slot="admin-delete-exercise-btn"]')).toBeNull()
		expect(countPackSerializations()).toBe(0)

		const titleInput = container.querySelector<HTMLInputElement>("#admin-lesson-title")
		expect(titleInput).not.toBeNull()
		fireEvent.change(titleInput!, {
			target: { value: "Tiêu đề sửa nhanh không serialize JSON" }
		})
		expect(countPackSerializations()).toBe(0)

		const jsonTab = container.querySelector<HTMLButtonElement>('[data-slot="admin-lesson-tab-json"]')!
		fireEvent.click(jsonTab)

		expect(countPackSerializations()).toBe(1)
		const previewRoot = container.querySelector('[data-slot="concept-pack-json-preview"]')
		expect(previewRoot).not.toBeNull()
		expect(previewRoot?.getAttribute("data-preview-state")).toBe("live")
		expect(previewRoot?.textContent).toContain("Tiêu đề sửa nhanh không serialize JSON")
		stringifySpy.mockRestore()
	})
})
