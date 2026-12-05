import { Schema } from "effect"
import {
	ALL_STUDENT_GRADE_TRACKS,
	type ConceptSearchCriteria,
	ConceptSearchDifficultyFilter,
	DEFAULT_CONCEPT_SEARCH_CRITERIA,
	type EducationStage,
	formatGradeOrTrackLabel,
	formatSubjectLabel,
	GRADE_TRACK_EN_LABELS,
	GRADE_TRACK_VI_LABELS,
	resolveEducationStageForGradeTrack,
	StudentGradeTrack,
	Subject
} from "../../curriculum"
import { UserId } from "../../ids"
import { TeacherVerificationStatus } from "../../rpc/admin-rpcs"
import { IsoDateString } from "../schedule/schema"

export {
	ALL_STUDENT_GRADE_TRACKS,
	formatGradeOrTrackLabel,
	GRADE_TRACK_EN_LABELS,
	GRADE_TRACK_VI_LABELS,
	resolveEducationStageForGradeTrack,
	StudentGradeTrack
}

export const AccountRole = Schema.Literals(["student", "teacher", "admin"])
export type AccountRole = typeof AccountRole.Type

export const ProfileAuthStatus = Schema.Literals(["guest", "authenticated"])
export type ProfileAuthStatus = typeof ProfileAuthStatus.Type

export const PreferredDifficultyFilter = ConceptSearchDifficultyFilter
export type PreferredDifficultyFilter = ConceptSearchDifficultyFilter

export const CanonicalAvatarFrameId = Schema.Literals([
	"rank-iron",
	"rank-bronze",
	"rank-silver",
	"rank-gold",
	"rank-platinum",
	"rank-diamond",
	"rank-master",
	"verified-educator-seal"
])
export type CanonicalAvatarFrameId = typeof CanonicalAvatarFrameId.Type

export const ALL_CANONICAL_AVATAR_FRAME_IDS: ReadonlyArray<CanonicalAvatarFrameId> =
	[
		"rank-iron",
		"rank-bronze",
		"rank-silver",
		"rank-gold",
		"rank-platinum",
		"rank-diamond",
		"rank-master",
		"verified-educator-seal"
	]

export const AvatarFrameId = Schema.Literals([
	"rank-iron",
	"rank-bronze",
	"rank-silver",
	"rank-gold",
	"rank-platinum",
	"rank-diamond",
	"rank-master",
	"verified-educator-seal",
	"blueprint-starter",
	"copper-circuit",
	"emerald-prism",
	"solar-laurel",
	"celestial-scholar"
])
export type AvatarFrameId = typeof AvatarFrameId.Type

const LEGACY_FRAME_UPGRADE_MAP = {
	"blueprint-starter": "rank-iron",
	"copper-circuit": "rank-bronze",
	"emerald-prism": "rank-silver",
	"solar-laurel": "rank-gold",
	"celestial-scholar": "rank-master"
} as const satisfies Record<
	Exclude<AvatarFrameId, CanonicalAvatarFrameId>,
	CanonicalAvatarFrameId
>

export function normalizeAvatarFrameId(
	frameId: AvatarFrameId
): CanonicalAvatarFrameId {
	switch (frameId) {
		case "blueprint-starter":
		case "copper-circuit":
		case "emerald-prism":
		case "solar-laurel":
		case "celestial-scholar":
			return LEGACY_FRAME_UPGRADE_MAP[frameId]
		default:
			return frameId
	}
}

export const AvatarAccessoryId = Schema.Literals([
	"none",
	"stem-sprout",
	"logic-goggles",
	"newton-prism",
	"victory-crown",
	"scholar-mortarboard"
])
export type AvatarAccessoryId = typeof AvatarAccessoryId.Type

export const CustomExamCountdown = Schema.Struct({
	title: Schema.String,
	examDate: IsoDateString
})
export type CustomExamCountdown = typeof CustomExamCountdown.Type

export const UserAcademicProfile = Schema.Struct({
	userId: UserId,
	displayName: Schema.String,
	email: Schema.String,
	accountRole: AccountRole,
	gradeOrTrack: StudentGradeTrack,
	schoolName: Schema.String,
	targetSchoolName: Schema.optional(Schema.String),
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
	avatarUrl: Schema.optional(Schema.String),
	avatarFrameId: Schema.optional(AvatarFrameId),
	avatarAccessoryId: Schema.optional(AvatarAccessoryId),
	pinnedBadgeId: Schema.optional(Schema.String),
	focusedTopicSlugs: Schema.optional(Schema.Array(Schema.String)),
	preferredDifficulty: Schema.optional(PreferredDifficultyFilter),
	preferProfileFilterOnHome: Schema.optional(Schema.Boolean),
	birthDate: Schema.optional(IsoDateString),
	customExamCountdown: Schema.optional(CustomExamCountdown)
})
export type UserAcademicProfile = typeof UserAcademicProfile.Type

export function normalizeOptionalSchoolName(
	value: string | null | undefined
): string | undefined {
	if (value === undefined || value === null) {
		return undefined
	}
	const trimmed = value.trim()
	return trimmed.length > 0 ? trimmed : undefined
}

const RELATIVE_AVATAR_URL_PATTERN =
	/^\/api\/avatars\/[A-Za-z0-9][A-Za-z0-9_-]{0,127}\/[a-z0-9][a-z0-9_-]{7,63}\.(?:png|jpg|webp)$/

const hasAsciiControlChar = (value: string): boolean => {
	for (let index = 0; index < value.length; index += 1) {
		const code = value.charCodeAt(index)
		if (code <= 0x1f || code === 0x7f) {
			return true
		}
	}
	return false
}

export function normalizeOptionalAvatarUrl(
	value: string | null | undefined
): string | undefined {
	if (value === undefined || value === null) {
		return undefined
	}
	const trimmed = value.trim()
	if (
		trimmed.length === 0 ||
		hasAsciiControlChar(trimmed) ||
		trimmed.includes("\\") ||
		trimmed.includes("..")
	) {
		return undefined
	}
	if (trimmed.startsWith("/")) {
		return RELATIVE_AVATAR_URL_PATTERN.test(trimmed) ? trimmed : undefined
	}
	const parsed = URL.parse(trimmed)
	if (
		parsed === null ||
		parsed.username.length > 0 ||
		parsed.password.length > 0
	) {
		return undefined
	}
	if (parsed.protocol === "https:") {
		return trimmed
	}
	if (
		parsed.protocol === "http:" &&
		(parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
	) {
		return trimmed
	}
	return undefined
}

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

export interface BannedActorLike {
	readonly banned?: boolean | null | undefined
	readonly banExpires?: Date | string | null | undefined
}

export function isActorCurrentlyBanned(
	actor: BannedActorLike,
	nowEpochMs: number = Date.now()
): boolean {
	if (actor.banned !== true) {
		return false
	}
	const rawExpires = actor.banExpires
	if (rawExpires instanceof Date) {
		const expiresAtMs = rawExpires.getTime()
		if (Number.isFinite(expiresAtMs) && expiresAtMs <= nowEpochMs) {
			return false
		}
	} else if (typeof rawExpires === "string" && rawExpires.trim().length > 0) {
		const expiresAtMs = Date.parse(rawExpires)
		if (Number.isFinite(expiresAtMs) && expiresAtMs <= nowEpochMs) {
			return false
		}
	}
	return true
}

export interface AdminGuardActor {
	readonly role: AccountRole | "guest"
	readonly banned?: boolean | undefined
	readonly banExpires?: Date | string | null | undefined
	readonly banReason?: string | undefined
}

export type AdminRouteGuardDecision =
	| {
			readonly allowed: true
	  }
	| {
			readonly allowed: false
			readonly reason: "unauthenticated"
			readonly message: string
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
		return {
			allowed: false,
			reason: "unauthenticated",
			message:
				locale === "en"
					? "Please sign in with an administrator account to access Ahademy Studio."
					: "Vui lòng đăng nhập bằng tài khoản Quản trị viên để truy cập Ahademy Studio."
		}
	}
	if (isActorCurrentlyBanned(actor)) {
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
			? formatSubjectLabel(primarySubject, locale)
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

function areReadonlyStringArraysEqual(
	left: ReadonlyArray<string>,
	right: ReadonlyArray<string>
): boolean {
	return (
		left.length === right.length &&
		left.every((item, index) => item === right[index])
	)
}

export function areProfileLearningPreferencesEqual(
	left: UserAcademicProfile,
	right: UserAcademicProfile
): boolean {
	return (
		left.userId === right.userId &&
		isGuestAcademicProfile(left) === isGuestAcademicProfile(right) &&
		left.onboardingCompleted === right.onboardingCompleted &&
		left.gradeOrTrack === right.gradeOrTrack &&
		areReadonlyStringArraysEqual(left.focusSubjects, right.focusSubjects) &&
		areReadonlyStringArraysEqual(
			left.focusedTopicSlugs ?? [],
			right.focusedTopicSlugs ?? []
		) &&
		(left.preferredDifficulty ?? "all") ===
			(right.preferredDifficulty ?? "all") &&
		left.preferProfileFilterOnHome === right.preferProfileFilterOnHome
	)
}

export interface HomeSearchProfileSyncState {
	readonly criteria: ConceptSearchCriteria
	readonly isUsingPreferences: boolean
	readonly syncedProfile: UserAcademicProfile
}

export function createInitialHomeSearchProfileSyncState(
	profile: UserAcademicProfile,
	initialSelectedStage: "all" | EducationStage = "all",
	initialSelectedSubject: "all" | Subject = "all"
): HomeSearchProfileSyncState {
	const hasExplicitInitialFilterProps =
		initialSelectedStage !== "all" || initialSelectedSubject !== "all"
	if (hasExplicitInitialFilterProps) {
		return {
			criteria: {
				...DEFAULT_CONCEPT_SEARCH_CRITERIA,
				stage: initialSelectedStage,
				subjects:
					initialSelectedSubject === "all" ? [] : [initialSelectedSubject]
			},
			isUsingPreferences: false,
			syncedProfile: profile
		}
	}
	if (hasSavedLearningPreferences(profile)) {
		return {
			criteria: deriveConceptSearchCriteriaFromProfile(profile),
			isUsingPreferences: true,
			syncedProfile: profile
		}
	}
	return {
		criteria: DEFAULT_CONCEPT_SEARCH_CRITERIA,
		isUsingPreferences: false,
		syncedProfile: profile
	}
}

export function reconcileHomeSearchCriteriaWithProfile(
	current: HomeSearchProfileSyncState,
	nextProfile: UserAcademicProfile,
	hasExplicitInitialFilterProps: boolean
): HomeSearchProfileSyncState {
	if (areProfileLearningPreferencesEqual(nextProfile, current.syncedProfile)) {
		return current
	}
	if (hasExplicitInitialFilterProps) {
		return {
			...current,
			syncedProfile: nextProfile
		}
	}
	if (hasSavedLearningPreferences(nextProfile)) {
		return {
			criteria: deriveConceptSearchCriteriaFromProfile(nextProfile),
			isUsingPreferences: true,
			syncedProfile: nextProfile
		}
	}
	if (
		nextProfile.preferProfileFilterOnHome === false ||
		current.isUsingPreferences ||
		nextProfile.userId !== current.syncedProfile.userId ||
		isGuestAcademicProfile(nextProfile) !==
			isGuestAcademicProfile(current.syncedProfile)
	) {
		return {
			criteria: DEFAULT_CONCEPT_SEARCH_CRITERIA,
			isUsingPreferences: false,
			syncedProfile: nextProfile
		}
	}
	return {
		...current,
		syncedProfile: nextProfile
	}
}

export type VietnamSchoolStage = Exclude<EducationStage, "university">

export function deriveSchoolStageFromGradeTrack(
	gradeOrTrack: StudentGradeTrack
): VietnamSchoolStage {
	const stage = resolveEducationStageForGradeTrack(gradeOrTrack)
	return stage === "university" ? "high_school" : stage
}

export type TargetSchoolPickerMode =
	| {
			readonly kind: "k12_catalog"
			readonly targetStage: VietnamSchoolStage
	  }
	| {
			readonly kind: "university_free_text"
	  }

export function resolveTargetSchoolPickerMode(
	gradeOrTrack: StudentGradeTrack
): TargetSchoolPickerMode {
	const stage = resolveEducationStageForGradeTrack(gradeOrTrack)
	if (stage === "primary") {
		return { kind: "k12_catalog", targetStage: "middle" }
	}
	if (stage === "middle") {
		return { kind: "k12_catalog", targetStage: "high_school" }
	}
	// VIETNAM_SCHOOL_CATALOG only lists K-12 schools, so high school / university tracks use free text.
	return { kind: "university_free_text" }
}
