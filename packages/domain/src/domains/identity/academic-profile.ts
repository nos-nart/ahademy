import { Schema } from "effect"
import { Subject, SUBJECT_VI_LABELS } from "../../curriculum"
import { UserId } from "../../ids"
import { TeacherVerificationStatus } from "../../rpc/admin-rpcs"

export const AccountRole = Schema.Literals(["student", "teacher", "admin"])
export type AccountRole = typeof AccountRole.Type

export const StudentGradeTrack = Schema.Literals([
	"grade_10",
	"grade_11",
	"grade_12",
	"university_prep"
])
export type StudentGradeTrack = typeof StudentGradeTrack.Type

export const GRADE_TRACK_VI_LABELS: Readonly<Record<StudentGradeTrack, string>> =
	{
		grade_10: "Lớp 10",
		grade_11: "Lớp 11",
		grade_12: "Lớp 12",
		university_prep: "Ôn thi ĐH"
	}

export const GRADE_TRACK_EN_LABELS: Readonly<Record<StudentGradeTrack, string>> =
	{
		grade_10: "Grade 10",
		grade_11: "Grade 11",
		grade_12: "Grade 12",
		university_prep: "University Prep"
	}

export const UserAcademicProfile = Schema.Struct({
	userId: UserId,
	displayName: Schema.String,
	email: Schema.String,
	accountRole: AccountRole,
	gradeOrTrack: StudentGradeTrack,
	schoolName: Schema.String,
	focusSubjects: Schema.Array(Subject),
	teacherVerificationStatus: TeacherVerificationStatus,
	verificationCredentialNote: Schema.optional(Schema.String),
	verifiedByAdminId: Schema.optional(UserId),
	verifiedAtEpochMs: Schema.optional(Schema.Int),
	rejectionReason: Schema.optional(Schema.String)
})
export type UserAcademicProfile = typeof UserAcademicProfile.Type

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
	return {
		userId,
		displayName: "Học sinh (Chế độ Khách)",
		email: `${userId}@student.ahademy.vn`,
		accountRole: "student",
		gradeOrTrack: "grade_12",
		schoolName: "THPT Chuyên Hà Nội - Amsterdam",
		focusSubjects: ["math", "physics", "chemistry"],
		teacherVerificationStatus: "none"
	}
}

export function formatAcademicIdentityBadge(
	profile: UserAcademicProfile,
	level: number,
	locale: "vi" | "en" = "vi"
): string {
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
