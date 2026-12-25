import { type AuthUserActor } from "@ahademy/auth"
import type {
	AhademyDrizzleDatabase,
	CurriculumIndexRepositoryService
} from "@ahademy/database"
import {
	AdminRpcs,
	type BanUserResult,
	type CommunityAnalogyId,
	type CommunityAnalogyRecord,
	type CommunityPostRecord,
	type ConceptId,
	type ConceptPack,
	type ConceptSummary,
	type DeleteConceptPackResult,
	type ExamId,
	type ForbiddenAdminError,
	type ForumThread,
	type InvalidBackwardGraphError,
	type InvalidStemBlockError,
	type MockExam,
	type MockExamSummary,
	type Subject,
	type TeacherVerificationDecision,
	type TeacherVerificationRequestRecord,
	type ThreadId,
	type ThreadNotFoundError,
	type UserBannedError,
	UserId
} from "@ahademy/domain"
import { Context, Effect, Option, Schema } from "effect"
import type { R2ContentPackReader } from "../storage/r2-pack-reader"
import {
	CurrentAuthActor,
	requireVerifiedRpcAdminActor,
	requireVerifiedRpcUserActor,
	RpcSessionAuth
} from "./current-auth-actor"

export const DEFAULT_SERVER_ADMIN_ACTOR: AuthUserActor = {
	id: UserId.makeUnsafe("user-admin-1"),
	email: "admin@ahademy.vn",
	role: "admin",
	banned: false
}

export interface AdminSeedState {
	readonly users?: ReadonlyArray<AuthUserActor> | undefined
	readonly sharedUsersMap?: Map<UserId, AuthUserActor> | undefined
	readonly packs?: ReadonlyArray<ConceptPack> | undefined
	readonly sharedPacksMap?: Map<ConceptId, ConceptPack> | undefined
	readonly exams?: ReadonlyArray<MockExam> | undefined
	readonly sharedExamsMap?: Map<ExamId, MockExam> | undefined
	readonly sharedExamUpdatedAtById?: Map<ExamId, number> | undefined
	readonly posts?: ReadonlyArray<CommunityPostRecord> | undefined
	readonly sharedThreadsMap?: Map<ThreadId, ForumThread> | undefined
	readonly sharedAnalogiesMap?:
		| Map<CommunityAnalogyId, CommunityAnalogyRecord>
		| undefined
	readonly indexRepo?: CurriculumIndexRepositoryService | undefined
	readonly r2Reader?: R2ContentPackReader | undefined
	readonly db?: AhademyDrizzleDatabase | undefined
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
			| ForbiddenAdminError
			| UserBannedError
			| InvalidStemBlockError
			| ThreadNotFoundError
		>
		readonly banUserAccount: (input: {
			readonly actorUserId: UserId
			readonly targetUserId: UserId
			readonly banReason: string
			readonly hideUserContributions: boolean
			readonly banExpiresInSeconds?: number | undefined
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

const decodeOptionalBanExpiresInSeconds = Schema.decodeUnknownOption(
	Schema.Finite
)

export const AdminRpcHandlersLive = AdminRpcs.toLayer(
	Effect.gen(function*() {
		const store = yield* AdminStore
		const sessionAuth = yield* RpcSessionAuth

		const withVerifiedAdmin = <A, E>(
			rpcHeaders: Readonly<Record<string, string>>,
			run: (verifiedAdmin: AuthUserActor) => Effect.Effect<A, E>
		): Effect.Effect<A, E | ForbiddenAdminError | UserBannedError> =>
			Effect.gen(function*() {
				const verifiedAdmin = yield* requireVerifiedRpcAdminActor(
					sessionAuth,
					rpcHeaders
				)
				return yield* run(verifiedAdmin).pipe(
					Effect.provideService(CurrentAuthActor, {
						_tag: "VerifiedSession",
						actor: Option.some(verifiedAdmin)
					})
				)
			})

		return {
			UpsertConceptPack: ({ pack }, { headers }) =>
				withVerifiedAdmin(headers, (admin) =>
					store.upsertConceptPack(admin.id, pack)
				),
			DeleteConceptPack: ({ conceptId }, { headers }) =>
				withVerifiedAdmin(headers, (admin) =>
					store.deleteConceptPack(admin.id, conceptId)
				),
			UpsertMockExam: ({ exam }, { headers }) =>
				withVerifiedAdmin(headers, (admin) =>
					store.upsertMockExam(admin.id, exam)
				),
			UpdateCommunityPost: (payload, { headers }) =>
				withVerifiedAdmin(headers, (admin) =>
					store
						.updateCommunityPost({
							...payload,
							actorUserId: admin.id
						})
						.pipe(
							Effect.catchTag("ThreadNotFoundError", (err) => Effect.die(err))
						)
				),
			BanUserAccount: (payload, { headers }) =>
				withVerifiedAdmin(headers, (admin) => {
					const banExpiresInSeconds =
						"banExpiresInSeconds" in payload
							? Option.getOrUndefined(
									decodeOptionalBanExpiresInSeconds(payload.banExpiresInSeconds)
								)
							: undefined
					return store.banUserAccount({
						...payload,
						actorUserId: admin.id,
						...(banExpiresInSeconds !== undefined
							? { banExpiresInSeconds }
							: {})
					})
				}),
			UnbanUserAccount: (payload, { headers }) =>
				withVerifiedAdmin(headers, (admin) =>
					store.unbanUserAccount({
						...payload,
						actorUserId: admin.id
					})
				),
			RequestTeacherVerification: (payload, { headers }) =>
				Effect.gen(function*() {
					const actor = yield* requireVerifiedRpcUserActor(sessionAuth, headers)
					return yield* store.requestTeacherVerification({
						...payload,
						userId: actor.id,
						email: actor.email
					})
				}),
			ReviewTeacherVerification: (payload, { headers }) =>
				withVerifiedAdmin(headers, (admin) =>
					store.reviewTeacherVerification({
						...payload,
						actorUserId: admin.id
					})
				),
			ListTeacherVerificationRequests: (_payload, { headers }) =>
				withVerifiedAdmin(headers, (admin) =>
					store.listTeacherVerificationRequests(admin.id)
				)
		}
	})
)
