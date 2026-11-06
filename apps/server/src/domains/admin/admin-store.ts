import type { AuthUserActor } from "@ahademy/auth"
import type { CurriculumIndexRepositoryService } from "@ahademy/database"
import {
	AdminRpcs,
	type BanUserResult,
	type CommunityPostRecord,
	type ConceptId,
	type ConceptPack,
	type ConceptSummary,
	type DeleteConceptPackResult,
	type ForbiddenAdminError,
	type InvalidBackwardGraphError,
	type InvalidStemBlockError,
	type MockExam,
	type MockExamSummary,
	type Subject,
	type TeacherVerificationDecision,
	type TeacherVerificationRequestRecord,
	type ThreadId,
	type UserBannedError,
	UserId
} from "@ahademy/domain"
import { Context, Effect } from "effect"
import type { R2ContentPackReader } from "../storage/r2-pack-reader"

export const DEFAULT_SERVER_ADMIN_ACTOR: AuthUserActor = {
	id: UserId.makeUnsafe("user-admin-1"),
	email: "admin@ahademy.vn",
	role: "admin",
	banned: false
}

export interface AdminSeedState {
	readonly users?: ReadonlyArray<AuthUserActor> | undefined
	readonly packs?: ReadonlyArray<ConceptPack> | undefined
	readonly sharedPacksMap?: Map<ConceptId, ConceptPack> | undefined
	readonly exams?: ReadonlyArray<MockExam> | undefined
	readonly posts?: ReadonlyArray<CommunityPostRecord> | undefined
	readonly indexRepo?: CurriculumIndexRepositoryService | undefined
	readonly r2Reader?: R2ContentPackReader | undefined
}

export class AdminStore extends Context.Service<
	AdminStore,
	{
		readonly upsertConceptPack: (
			actorUserId: UserId,
			pack: ConceptPack
		) => Effect.Effect<
			ConceptSummary,
			| ForbiddenAdminError
			| UserBannedError
			| InvalidBackwardGraphError
			| InvalidStemBlockError
		>
		readonly deleteConceptPack: (
			actorUserId: UserId,
			conceptId: ConceptId
		) => Effect.Effect<
			DeleteConceptPackResult,
			ForbiddenAdminError | UserBannedError
		>
		readonly upsertMockExam: (
			actorUserId: UserId,
			exam: MockExam
		) => Effect.Effect<
			MockExamSummary,
			ForbiddenAdminError | UserBannedError | InvalidStemBlockError
		>
		readonly updateCommunityPost: (input: {
			readonly actorUserId: UserId
			readonly threadId: ThreadId
			readonly title: string
			readonly bodyMarkdown: string
			readonly isHidden: boolean
		}) => Effect.Effect<
			CommunityPostRecord,
			ForbiddenAdminError | UserBannedError | InvalidStemBlockError
		>
		readonly banUserAccount: (input: {
			readonly actorUserId: UserId
			readonly targetUserId: UserId
			readonly banReason: string
			readonly hideUserContributions: boolean
		}) => Effect.Effect<BanUserResult, ForbiddenAdminError | UserBannedError>
		readonly unbanUserAccount: (input: {
			readonly actorUserId: UserId
			readonly targetUserId: UserId
		}) => Effect.Effect<BanUserResult, ForbiddenAdminError | UserBannedError>
		readonly requestTeacherVerification: (input: {
			readonly userId: UserId
			readonly displayName: string
			readonly email: string
			readonly schoolName: string
			readonly focusSubjects: ReadonlyArray<Subject>
			readonly credentialNote: string
			readonly submittedAtEpochMs: number
		}) => Effect.Effect<TeacherVerificationRequestRecord, UserBannedError>
		readonly reviewTeacherVerification: (input: {
			readonly actorUserId: UserId
			readonly targetUserId: UserId
			readonly decision: TeacherVerificationDecision
			readonly reviewNote?: string | undefined
			readonly reviewedAtEpochMs: number
		}) => Effect.Effect<
			TeacherVerificationRequestRecord,
			ForbiddenAdminError | UserBannedError
		>
		readonly listTeacherVerificationRequests: (
			actorUserId: UserId
		) => Effect.Effect<
			ReadonlyArray<TeacherVerificationRequestRecord>,
			ForbiddenAdminError | UserBannedError
		>
		readonly listCommunityPosts: () => Effect.Effect<
			ReadonlyArray<CommunityPostRecord>
		>
		readonly getUser: (
			userId: UserId
		) => Effect.Effect<AuthUserActor | undefined>
	}
>()("@ahademy/server/AdminStore") {}

export const AdminRpcHandlersLive = AdminRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* AdminStore
		return {
			UpsertConceptPack: ({ actorUserId, pack }) =>
				store.upsertConceptPack(actorUserId, pack),
			DeleteConceptPack: ({ actorUserId, conceptId }) =>
				store.deleteConceptPack(actorUserId, conceptId),
			UpsertMockExam: ({ actorUserId, exam }) =>
				store.upsertMockExam(actorUserId, exam),
			UpdateCommunityPost: (payload) => store.updateCommunityPost(payload),
			BanUserAccount: (payload) => store.banUserAccount(payload),
			UnbanUserAccount: (payload) => store.unbanUserAccount(payload),
			RequestTeacherVerification: (payload) =>
				store.requestTeacherVerification(payload),
			ReviewTeacherVerification: (payload) =>
				store.reviewTeacherVerification(payload),
			ListTeacherVerificationRequests: ({ actorUserId }) =>
				store.listTeacherVerificationRequests(actorUserId)
		}
	})
)
