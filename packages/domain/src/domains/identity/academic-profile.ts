import { Schema } from "effect"
import {
	type ConceptSearchCriteria,
	DEFAULT_CONCEPT_SEARCH_CRITERIA,
	type EducationStage,
	PracticeDifficulty,
	Subject,
	SUBJECT_VI_LABELS
} from "../../curriculum"
import { UserId } from "../../ids"
import { TeacherVerificationStatus } from "../../rpc/admin-rpcs"

export const AccountRole = Schema.Literals(["student", "teacher", "admin"])
export type AccountRole = typeof AccountRole.Type

export const ProfileAuthStatus = Schema.Literals(["guest", "authenticated"])
export type ProfileAuthStatus = typeof ProfileAuthStatus.Type

export const PreferredDifficultyFilter = Schema.Literals([
	"all",
	...PracticeDifficulty.literals
])
export type PreferredDifficultyFilter = typeof PreferredDifficultyFilter.Type

export const ALL_STUDENT_GRADE_TRACKS = [
	"grade_4",
	"grade_5",
	"grade_6_clc_prep",
	"grade_8",
	"grade_9",
	"grade_10_entrance_prep",
	"grade_10",
	"grade_11",
	"grade_12",
	"university_prep"
] as const

export const StudentGradeTrack = Schema.Literals(ALL_STUDENT_GRADE_TRACKS)
export type StudentGradeTrack = typeof StudentGradeTrack.Type

export const GRADE_TRACK_VI_LABELS: Readonly<Record<StudentGradeTrack, string>> =
	{
		grade_4: "Tiểu học • Lớp 4",
		grade_5: "Tiểu học • Lớp 5",
		grade_6_clc_prep: "Tiểu học • Ôn thi vào Lớp 6 CLC",
		grade_8: "THCS • Lớp 8",
		grade_9: "THCS • Lớp 9",
		grade_10_entrance_prep: "THCS • Ôn thi vào Lớp 10",
		grade_10: "Lớp 10",
		grade_11: "Lớp 11",
		grade_12: "Lớp 12",
		university_prep: "Ôn thi ĐH"
	}

export const GRADE_TRACK_EN_LABELS: Readonly<Record<StudentGradeTrack, string>> =
	{
		grade_4: "Primary • Grade 4",
		grade_5: "Primary • Grade 5",
		grade_6_clc_prep: "Primary • Grade 6 Magnet Prep",
		grade_8: "Secondary • Grade 8",
		grade_9: "Secondary • Grade 9",
		grade_10_entrance_prep: "Secondary • Grade 10 Entrance Prep",
		grade_10: "Grade 10",
		grade_11: "Grade 11",
		grade_12: "Grade 12",
		university_prep: "University Prep"
	}

export function resolveEducationStageForGradeTrack(
	gradeOrTrack: StudentGradeTrack
): EducationStage {
	switch (gradeOrTrack) {
		case "grade_4":
		case "grade_5":
		case "grade_6_clc_prep":
			return "primary"
		case "grade_8":
		case "grade_9":
		case "grade_10_entrance_prep":
			return "middle"
		case "grade_10":
		case "grade_11":
		case "grade_12":
		case "university_prep":
			return "high_school"
	}
}

export function formatGradeOrTrackLabel(
	gradeOrTrack: string,
	locale: "vi" | "en" = "vi"
): string {
	const trimmed = gradeOrTrack.trim()
	if (trimmed in GRADE_TRACK_VI_LABELS) {
		const typedKey = trimmed as StudentGradeTrack
		return locale === "en"
			? GRADE_TRACK_EN_LABELS[typedKey]
			: GRADE_TRACK_VI_LABELS[typedKey]
	}
	if (trimmed === "grade_10_chuyen_prep") {
		return locale === "en"
			? "Grade 10 Specialized Prep"
			: "Ôn thi vào Lớp 10 Chuyên"
	}
	const gradeMatch = /^grade_(\d{1,2})$/.exec(trimmed)
	if (gradeMatch !== null && gradeMatch[1] !== undefined) {
		return locale === "en"
			? `Grade ${gradeMatch[1]}`
			: `Lớp ${gradeMatch[1]}`
	}
	return trimmed
}

export const AvatarFrameId = Schema.Literals([
	"blueprint-starter",
	"copper-circuit",
	"emerald-prism",
	"solar-laurel",
	"celestial-scholar",
	"verified-educator-seal"
])
export type AvatarFrameId = typeof AvatarFrameId.Type

export const AvatarAccessoryId = Schema.Literals([
	"none",
	"stem-sprout",
	"logic-goggles",
	"newton-prism",
	"victory-crown",
	"scholar-mortarboard"
])
export type AvatarAccessoryId = typeof AvatarAccessoryId.Type

export const UserAcademicProfile = Schema.Struct({
	userId: UserId,
	displayName: Schema.String,
	email: Schema.String,
	accountRole: AccountRole,
	gradeOrTrack: StudentGradeTrack,
	schoolName: Schema.String,
	focusSubjects: Schema.Array(Subject),
	teacherVerificationStatus: TeacherVerificationStatus,
	authStatus: Schema.optional(ProfileAuthStatus),
	onboardingCompleted: Schema.optional(Schema.Boolean),
	teacherDepartment: Schema.optional(Schema.String),
	teacherPortfolioUrl: Schema.optional(Schema.String),
	verificationCredentialNote: Schema.optional(Schema.String),
	verifiedByAdminId: Schema.optional(UserId),
	verifiedAtEpochMs: Schema.optional(Schema.Int),
	rejectionReason: Schema.optional(Schema.String),
	avatarFrameId: Schema.optional(AvatarFrameId),
	avatarAccessoryId: Schema.optional(AvatarAccessoryId),
	pinnedBadgeId: Schema.optional(Schema.String),
	focusedTopicSlugs: Schema.optional(Schema.Array(Schema.String)),
	preferredDifficulty: Schema.optional(PreferredDifficultyFilter),
	preferProfileFilterOnHome: Schema.optional(Schema.Boolean)
})
export type UserAcademicProfile = typeof UserAcademicProfile.Type

export function isGuestAcademicProfile(
	profile: UserAcademicProfile | undefined
): boolean {
	if (profile === undefined) {
		return true
	}
	if (profile.authStatus === "authenticated") {
		return false
	}
	if (profile.authStatus === "guest") {
		return true
	}
	return (
		String(profile.userId) === "guest" &&
		(profile.displayName === "Học sinh (Chế độ Khách)" ||
			profile.displayName === "Khách (Chưa đăng nhập)" ||
			profile.schoolName === "THPT Chuyên Hà Nội - Amsterdam")
	)
}

export interface AdminGuardActor {
	readonly role: AccountRole | "guest"
	readonly banned?: boolean | undefined
	readonly banReason?: string | undefined
}

export type AdminRouteGuardDecision =
	| {
			readonly allowed: true
	  }
	| {
			readonly allowed: false
			readonly reason: "banned"
			readonly message: string
	  }
	| {
			readonly allowed: false
			readonly reason: "forbidden_role"
			readonly actualRole: AccountRole | "guest"
			readonly message: string
	  }

export function evaluateAdminRouteGuard(
	actor: AdminGuardActor | undefined,
	locale: "vi" | "en" = "vi"
): AdminRouteGuardDecision {
	if (actor === undefined) {
		return { allowed: true }
	}
	if (actor.banned === true) {
		return {
			allowed: false,
			reason: "banned",
			message:
				actor.banReason ??
				(locale === "en"
					? "Your account has been suspended from administrative access."
					: "Tài khoản của bạn đã bị khóa quyền truy cập quản trị.")
		}
	}
	if (actor.role !== "admin") {
		return {
			allowed: false,
			reason: "forbidden_role",
			actualRole: actor.role,
			message:
				locale === "en"
					? "Admin role is required to access the Ahademy Studio workspace."
					: "Cần quyền Quản trị viên (Admin) để truy cập không gian quản trị Ahademy Studio."
		}
	}
	return { allowed: true }
}

export function createDefaultUserAcademicProfile(
	userId: UserId = UserId.makeUnsafe("guest")
): UserAcademicProfile {
	const isGuest = String(userId) === "guest"
	return {
		userId,
		displayName: isGuest ? "Khách (Chưa đăng nhập)" : "Học sinh Ahademy",
		email: isGuest ? "" : `${userId}@student.ahademy.vn`,
		accountRole: "student",
		gradeOrTrack: "grade_12",
		schoolName: "",
		focusSubjects: ["math", "physics", "chemistry"],
		teacherVerificationStatus: "none",
		authStatus: isGuest ? "guest" : "authenticated",
		onboardingCompleted: !isGuest
	}
}

export function formatAcademicIdentityBadge(
	profile: UserAcademicProfile,
	level: number,
	locale: "vi" | "en" = "vi"
): string {
	if (isGuestAcademicProfile(profile)) {
		return locale === "en"
			? "Guest Account (Not signed in)"
			: "Tài khoản Khách (Chưa đăng nhập)"
	}
	const schoolSuffix =
		profile.schoolName.trim().length > 0 ? ` • ${profile.schoolName.trim()}` : ""
	const primarySubject = profile.focusSubjects[0]
	const subjectLabel =
		primarySubject !== undefined
			? locale === "en"
				? primarySubject
				: SUBJECT_VI_LABELS[primarySubject]
			: "STEM"

	if (profile.accountRole === "admin") {
		return locale === "en"
			? `Admin Moderator${schoolSuffix}`
			: `Quản trị viên Hệ thống${schoolSuffix}`
	}

	if (profile.accountRole === "teacher") {
		if (profile.teacherVerificationStatus === "verified") {
			return locale === "en"
				? `✓ Verified Teacher (${subjectLabel})${schoolSuffix} • Lv.${level}`
				: `✓ Giáo viên ${subjectLabel} Xác thực${schoolSuffix} • Lv.${level}`
		}
		if (profile.teacherVerificationStatus === "pending") {
			return locale === "en"
				? `Teacher (${subjectLabel} • Pending Verification)${schoolSuffix} • Lv.${level}`
				: `Giáo viên ${subjectLabel} (Chờ xác thực)${schoolSuffix} • Lv.${level}`
		}
		return locale === "en"
			? `Teacher Applicant (${subjectLabel})${schoolSuffix} • Lv.${level}`
			: `Giáo viên ${subjectLabel} (Chưa xác thực)${schoolSuffix} • Lv.${level}`
	}

	const gradeLabel =
		locale === "en"
			? GRADE_TRACK_EN_LABELS[profile.gradeOrTrack]
			: GRADE_TRACK_VI_LABELS[profile.gradeOrTrack]
	return `${gradeLabel}${schoolSuffix} • Lv.${level}`
}

export function hasSavedLearningPreferences(
	profile: UserAcademicProfile | undefined
): boolean {
	if (profile === undefined) {
		return false
	}
	if (profile.preferProfileFilterOnHome === true) {
		return true
	}
	if (profile.preferProfileFilterOnHome === false) {
		return false
	}
	if (
		profile.focusedTopicSlugs !== undefined &&
		profile.focusedTopicSlugs.length > 0
	) {
		return true
	}
	if (
		profile.preferredDifficulty !== undefined &&
		profile.preferredDifficulty !== "all"
	) {
		return true
	}
	return !isGuestAcademicProfile(profile) && profile.onboardingCompleted === true
}

export function deriveConceptSearchCriteriaFromProfile(
	profile: UserAcademicProfile | undefined
): ConceptSearchCriteria {
	if (profile === undefined) {
		return DEFAULT_CONCEPT_SEARCH_CRITERIA
	}
	const derivedStage = resolveEducationStageForGradeTrack(profile.gradeOrTrack)
	return {
		query: "",
		stage: derivedStage,
		gradeOrTrack: profile.gradeOrTrack,
		subjects: [...profile.focusSubjects],
		focusedTopicSlugs: [...(profile.focusedTopicSlugs ?? [])],
		difficulty: profile.preferredDifficulty ?? "all",
		hasInteractiveLabOnly: false
	}
}
