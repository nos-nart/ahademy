import { type AuthUserActor, requireAdminActor } from "@ahademy/auth"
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
	UserBannedError,
	UserId
} from "@ahademy/domain"
import { Context, Effect, Option } from "effect"
import type { R2ContentPackReader } from "../storage/r2-pack-reader"
import {
	CurrentAuthActor,
	RpcSessionAuth,
	toWebHeadersFromRpcHeaders
} from "./current-auth-actor"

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
		const sessionAuth = yield* RpcSessionAuth

		const withVerifiedAdmin = <A, E>(
			rpcHeaders: Readonly<Record<string, string>>,
			run: (verifiedAdmin: AuthUserActor) => Effect.Effect<A, E>
		): Effect.Effect<A, E | ForbiddenAdminError | UserBannedError> =>
			Effect.gen(function*() {
				const actorOpt = yield* sessionAuth.resolveSessionActor(
					toWebHeadersFromRpcHeaders(rpcHeaders)
				)
				const verifiedAdmin = yield* requireAdminActor(
					Option.getOrUndefined(actorOpt)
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
					store.updateCommunityPost({
						...payload,
						actorUserId: admin.id
					})
				),
			BanUserAccount: (payload, { headers }) =>
				withVerifiedAdmin(headers, (admin) =>
					store.banUserAccount({
						...payload,
						actorUserId: admin.id
					})
				),
			UnbanUserAccount: (payload, { headers }) =>
				withVerifiedAdmin(headers, (admin) =>
					store.unbanUserAccount({
						...payload,
						actorUserId: admin.id
					})
				),
			RequestTeacherVerification: (payload, { headers }) =>
				Effect.gen(function*() {
					const actorOpt = yield* sessionAuth.resolveSessionActor(
						toWebHeadersFromRpcHeaders(headers)
					)
					if (Option.isSome(actorOpt)) {
						const actor = actorOpt.value
						if (actor.banned === true) {
							return yield* new UserBannedError({
								userId: actor.id,
								banReason: actor.banReason ?? "Account is banned"
							})
						}
						return yield* store.requestTeacherVerification({
							...payload,
							userId: actor.id
						})
					}
					return yield* store.requestTeacherVerification(payload)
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
