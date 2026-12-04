// @vitest-environment jsdom
import {
	createDefaultUserAcademicProfile,
	isGuestAcademicProfile,
	UserId
} from "@ahademy/domain"
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { AsyncResult, AtomRegistry } from "effect/reactivity"
import { afterEach, describe, expect, it, vi } from "vite-plus/test"
import { AhademyAppShell } from "../src/AhademyAppShell"
import {
	advanceOnboardingStep,
	buildOnboardingSubmission,
	createInitialOnboardingDraft,
	DEFAULT_ONBOARDING_SUBJECTS_BY_STAGE,
	goBackOnboardingStep,
	navigateOnboardingStep,
	selectOnboardingGradeTrack,
	selectOnboardingRole,
	toggleOnboardingSubject,
	validateOnboardingStep
} from "../src/domains/identity/onboarding-model"
import {
	completeUserOnboardingInAtoms,
	dismissUserOnboardingInAtoms,
	EMPTY_PROGRESS_VIEW_DATA,
	signInUserInAtoms,
	studentProgressAtom
} from "../src/state/ahademy-atoms"

afterEach(() => {
	cleanup()
})

function readProfileFromRegistry(registry: AtomRegistry.AtomRegistry) {
	return AsyncResult.getOrElse(
		registry.get(studentProgressAtom),
		() => EMPTY_PROGRESS_VIEW_DATA
	).profile
}

describe("Onboarding Stepper Dialog", () => {
	it("drives pure model transitions, stage-aware subject defaults, and teacher step validation", () => {
		const guestProfile = createDefaultUserAcademicProfile(
			UserId.makeUnsafe("guest")
		)
		const initial = createInitialOnboardingDraft(guestProfile)
		expect(initial.step).toBe(1)
		expect(initial.displayName).toBe("")
		expect(initial.hasCustomizedSubjects).toBe(false)

		const primaryDraft = selectOnboardingGradeTrack(initial, "grade_5")
		expect(primaryDraft.focusSubjects).toEqual(
			DEFAULT_ONBOARDING_SUBJECTS_BY_STAGE.primary
		)

		const middleDraft = selectOnboardingGradeTrack(primaryDraft, "grade_8")
		expect(middleDraft.focusSubjects).toEqual(
			DEFAULT_ONBOARDING_SUBJECTS_BY_STAGE.middle
		)

		const customizedDraft = toggleOnboardingSubject(middleDraft, "biology")
		expect(customizedDraft.hasCustomizedSubjects).toBe(true)
		expect(customizedDraft.focusSubjects).toContain("biology")

		const afterGradeChange = selectOnboardingGradeTrack(
			customizedDraft,
			"grade_12"
		)
		expect(afterGradeChange.focusSubjects).toEqual(customizedDraft.focusSubjects)

		const singleSubjectDraft = {
			...customizedDraft,
			focusSubjects: ["math"] as const
		}
		expect(toggleOnboardingSubject(singleSubjectDraft, "math").focusSubjects).toEqual([
			"math"
		])

		const teacherStep1 = selectOnboardingRole(initial, "teacher")
		const teacherStep2 = advanceOnboardingStep(teacherStep1)
		expect(teacherStep2.step).toBe(2)
		expect(teacherStep2.validationIssue).toBeNull()

		const blockedMissingSchool = advanceOnboardingStep(teacherStep2)
		expect(blockedMissingSchool.step).toBe(2)
		expect(blockedMissingSchool.validationIssue).toBe("teacher_school_required")

		const jumpBlocked = navigateOnboardingStep(teacherStep1, 3)
		expect(jumpBlocked.step).toBe(2)
		expect(jumpBlocked.validationIssue).toBe("teacher_school_required")

		const eduEmailDraft = {
			...teacherStep2,
			schoolName: "THPT Chuyên Bắc Ninh",
			verificationTrack: "institutional_email" as const,
			teacherEmail: "teacher@gmail.com"
		}
		expect(validateOnboardingStep(eduEmailDraft, 2)).toBe(
			"teacher_edu_email_required"
		)

		const portfolioDraft = {
			...teacherStep2,
			schoolName: "THPT Chuyên Bắc Ninh",
			verificationTrack: "portfolio_proof" as const,
			teacherPortfolioUrl: "",
			credentialNote: ""
		}
		expect(validateOnboardingStep(portfolioDraft, 2)).toBe(
			"teacher_portfolio_required"
		)

		const backToStep1 = goBackOnboardingStep(blockedMissingSchool)
		expect(backToStep1.step).toBe(1)
		expect(backToStep1.validationIssue).toBeNull()

		const validTeacherDraft = {
			...eduEmailDraft,
			displayName: "Thầy Đỗ Quang Minh",
			teacherEmail: "minh.dq@chuyenbacninh.edu.vn"
		}
		const teacherStep3 = advanceOnboardingStep(validTeacherDraft)
		expect(teacherStep3.step).toBe(3)
		const submission = buildOnboardingSubmission(teacherStep3, guestProfile)
		expect(submission.ok).toBe(true)
		if (submission.ok && submission.role === "teacher") {
			expect(submission.payload.schoolName).toBe("THPT Chuyên Bắc Ninh")
			expect(submission.payload.email).toBe("minh.dq@chuyenbacninh.edu.vn")
		}
	})

	it("completes the 3-step student onboarding dialog over live Home with stage defaults and portaled school selection", async () => {
		const registry = AtomRegistry.make()
		signInUserInAtoms(registry, {
			email: "chau.student@school.edu.vn",
			displayName: "Châu",
			isNewUser: true
		})

		const view = render(
			<AhademyAppShell initialTab="onboarding" atomRegistry={registry} />
		)

		expect(
			view.container.querySelector('[data-slot="learn-hero-section"]')
		).toBeTruthy()
		expect(
			document.querySelector('[data-slot="onboarding-wizard-screen"]')
		).toBeTruthy()
		expect(
			document
				.querySelector('[data-slot="onboarding-role-student-btn"]')
				?.getAttribute("aria-pressed")
		).toBe("true")

		const nameInput = document.querySelector<HTMLInputElement>(
			'[data-slot="onboarding-name-input"]'
		)
		expect(nameInput).toBeTruthy()
		if (nameInput !== null) {
			fireEvent.change(nameInput, { target: { value: "Nguyễn Minh Châu" } })
		}

		const nextBtnStep1 = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-next-btn"]'
		)
		expect(nextBtnStep1).toBeTruthy()
		if (nextBtnStep1 !== null) {
			fireEvent.click(nextBtnStep1)
		}

		expect(
			document.querySelector('[data-slot="onboarding-student-step"]')
		).toBeTruthy()

		const gradeTrigger = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-grade-select"]'
		)
		expect(gradeTrigger).toBeTruthy()
		if (gradeTrigger !== null) {
			fireEvent.click(gradeTrigger)
		}

		await waitFor(() => {
			const gradeOption = Array.from(
				document.querySelectorAll<HTMLElement>('[role="option"]')
			).find((el) => el.textContent?.includes("Tiểu học • Lớp 5"))
			expect(gradeOption).toBeTruthy()
			if (gradeOption !== undefined) {
				fireEvent.pointerDown(gradeOption)
				fireEvent.click(gradeOption)
			}
		})

		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="onboarding-stage-preview"]')
					?.textContent
			).toContain("Tiểu học")
		})

		const schoolInput = document.querySelector<HTMLInputElement>(
			'[data-slot="onboarding-school-input"]'
		)
		expect(schoolInput).toBeTruthy()
		if (schoolInput !== null) {
			fireEvent.focus(schoolInput)
			fireEvent.change(schoolInput, { target: { value: "Đoàn Thị Điểm" } })
		}

		const comboboxPopup = document.querySelector<HTMLElement>(
			'[data-slot="school-combobox-popup"]'
		)
		expect(comboboxPopup).toBeTruthy()
		expect(comboboxPopup?.parentElement).toBe(document.body)
		expect(comboboxPopup?.style.position).toBe("fixed")

		const schoolOption = document.querySelector<HTMLButtonElement>(
			'[data-slot="school-virtual-item"]'
		)
		expect(schoolOption).toBeTruthy()
		const chosenSchoolName =
			schoolOption?.querySelector("span")?.textContent ?? ""
		if (schoolOption !== null) {
			fireEvent.click(schoolOption)
		}

		expect(
			document.querySelector('[data-slot="onboarding-wizard-screen"]')
		).toBeTruthy()
		expect(schoolInput?.value).toBe(chosenSchoolName)

		const nextBtnStep2 = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-next-btn"]'
		)
		expect(nextBtnStep2).toBeTruthy()
		if (nextBtnStep2 !== null) {
			fireEvent.click(nextBtnStep2)
		}

		expect(
			document.querySelector('[data-slot="onboarding-subjects-step"]')
		).toBeTruthy()
		expect(
			document
				.querySelector('[data-slot="onboarding-subject-pill"][data-subject="math"]')
				?.getAttribute("aria-pressed")
		).toBe("true")
		expect(
			document
				.querySelector(
					'[data-slot="onboarding-subject-pill"][data-subject="informatics"]'
				)
				?.getAttribute("aria-pressed")
		).toBe("true")
		expect(
			document
				.querySelector(
					'[data-slot="onboarding-subject-pill"][data-subject="physics"]'
				)
				?.getAttribute("aria-pressed")
		).toBe("false")
		expect(
			document.querySelector(
				'[data-slot="onboarding-subject-pill"][data-subject="natural_science"]'
			)
		).toBeNull()
		expect(
			document.querySelector(
				'[data-slot="onboarding-subject-pill"][data-subject="technology"]'
			)
		).toBeNull()

		const physicsBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-subject-pill"][data-subject="physics"]'
		)
		expect(physicsBtn).toBeTruthy()
		if (physicsBtn !== null) {
			fireEvent.click(physicsBtn)
		}

		const submitBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-submit-btn"]'
		)
		expect(submitBtn).toBeTruthy()
		if (submitBtn !== null) {
			fireEvent.click(submitBtn)
		}

		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="onboarding-wizard-screen"]')
			).toBeNull()
		})

		expect(
			view.container.querySelector('[data-slot="learn-hero-section"]')
		).toBeTruthy()

		const updatedProfile = readProfileFromRegistry(registry)
		expect(updatedProfile?.displayName).toBe("Nguyễn Minh Châu")
		expect(updatedProfile?.gradeOrTrack).toBe("grade_5")
		expect(updatedProfile?.schoolName).toBe(chosenSchoolName)
		expect(updatedProfile?.focusSubjects).toEqual([
			"math",
			"informatics",
			"physics"
		])
		expect(updatedProfile?.onboardingCompleted).toBe(true)
	})

	it("validates teacher fields on Step 2 and submits pending teacher verification on Step 3", async () => {
		const registry = AtomRegistry.make()
		signInUserInAtoms(registry, {
			email: "minh.teacher@gmail.com",
			displayName: "Đỗ Quang Minh",
			isNewUser: true
		})

		render(<AhademyAppShell initialTab="onboarding" atomRegistry={registry} />)

		const teacherRoleBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-role-teacher-btn"]'
		)
		expect(teacherRoleBtn).toBeTruthy()
		if (teacherRoleBtn !== null) {
			fireEvent.click(teacherRoleBtn)
		}

		const nextStep1 = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-next-btn"]'
		)
		if (nextStep1 !== null) {
			fireEvent.click(nextStep1)
		}

		expect(
			document.querySelector('[data-slot="onboarding-teacher-step"]')
		).toBeTruthy()
		expect(
			document.querySelector('[data-slot="teacher-zero-id-notice"]')
		).toBeTruthy()

		const nextMissingSchool = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-next-btn"]'
		)
		if (nextMissingSchool !== null) {
			fireEvent.click(nextMissingSchool)
		}

		expect(
			document.querySelector('[data-slot="onboarding-validation-error"]')
		).toBeTruthy()
		expect(
			document.querySelector('[data-slot="onboarding-teacher-step"]')
		).toBeTruthy()

		const schoolInput = document.querySelector<HTMLInputElement>(
			'[data-slot="onboarding-school-input"]'
		)
		if (schoolInput !== null) {
			fireEvent.change(schoolInput, {
				target: { value: "THPT Chuyên Bắc Ninh" }
			})
		}

		const eduTrackBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="teacher-track-edu-btn"]'
		)
		if (eduTrackBtn !== null) {
			fireEvent.click(eduTrackBtn)
		}

		const emailInput = document.querySelector<HTMLInputElement>(
			'[data-slot="onboarding-teacher-email-input"]'
		)
		if (emailInput !== null) {
			fireEvent.change(emailInput, {
				target: { value: "minh.dq@chuyenbacninh.edu.vn" }
			})
		}

		const nextStep2 = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-next-btn"]'
		)
		if (nextStep2 !== null) {
			fireEvent.click(nextStep2)
		}

		expect(
			document.querySelector('[data-slot="onboarding-subjects-step"]')
		).toBeTruthy()

		const submitBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-submit-btn"]'
		)
		if (submitBtn !== null) {
			fireEvent.click(submitBtn)
		}

		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="onboarding-wizard-screen"]')
			).toBeNull()
		})

		const teacherProfile = readProfileFromRegistry(registry)
		expect(teacherProfile?.accountRole).toBe("teacher")
		expect(teacherProfile?.teacherVerificationStatus).toBe("pending")
		expect(teacherProfile?.schoolName).toBe("THPT Chuyên Bắc Ninh")
		expect(teacherProfile?.onboardingCompleted).toBe(true)
	})

	it("auto-opens on Home for new signed-up users, persists Skip, and never elevates guests", async () => {
		const guestRegistry = AtomRegistry.make()
		render(<AhademyAppShell initialTab="learn" atomRegistry={guestRegistry} />)
		expect(
			document.querySelector('[data-slot="onboarding-wizard-screen"]')
		).toBeNull()

		dismissUserOnboardingInAtoms(guestRegistry)
		const guestAfterDismiss = readProfileFromRegistry(guestRegistry)
		expect(guestAfterDismiss?.onboardingCompleted).toBe(true)
		expect(guestAfterDismiss?.authStatus).toBe("guest")
		expect(String(guestAfterDismiss?.userId)).toBe("guest")
		expect(isGuestAcademicProfile(guestAfterDismiss)).toBe(true)
		cleanup()

		const newUserRegistry = AtomRegistry.make()
		signInUserInAtoms(newUserRegistry, {
			email: "new.student@school.edu.vn",
			displayName: "Lan Anh",
			isNewUser: true
		})

		const view = render(
			<AhademyAppShell initialTab="learn" atomRegistry={newUserRegistry} />
		)
		expect(
			view.container.querySelector('[data-slot="learn-hero-section"]')
		).toBeTruthy()
		expect(
			document.querySelector('[data-slot="onboarding-wizard-screen"]')
		).toBeTruthy()

		const skipBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-skip-btn"]'
		)
		expect(skipBtn).toBeTruthy()
		if (skipBtn !== null) {
			fireEvent.click(skipBtn)
		}

		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="onboarding-wizard-screen"]')
			).toBeNull()
		})

		const skippedProfile = readProfileFromRegistry(newUserRegistry)
		expect(skippedProfile?.onboardingCompleted).toBe(true)

		cleanup()
		render(<AhademyAppShell initialTab="learn" atomRegistry={newUserRegistry} />)
		expect(
			document.querySelector('[data-slot="onboarding-wizard-screen"]')
		).toBeNull()
	})

	it("reopens the onboarding stepper dialog directly over Settings and stays on Settings when closed or completed", async () => {
		const registry = AtomRegistry.make()
		signInUserInAtoms(registry, {
			email: "returning@school.edu.vn",
			displayName: "Trần Gia Bảo",
			isNewUser: false
		})
		completeUserOnboardingInAtoms(registry, {
			role: "student",
			displayName: "Trần Gia Bảo",
			gradeOrTrack: "grade_11",
			schoolName: "THPT Chu Văn An",
			focusSubjects: ["math", "physics"]
		})

		const onNavigateTab = vi.fn()
		const view = render(
			<AhademyAppShell
				initialTab="settings"
				atomRegistry={registry}
				onNavigateTab={onNavigateTab}
			/>
		)
		expect(
			document.querySelector('[data-slot="onboarding-wizard-screen"]')
		).toBeNull()

		const reopenBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="settings-reopen-onboarding-button"]'
		)
		expect(reopenBtn).toBeTruthy()
		if (reopenBtn !== null) {
			fireEvent.click(reopenBtn)
		}

		await waitFor(() => {
			expect(
				view.container.querySelector('[data-slot="academic-profile-settings-card"]')
			).toBeTruthy()
			expect(
				view.container.querySelector('[data-slot="learn-hero-section"]')
			).toBeNull()
			expect(
				document.querySelector('[data-slot="onboarding-wizard-screen"]')
			).toBeTruthy()
		})
		expect(onNavigateTab).not.toHaveBeenCalled()

		const skipBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-skip-btn"]'
		)
		expect(skipBtn).toBeTruthy()
		if (skipBtn !== null) {
			fireEvent.click(skipBtn)
		}

		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="onboarding-wizard-screen"]')
			).toBeNull()
			expect(
				view.container.querySelector('[data-slot="academic-profile-settings-card"]')
			).toBeTruthy()
		})
		expect(onNavigateTab).not.toHaveBeenCalled()

		const reopenAgainBtn = view.container.querySelector<HTMLButtonElement>(
			'[data-slot="settings-reopen-onboarding-button"]'
		)
		expect(reopenAgainBtn).toBeTruthy()
		if (reopenAgainBtn !== null) {
			fireEvent.click(reopenAgainBtn)
		}

		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="onboarding-wizard-screen"]')
			).toBeTruthy()
		})

		for (let step = 0; step < 2; step += 1) {
			const nextBtn = document.querySelector<HTMLButtonElement>(
				'[data-slot="onboarding-next-btn"]'
			)
			expect(nextBtn).toBeTruthy()
			if (nextBtn !== null) {
				fireEvent.click(nextBtn)
			}
		}

		const submitBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-submit-btn"]'
		)
		expect(submitBtn).toBeTruthy()
		if (submitBtn !== null) {
			fireEvent.click(submitBtn)
		}

		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="onboarding-wizard-screen"]')
			).toBeNull()
			expect(
				view.container.querySelector('[data-slot="academic-profile-settings-card"]')
			).toBeTruthy()
		})
		expect(onNavigateTab).not.toHaveBeenCalled()
	})

	it("switches Step 2 target school picker by grade track, shows it in Step 3 summary, and edits/clears it in Settings", async () => {
		const registry = AtomRegistry.make()
		signInUserInAtoms(registry, {
			email: "dreamer@school.edu.vn",
			displayName: "Trần Hải Đăng",
			isNewUser: true
		})

		render(<AhademyAppShell initialTab="onboarding" atomRegistry={registry} />)

		const nextBtn1 = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-next-btn"]'
		)
		expect(nextBtn1).toBeTruthy()
		if (nextBtn1 !== null) {
			fireEvent.click(nextBtn1)
		}

		// Default grade_12 uses university free-text input without school-combobox wrapper
		const grade12TargetInput = document.querySelector<HTMLInputElement>(
			'[data-slot="onboarding-target-school-input"]'
		)
		expect(grade12TargetInput).toBeTruthy()
		expect(
			grade12TargetInput?.closest('[data-slot="school-combobox"]')
		).toBeNull()

		const selectGradeOption = async (labelSubstring: string) => {
			const trigger = document.querySelector<HTMLButtonElement>(
				'[data-slot="onboarding-grade-select"]'
			)
			expect(trigger).toBeTruthy()
			if (trigger !== null) {
				fireEvent.click(trigger)
			}
			await waitFor(() => {
				const opt = Array.from(
					document.querySelectorAll<HTMLElement>('[role="option"]')
				).find((el) => el.textContent?.includes(labelSubstring))
				expect(opt).toBeTruthy()
				if (opt !== undefined) {
					fireEvent.pointerDown(opt)
					fireEvent.click(opt)
				}
			})
		}

		await selectGradeOption("Tiểu học • Lớp 5")
		await waitFor(() => {
			const targetInput = document.querySelector<HTMLInputElement>(
				'[data-slot="onboarding-target-school-input"]'
			)
			expect(
				targetInput
					?.closest('[data-slot="school-combobox"]')
					?.getAttribute("data-stage-filter")
			).toBe("middle")
		})

		await selectGradeOption("THCS • Lớp 9")
		await waitFor(() => {
			const targetInput = document.querySelector<HTMLInputElement>(
				'[data-slot="onboarding-target-school-input"]'
			)
			expect(
				targetInput
					?.closest('[data-slot="school-combobox"]')
					?.getAttribute("data-stage-filter")
			).toBe("high_school")
		})

		const middleTargetInput = document.querySelector<HTMLInputElement>(
			'[data-slot="onboarding-target-school-input"]'
		)
		expect(middleTargetInput).toBeTruthy()
		if (middleTargetInput !== null) {
			fireEvent.change(middleTargetInput, {
				target: { value: "THPT Chuyên Hà Nội - Amsterdam" }
			})
		}

		const nextBtn2 = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-next-btn"]'
		)
		if (nextBtn2 !== null) {
			fireEvent.click(nextBtn2)
		}

		expect(
			document.querySelector('[data-slot="onboarding-setup-summary"]')
				?.textContent
		).toContain("THPT Chuyên Hà Nội - Amsterdam")

		const submitBtn = document.querySelector<HTMLButtonElement>(
			'[data-slot="onboarding-submit-btn"]'
		)
		if (submitBtn !== null) {
			fireEvent.click(submitBtn)
		}

		await waitFor(() => {
			expect(
				document.querySelector('[data-slot="onboarding-wizard-screen"]')
			).toBeNull()
		})
		expect(readProfileFromRegistry(registry)?.targetSchoolName).toBe(
			"THPT Chuyên Hà Nội - Amsterdam"
		)

		cleanup()
		const settingsView = render(
			<AhademyAppShell initialTab="settings" atomRegistry={registry} />
		)
		const settingsTargetInput =
			settingsView.container.querySelector<HTMLInputElement>(
				'[data-slot="profile-target-school-input"]'
			)
		expect(settingsTargetInput?.value).toBe("THPT Chuyên Hà Nội - Amsterdam")
		expect(
			settingsTargetInput
				?.closest('[data-slot="school-combobox"]')
				?.getAttribute("data-stage-filter")
		).toBe("high_school")

		if (settingsTargetInput !== null) {
			fireEvent.change(settingsTargetInput, {
				target: { value: "THPT Chuyên Khoa học Tự nhiên" }
			})
		}
		const saveBtn = settingsView.container.querySelector<HTMLButtonElement>(
			'[data-slot="save-academic-profile-button"]'
		)
		expect(saveBtn).toBeTruthy()
		if (saveBtn !== null) {
			fireEvent.click(saveBtn)
		}
		expect(readProfileFromRegistry(registry)?.targetSchoolName).toBe(
			"THPT Chuyên Khoa học Tự nhiên"
		)

		const refreshedTargetInput =
			settingsView.container.querySelector<HTMLInputElement>(
				'[data-slot="profile-target-school-input"]'
			)
		if (refreshedTargetInput !== null) {
			fireEvent.change(refreshedTargetInput, { target: { value: "" } })
		}
		if (saveBtn !== null) {
			fireEvent.click(saveBtn)
		}
		expect(readProfileFromRegistry(registry)?.targetSchoolName).toBeUndefined()
	})
})
