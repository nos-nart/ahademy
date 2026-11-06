import {
	type AuthUserActor,
	requireAdminActor
} from "@ahademy/auth"
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	type CurriculumIndexRepositoryService,
	DatabaseClient,
	makeDrizzleCurriculumIndexRepository,
	makeInMemoryCurriculumIndexRepository,
	r2KeyForConceptPack,
	r2KeyForExamPack
} from "@ahademy/database"
import {
	AdminRpcs,
	type BanUserResult,
	type CommunityPostRecord,
	type ConceptId,
	ConceptPack,
	type ConceptSummary,
	type DeleteConceptPackResult,
	type ExamId,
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
	UserId,
	validateBackwardTree,
	validateMarkdownStemBlocks
} from "@ahademy/domain"
import { Context, Effect, Layer, Schema } from "effect"
import {
	type CurriculumStore,
	makeBackedCurriculumStoreLayer
} from "./curriculum-service"
import {
	makeInMemoryR2Bucket,
	makeR2ContentPackReader,
	type R2BucketLike,
	type R2ContentPackReader
} from "./r2-pack-reader"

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

export const makeInMemoryAdminStoreLayer = (
	seed: AdminSeedState = {}
): Layer.Layer<AdminStore> => {
	const usersById = new Map<UserId, AuthUserActor>(
		(seed.users ?? []).map((user) => [user.id, user])
	)
	const packsById =
		seed.sharedPacksMap ??
		new Map<ConceptId, ConceptPack>(
			(seed.packs ?? []).map((pack) => [pack.conceptId, pack])
		)
	for (const pack of seed.packs ?? []) {
		packsById.set(pack.conceptId, pack)
	}
	const examsById = new Map<ExamId, MockExam>(
		(seed.exams ?? []).map((exam) => [exam.examId, exam])
	)
	const postsById = new Map<ThreadId, CommunityPostRecord>(
		(seed.posts ?? []).map((post) => [post.threadId, post])
	)
	const teacherRequestsByUserId = new Map<
		UserId,
		TeacherVerificationRequestRecord
	>()

	const verifyAdmin = (actorUserId: UserId) =>
		requireAdminActor(usersById.get(actorUserId))

	return Layer.succeed(AdminStore, {
		upsertConceptPack: (actorUserId, pack) =>
			Effect.gen(function*() {
				yield* verifyAdmin(actorUserId)
				yield* validateBackwardTree(pack.backwardTree)
				yield* validateMarkdownStemBlocks(pack.realWorldHook.explanationMarkdown)
				yield* validateMarkdownStemBlocks(pack.analogyBlock.bodyMarkdown)
				if (pack.eli5Block !== undefined) {
					yield* validateMarkdownStemBlocks(pack.eli5Block.bodyMarkdown)
				}
				packsById.set(pack.conceptId, pack)
				if (seed.r2Reader !== undefined) {
					const r2Key = yield* seed.r2Reader.writeConceptPack(pack)
					if (seed.indexRepo !== undefined) {
						yield* seed.indexRepo.upsertConceptIndexRow({
							conceptId: pack.conceptId,
							stage: pack.stage,
							gradeOrTrack: pack.gradeOrTrack,
							subject: pack.subject,
							topicSlug: pack.topicSlug,
							title: pack.title,
							r2Key,
							version: pack.version
						})
					}
				} else if (seed.indexRepo !== undefined) {
					yield* seed.indexRepo.upsertConceptIndexRow({
						conceptId: pack.conceptId,
						stage: pack.stage,
						gradeOrTrack: pack.gradeOrTrack,
						subject: pack.subject,
						topicSlug: pack.topicSlug,
						title: pack.title,
						r2Key: r2KeyForConceptPack(pack.conceptId, pack.version),
						version: pack.version
					})
				}
				return {
					conceptId: pack.conceptId,
					stage: pack.stage,
					gradeOrTrack: pack.gradeOrTrack,
					subject: pack.subject,
					topicSlug: pack.topicSlug,
					title: pack.title,
					version: pack.version
				}
			}),
		deleteConceptPack: (actorUserId, conceptId) =>
			Effect.gen(function*() {
				yield* verifyAdmin(actorUserId)
				const seedPack = HIGH_SCHOOL_SEED_PACKS.find(
					(item) => item.conceptId === conceptId
				)
				if (seedPack !== undefined) {
					packsById.set(conceptId, seedPack)
					if (seed.r2Reader !== undefined) {
						const r2Key = yield* seed.r2Reader.writeConceptPack(seedPack)
						if (seed.indexRepo !== undefined) {
							yield* seed.indexRepo.upsertConceptIndexRow({
								conceptId: seedPack.conceptId,
								stage: seedPack.stage,
								gradeOrTrack: seedPack.gradeOrTrack,
								subject: seedPack.subject,
								topicSlug: seedPack.topicSlug,
								title: seedPack.title,
								r2Key,
								version: seedPack.version
							})
						}
					}
					return {
						conceptId,
						deleted: true
					}
				}

				const existedInMap = packsById.delete(conceptId)
				let existedInIndex = false
				if (seed.indexRepo !== undefined) {
					const existingRow = yield* seed.indexRepo.getConceptIndexRow(conceptId)
					if (existingRow !== undefined && seed.r2Reader !== undefined) {
						yield* seed.r2Reader.deleteConceptPack(
							conceptId,
							existingRow.version
						)
					}
					existedInIndex = yield* seed.indexRepo.deleteConceptIndexRow(conceptId)
				}
				return {
					conceptId,
					deleted: existedInMap || existedInIndex
				}
			}),
		upsertMockExam: (actorUserId, exam) =>
			Effect.gen(function*() {
				yield* verifyAdmin(actorUserId)
				for (const question of exam.questions) {
					yield* validateMarkdownStemBlocks(question.promptMarkdown)
					yield* validateMarkdownStemBlocks(question.explanationMarkdown)
					if (question._tag === "TrueFalseClusterQuestion") {
						for (const statement of question.statements) {
							yield* validateMarkdownStemBlocks(statement.textMarkdown)
						}
					}
				}
				examsById.set(exam.examId, exam)
				if (seed.r2Reader !== undefined) {
					const r2Key = yield* seed.r2Reader.writeExamPack(exam)
					if (seed.indexRepo !== undefined) {
						yield* seed.indexRepo.upsertExamIndexRow({
							examId: exam.examId,
							stage: exam.stage,
							gradeOrTrack: exam.gradeOrTrack,
							subject: exam.subject,
							examCategory: "mock_exam",
							title: exam.title,
							durationSeconds: exam.durationSeconds,
							r2Key,
							version: exam.version
						})
					}
				} else if (seed.indexRepo !== undefined) {
					yield* seed.indexRepo.upsertExamIndexRow({
						examId: exam.examId,
						stage: exam.stage,
						gradeOrTrack: exam.gradeOrTrack,
						subject: exam.subject,
						examCategory: "mock_exam",
						title: exam.title,
						durationSeconds: exam.durationSeconds,
						r2Key: r2KeyForExamPack(exam.examId, exam.version),
						version: exam.version
					})
				}
				return {
					examId: exam.examId,
					title: exam.title,
					stage: exam.stage,
					gradeOrTrack: exam.gradeOrTrack,
					subject: exam.subject,
					durationSeconds: exam.durationSeconds,
					questionCount: exam.questions.length,
					version: exam.version
				}
			}),
		updateCommunityPost: (input) =>
			Effect.gen(function*() {
				yield* verifyAdmin(input.actorUserId)
				yield* validateMarkdownStemBlocks(input.bodyMarkdown)
				const existing = postsById.get(input.threadId)
				const updated: CommunityPostRecord = {
					threadId: input.threadId,
					authorId: existing?.authorId ?? input.actorUserId,
					title: input.title,
					bodyMarkdown: input.bodyMarkdown,
					isHidden: input.isHidden
				}
				postsById.set(input.threadId, updated)
				return updated
			}),
		banUserAccount: (input) =>
			Effect.gen(function*() {
				yield* verifyAdmin(input.actorUserId)
				const target = usersById.get(input.targetUserId)
				usersById.set(input.targetUserId, {
					...target,
					id: input.targetUserId,
					email: target?.email ?? `${input.targetUserId}@ahademy.local`,
					role: target?.role ?? "user",
					banned: true,
					banReason: input.banReason
				})
				let hiddenPostCount = 0
				if (input.hideUserContributions) {
					for (const [id, post] of postsById.entries()) {
						if (post.authorId === input.targetUserId && !post.isHidden) {
							postsById.set(id, { ...post, isHidden: true })
							hiddenPostCount += 1
						}
					}
				}
				return {
					userId: input.targetUserId,
					banned: true,
					banReason: input.banReason,
					hiddenPostCount
				}
			}),
		unbanUserAccount: (input) =>
			Effect.gen(function*() {
				yield* verifyAdmin(input.actorUserId)
				const target = usersById.get(input.targetUserId)
				const { banReason: _omittedBanReason, ...restTarget } = target ?? {}
				usersById.set(input.targetUserId, {
					...restTarget,
					id: input.targetUserId,
					email: target?.email ?? `${input.targetUserId}@ahademy.local`,
					role: target?.role ?? "user",
					banned: false
				})
				return {
					userId: input.targetUserId,
					banned: false,
					banReason: "",
					hiddenPostCount: 0
				}
			}),
		requestTeacherVerification: (input) =>
			Effect.gen(function*() {
				const existingUser = usersById.get(input.userId)
				if (existingUser?.banned) {
					return yield* new UserBannedError({
						userId: input.userId,
						banReason: existingUser.banReason ?? "Tai khoan da bi khoa"
					})
				}
				const record: TeacherVerificationRequestRecord = {
					userId: input.userId,
					displayName: input.displayName,
					email: input.email,
					schoolName: input.schoolName,
					focusSubjects: [...input.focusSubjects],
					credentialNote: input.credentialNote,
					status: "pending",
					submittedAtEpochMs: input.submittedAtEpochMs
				}
				teacherRequestsByUserId.set(input.userId, record)
				return record
			}),
		reviewTeacherVerification: (input) =>
			Effect.gen(function*() {
				yield* verifyAdmin(input.actorUserId)
				const existing = teacherRequestsByUserId.get(input.targetUserId)
				const updated: TeacherVerificationRequestRecord = {
					userId: input.targetUserId,
					displayName: existing?.displayName ?? input.targetUserId,
					email:
						existing?.email ?? `${input.targetUserId}@teacher.ahademy.vn`,
					schoolName: existing?.schoolName ?? "Trường THPT",
					focusSubjects: existing?.focusSubjects ?? ["math"],
					credentialNote:
						existing?.credentialNote ?? "Xác thực bởi Quản trị viên",
					status: input.decision,
					submittedAtEpochMs:
						existing?.submittedAtEpochMs ?? input.reviewedAtEpochMs,
					reviewedByAdminId: input.actorUserId,
					reviewedAtEpochMs: input.reviewedAtEpochMs,
					...(input.reviewNote !== undefined
						? { reviewNote: input.reviewNote }
						: {})
				}
				teacherRequestsByUserId.set(input.targetUserId, updated)
				return updated
			}),
		listTeacherVerificationRequests: (actorUserId) =>
			Effect.gen(function*() {
				yield* verifyAdmin(actorUserId)
				return Array.from(teacherRequestsByUserId.values())
			}),
		listCommunityPosts: () =>
			Effect.sync(() => Array.from(postsById.values())),
		getUser: (userId) =>
			Effect.sync(() => usersById.get(userId))
	})
}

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

const encodeSeedConceptPack = Schema.encodeSync(
	Schema.fromJsonString(ConceptPack)
)

export const makeSharedCurriculumAndAdminStoreLayers = (
	seed: AdminSeedState = {}
): Layer.Layer<AdminStore | CurriculumStore> => {
	const initialPacks = seed.packs ?? HIGH_SCHOOL_SEED_PACKS
	const sharedPacksMap =
		seed.sharedPacksMap ??
		new Map<ConceptId, ConceptPack>(
			initialPacks.map((pack) => [pack.conceptId, pack])
		)
	const initialR2Objects: Record<string, string> = {}
	for (const pack of initialPacks) {
		initialR2Objects[r2KeyForConceptPack(pack.conceptId, pack.version)] =
			encodeSeedConceptPack(pack)
	}
	const r2Reader =
		seed.r2Reader ??
		makeR2ContentPackReader(makeInMemoryR2Bucket(initialR2Objects))
	const indexRepo =
		seed.indexRepo ??
		makeInMemoryCurriculumIndexRepository({
			concepts: initialPacks.map((pack) => ({
				conceptId: pack.conceptId,
				stage: pack.stage,
				gradeOrTrack: pack.gradeOrTrack,
				subject: pack.subject,
				topicSlug: pack.topicSlug,
				title: pack.title,
				r2Key: r2KeyForConceptPack(pack.conceptId, pack.version),
				version: pack.version,
				updatedAt: new Date("2026-11-05T00:00:00.000Z")
			}))
		})
	const seededUsers = seed.users ?? [DEFAULT_SERVER_ADMIN_ACTOR]

	return Layer.merge(
		makeInMemoryAdminStoreLayer({
			...seed,
			users: seededUsers,
			packs: initialPacks,
			sharedPacksMap,
			indexRepo,
			r2Reader
		}),
		makeBackedCurriculumStoreLayer({
			indexRepo,
			r2Reader,
			fallbackPacksById: sharedPacksMap
		})
	)
}

export const makeDrizzleAndR2CurriculumAdminLayers = (
	r2Bucket: R2BucketLike,
	seed: AdminSeedState = {}
): Layer.Layer<AdminStore | CurriculumStore, never, DatabaseClient> =>
	Layer.unwrap(
		Effect.gen(function*() {
			const db = yield* DatabaseClient
			const indexRepo = makeDrizzleCurriculumIndexRepository(db)
			const r2Reader = makeR2ContentPackReader(r2Bucket)
			return makeSharedCurriculumAndAdminStoreLayers({
				...seed,
				indexRepo,
				r2Reader
			})
		})
	)
