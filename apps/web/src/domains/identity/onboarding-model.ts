import {
	type EducationStage,
	isSelectableStemSubject,
	resolveEducationStageForGradeTrack,
	SELECTABLE_STEM_SUBJECTS,
	type StudentGradeTrack,
	type Subject,
	type UserAcademicProfile
} from "@ahademy/domain"

export type OnboardingStep = 1 | 2 | 3
export type OnboardingRole = "student" | "teacher"
export type TeacherVerificationTrack = "institutional_email" | "portfolio_proof"
export type OnboardingValidationIssue =
	| "teacher_school_required"
	| "teacher_edu_email_required"
	| "teacher_portfolio_required"

export interface OnboardingDraftState {
	readonly step: OnboardingStep
	readonly role: OnboardingRole
	readonly displayName: string
	readonly gradeOrTrack: StudentGradeTrack
	readonly schoolName: string
	readonly targetSchoolName: string
	readonly focusSubjects: ReadonlyArray<Subject>
	readonly hasCustomizedSubjects: boolean
	readonly verificationTrack: TeacherVerificationTrack
	readonly teacherEmail: string
	readonly teacherDepartment: string
	readonly teacherPortfolioUrl: string
	readonly credentialNote: string
	readonly validationIssue: OnboardingValidationIssue | null
}

export interface StudentOnboardingPayload {
	readonly displayName: string
	readonly gradeOrTrack: StudentGradeTrack
	readonly schoolName: string
	readonly targetSchoolName: string
	readonly focusSubjects: ReadonlyArray<Subject>
}

export interface TeacherOnboardingPayload {
	readonly displayName: string
	readonly email: string
	readonly schoolName: string
	readonly teacherDepartment: string
	readonly focusSubjects: ReadonlyArray<Subject>
	readonly verificationTrack: TeacherVerificationTrack
	readonly teacherPortfolioUrl?: string | undefined
	readonly credentialNote?: string | undefined
}

interface MutableTeacherOnboardingPayload {
	displayName: string
	email: string
	schoolName: string
	teacherDepartment: string
	focusSubjects: ReadonlyArray<Subject>
	verificationTrack: TeacherVerificationTrack
	teacherPortfolioUrl?: string
	credentialNote?: string
}

export type OnboardingSubmissionResult =
	| {
			readonly ok: true
			readonly role: "student"
			readonly payload: StudentOnboardingPayload
	  }
	| {
			readonly ok: true
			readonly role: "teacher"
			readonly payload: TeacherOnboardingPayload
	  }
	| {
			readonly ok: false
			readonly step: OnboardingStep
			readonly issue: OnboardingValidationIssue
	  }

export const ONBOARDING_STEM_SUBJECTS: ReadonlyArray<Subject> =
	SELECTABLE_STEM_SUBJECTS

export const DEFAULT_ONBOARDING_SUBJECTS_BY_STAGE = {
	primary: ["math", "informatics"],
	middle: ["math", "physics", "informatics"],
	high_school: ["math", "physics", "chemistry"],
	university: ["math", "physics", "informatics"]
} as const satisfies Record<EducationStage, ReadonlyArray<Subject>>

const GUEST_DISPLAY_NAME_SENTINELS: ReadonlySet<string> = new Set([
	"Khách (Chưa đăng nhập)",
	"Học sinh (Chế độ Khách)"
])

const FORWARD_VALIDATION_STEPS: ReadonlyArray<OnboardingStep> = [1, 2]

export function createInitialOnboardingDraft(
	profile: UserAcademicProfile
): OnboardingDraftState {
	const role: OnboardingRole =
		profile.accountRole === "teacher" ? "teacher" : "student"
	const trimmedName = profile.displayName.trim()
	const displayName = GUEST_DISPLAY_NAME_SENTINELS.has(trimmedName)
		? ""
		: trimmedName
	const stage = resolveEducationStageForGradeTrack(profile.gradeOrTrack)
	const selectableFocusSubjects = profile.focusSubjects.filter(
		isSelectableStemSubject
	)
	const focusSubjects: ReadonlyArray<Subject> =
		selectableFocusSubjects.length > 0
			? [...selectableFocusSubjects]
			: [...DEFAULT_ONBOARDING_SUBJECTS_BY_STAGE[stage]]
	const verificationTrack: TeacherVerificationTrack = profile.email
		.trim()
		.toLowerCase()
		.endsWith(".edu.vn")
		? "institutional_email"
		: "portfolio_proof"

	return {
		step: 1,
		role,
		displayName,
		gradeOrTrack: profile.gradeOrTrack,
		schoolName: profile.schoolName,
		targetSchoolName: profile.targetSchoolName ?? "",
		focusSubjects,
		hasCustomizedSubjects: false,
		verificationTrack,
		teacherEmail: profile.email,
		teacherDepartment: profile.teacherDepartment ?? "Tổ Toán - Tin",
		teacherPortfolioUrl: profile.teacherPortfolioUrl ?? "",
		credentialNote: "",
		validationIssue: null
	}
}

export function selectOnboardingRole(
	draft: OnboardingDraftState,
	role: OnboardingRole
): OnboardingDraftState {
	return {
		...draft,
		role,
		validationIssue: null
	}
}

export function selectOnboardingGradeTrack(
	draft: OnboardingDraftState,
	nextGrade: StudentGradeTrack
): OnboardingDraftState {
	const nextStage = resolveEducationStageForGradeTrack(nextGrade)
	const nextFocusSubjects = draft.hasCustomizedSubjects
		? draft.focusSubjects
		: [...DEFAULT_ONBOARDING_SUBJECTS_BY_STAGE[nextStage]]
	return {
		...draft,
		gradeOrTrack: nextGrade,
		focusSubjects: nextFocusSubjects,
		validationIssue: null
	}
}

export function toggleOnboardingSubject(
	draft: OnboardingDraftState,
	subject: Subject
): OnboardingDraftState {
	const isSelected = draft.focusSubjects.includes(subject)
	const nextSubjects = isSelected
		? draft.focusSubjects.length > 1
			? draft.focusSubjects.filter((item) => item !== subject)
			: draft.focusSubjects
		: [...draft.focusSubjects, subject]
	return {
		...draft,
		focusSubjects: nextSubjects,
		hasCustomizedSubjects: true,
		validationIssue: null
	}
}

export function validateOnboardingStep(
	draft: OnboardingDraftState,
	step: OnboardingStep
): OnboardingValidationIssue | null {
	if (draft.role !== "teacher" || step !== 2) {
		return null
	}
	if (draft.schoolName.trim().length < 2) {
		return "teacher_school_required"
	}
	const cleanEmail = draft.teacherEmail.trim().toLowerCase()
	const atIndex = cleanEmail.indexOf("@")
	const hasSingleAt =
		atIndex > 0 && cleanEmail.indexOf("@", atIndex + 1) === -1
	const emailDomain = hasSingleAt ? cleanEmail.slice(atIndex + 1) : ""
	const isValidInstitutionalEduEmail =
		hasSingleAt &&
		!/\s/.test(cleanEmail) &&
		emailDomain.endsWith(".edu.vn") &&
		emailDomain.length > ".edu.vn".length
	if (
		draft.verificationTrack === "institutional_email" &&
		!isValidInstitutionalEduEmail
	) {
		return "teacher_edu_email_required"
	}
	if (
		draft.verificationTrack === "portfolio_proof" &&
		draft.teacherPortfolioUrl.trim().length < 4 &&
		draft.credentialNote.trim().length < 4
	) {
		return "teacher_portfolio_required"
	}
	return null
}

export function advanceOnboardingStep(
	draft: OnboardingDraftState
): OnboardingDraftState {
	const issue = validateOnboardingStep(draft, draft.step)
	if (issue !== null) {
		return {
			...draft,
			validationIssue: issue
		}
	}
	const nextStep: OnboardingStep =
		draft.step === 1 ? 2 : draft.step === 2 ? 3 : 3
	return {
		...draft,
		step: nextStep,
		validationIssue: null
	}
}

export function goBackOnboardingStep(
	draft: OnboardingDraftState
): OnboardingDraftState {
	const prevStep: OnboardingStep =
		draft.step === 3 ? 2 : draft.step === 2 ? 1 : 1
	return {
		...draft,
		step: prevStep,
		validationIssue: null
	}
}

export function navigateOnboardingStep(
	draft: OnboardingDraftState,
	targetStep: OnboardingStep
): OnboardingDraftState {
	if (targetStep <= draft.step) {
		return {
			...draft,
			step: targetStep,
			validationIssue: null
		}
	}
	for (const stepToCheck of FORWARD_VALIDATION_STEPS) {
		if (stepToCheck >= draft.step && stepToCheck < targetStep) {
			const issue = validateOnboardingStep(draft, stepToCheck)
			if (issue !== null) {
				return {
					...draft,
					step: stepToCheck,
					validationIssue: issue
				}
			}
		}
	}
	return {
		...draft,
		step: targetStep,
		validationIssue: null
	}
}

export function buildOnboardingSubmission(
	draft: OnboardingDraftState,
	profile: UserAcademicProfile
): OnboardingSubmissionResult {
	const trimmedProfileName = profile.displayName.trim()
	const fallbackProfileName = GUEST_DISPLAY_NAME_SENTINELS.has(
		trimmedProfileName
	)
		? ""
		: trimmedProfileName
	const cleanName =
		draft.displayName.trim() ||
		fallbackProfileName ||
		(draft.role === "teacher" ? "Giáo viên STEM" : "Học sinh Ahademy")
	const cleanSchool = draft.schoolName.trim()
	const stage = resolveEducationStageForGradeTrack(draft.gradeOrTrack)
	const cleanSubjects: ReadonlyArray<Subject> =
		draft.focusSubjects.length > 0
			? [...draft.focusSubjects]
			: [...DEFAULT_ONBOARDING_SUBJECTS_BY_STAGE[stage]]

	if (draft.role === "student") {
		return {
			ok: true,
			role: "student",
			payload: {
				displayName: cleanName,
				gradeOrTrack: draft.gradeOrTrack,
				schoolName: cleanSchool,
				targetSchoolName: draft.targetSchoolName.trim(),
				focusSubjects: cleanSubjects
			}
		}
	}

	const step2Issue = validateOnboardingStep(draft, 2)
	if (step2Issue !== null) {
		return {
			ok: false,
			step: 2,
			issue: step2Issue
		}
	}

	const cleanEmail = draft.teacherEmail.trim().toLowerCase() || profile.email
	const payload: MutableTeacherOnboardingPayload = {
		displayName: cleanName,
		email: cleanEmail,
		schoolName: cleanSchool,
		teacherDepartment: draft.teacherDepartment.trim() || "Tổ STEM",
		focusSubjects: cleanSubjects,
		verificationTrack: draft.verificationTrack
	}
	const trimmedPortfolioUrl = draft.teacherPortfolioUrl.trim()
	if (trimmedPortfolioUrl.length > 0) {
		payload.teacherPortfolioUrl = trimmedPortfolioUrl
	}
	const trimmedNote = draft.credentialNote.trim()
	if (trimmedNote.length > 0) {
		payload.credentialNote = trimmedNote
	}

	return {
		ok: true,
		role: "teacher",
		payload
	}
}
