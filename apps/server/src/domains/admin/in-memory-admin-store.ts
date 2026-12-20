import {
	type AuthUserActor,
	isActorCurrentlyBanned,
	requireAdminActor
} from "@ahademy/auth"
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	persistTeacherVerificationRequestInDb,
	persistTeacherVerificationReviewInDb,
	persistUserBanInDb,
	persistUserUnbanInDb,
	r2KeyForConceptPack,
	r2KeyForExamPack
} from "@ahademy/database"
import {
	type CommunityPostRecord,
	type ConceptId,
	type ConceptPack,
	type ExamId,
	ExamQuestion,
	type MockExam,
	type TeacherVerificationRequestRecord,
	type ThreadId,
	ThreadNotFoundError,
	UserBannedError,
	type UserId,
	validateConceptPackDeep,
	validateMarkdownStemBlocks
} from "@ahademy/domain"
import { Clock, Effect, Layer, Option, Semaphore } from "effect"
import { toConceptSummary } from "../curriculum/curriculum-store"
import { type AdminSeedState, AdminStore } from "./admin-store"
import { CurrentAuthActor } from "./current-auth-actor"

export function toConceptIndexRowPayload(
	pack: ConceptPack,
	r2Key: string
) {
	return {
		conceptId: pack.conceptId,
		stage: pack.stage,
		gradeOrTrack: pack.gradeOrTrack,
		subject: pack.subject,
		topicSlug: pack.topicSlug,
		title: pack.title,
		phenomenonQuestion: pack.realWorldHook.phenomenonQuestion,
		realWorldMarkdown: pack.realWorldHook.explanationMarkdown,
		analogyTitle: pack.analogyBlock.title,
		analogyMarkdown: pack.analogyBlock.bodyMarkdown,
		articleMarkdown: pack.realWorldHook.articleMarkdown ?? "",
		...(pack.status !== undefined ? { status: pack.status } : {}),
		...(pack.locale !== undefined ? { locale: pack.locale } : {}),
		...(pack.chapterSlug !== undefined
			? { chapterSlug: pack.chapterSlug }
			: {}),
		...(pack.chapterOrder !== undefined
			? { chapterOrder: pack.chapterOrder }
			: {}),
		...(pack.lessonOrder !== undefined
			? { lessonOrder: pack.lessonOrder }
			: {}),
		...(pack.curriculumStream !== undefined
			? { curriculumStream: pack.curriculumStream }
			: {}),
		...(pack.track !== undefined ? { track: pack.track } : {}),
		...(pack.publishedAtMs !== undefined
			? { publishedAt: new Date(pack.publishedAtMs) }
			: {}),
		r2Key,
		version: pack.version
	}
}

export const makeInMemoryAdminStoreLayer = (
	seed: AdminSeedState = {}
): Layer.Layer<AdminStore> =>
	Layer.sync(AdminStore, () => {
		const usersById = seed.sharedUsersMap ?? new Map<UserId, AuthUserActor>()
		for (const user of seed.users ?? []) {
			usersById.set(user.id, user)
		}
		const packsById =
			seed.sharedPacksMap ??
			new Map<ConceptId, ConceptPack>(
				(seed.packs ?? []).map((pack) => [pack.conceptId, pack])
			)
		for (const pack of seed.packs ?? []) {
			packsById.set(pack.conceptId, pack)
		}
		const examsById =
			seed.sharedExamsMap ??
			new Map<ExamId, MockExam>(
				(seed.exams ?? []).map((exam) => [exam.examId, exam])
			)
		for (const exam of seed.exams ?? []) {
			examsById.set(exam.examId, exam)
		}
		const postsById = new Map<ThreadId, CommunityPostRecord>(
			(seed.posts ?? []).map((post) => [post.threadId, post])
		)
		const moderationSemaphore = Semaphore.makeUnsafe(1)
		const teacherRequestsByUserId = new Map<
			UserId,
			TeacherVerificationRequestRecord
		>()

		const persistConceptPack = (pack: ConceptPack) =>
			Effect.gen(function*() {
				if (seed.r2Reader !== undefined) {
					const r2Key = yield* seed.r2Reader.writeConceptPack(pack)
					if (seed.indexRepo !== undefined) {
						yield* seed.indexRepo.upsertConceptIndexRow(
							toConceptIndexRowPayload(pack, r2Key)
						)
					}
				} else if (seed.indexRepo !== undefined) {
					yield* seed.indexRepo.upsertConceptIndexRow(
						toConceptIndexRowPayload(
							pack,
							r2KeyForConceptPack(pack.conceptId, pack.version)
						)
					)
				}
				packsById.set(pack.conceptId, pack)
			})

		const verifyAdmin = (actorUserId: UserId) =>
			Effect.gen(function*() {
				const currentActor = yield* CurrentAuthActor
				if (currentActor._tag === "VerifiedSession") {
					return yield* requireAdminActor(
						Option.getOrUndefined(currentActor.actor)
					)
				}
				return yield* requireAdminActor(usersById.get(actorUserId))
			})

		return AdminStore.of({
			upsertConceptPack: Effect.fn("AdminStore.upsertConceptPack")(function*(
				actorUserId,
				pack
			) {
				yield* verifyAdmin(actorUserId)
				yield* validateConceptPackDeep(pack)
				yield* persistConceptPack(pack)
				return toConceptSummary(pack)
			}),
			deleteConceptPack: Effect.fn("AdminStore.deleteConceptPack")(function*(
				actorUserId,
				conceptId
			) {
				yield* verifyAdmin(actorUserId)
				const seedPack = HIGH_SCHOOL_SEED_PACKS.find(
					(item) => item.conceptId === conceptId
				)
				if (seedPack !== undefined) {
					yield* persistConceptPack(seedPack)
					return {
						conceptId,
						deleted: true
					}
				}

				const existingPackInMap = packsById.get(conceptId)
				const existingRow =
					seed.indexRepo !== undefined
						? yield* seed.indexRepo.getConceptIndexRow(conceptId)
						: undefined
				const versionToDelete =
					existingRow?.version ?? existingPackInMap?.version
				const existedInIndex =
					seed.indexRepo !== undefined
						? yield* seed.indexRepo.deleteConceptIndexRow(conceptId)
						: false
				const existedInMap = packsById.delete(conceptId)
				if (seed.r2Reader !== undefined && versionToDelete !== undefined) {
					yield* seed.r2Reader.deleteConceptPack(conceptId, versionToDelete)
				}
				return {
					conceptId,
					deleted: existedInMap || existedInIndex
				}
			}),
			upsertMockExam: Effect.fn("AdminStore.upsertMockExam")(function*(
				actorUserId,
				exam
			) {
				yield* verifyAdmin(actorUserId)
				for (const question of exam.questions) {
					yield* validateMarkdownStemBlocks(question.promptMarkdown)
					yield* validateMarkdownStemBlocks(question.explanationMarkdown)
					yield* ExamQuestion.match(question, {
						MultipleChoiceQuestion: (mcq) =>
							Effect.forEach(
								mcq.options,
								(option) => validateMarkdownStemBlocks(option),
								{ discard: true }
							),
						TrueFalseClusterQuestion: (cluster) =>
							Effect.forEach(
								cluster.statements,
								(statement) =>
									Effect.gen(function*() {
										yield* validateMarkdownStemBlocks(statement.textMarkdown)
										if (statement.explanationMarkdown !== undefined) {
											yield* validateMarkdownStemBlocks(
												statement.explanationMarkdown
											)
										}
									}),
								{ discard: true }
							),
						ShortResponseQuestion: () => Effect.void
					})
				}
				const questionIndexRows = exam.questions.map((question) => ({
					questionId: question.questionId,
					examId: exam.examId,
					...(question.conceptId !== undefined
						? { conceptId: question.conceptId }
						: {}),
					partKind: ExamQuestion.match(question, {
						MultipleChoiceQuestion: () => "mcq" as const,
						TrueFalseClusterQuestion: () => "tf" as const,
						ShortResponseQuestion: () => "short" as const
					}),
					examSource: question.examSource ?? exam.title,
					...(question.examYear !== undefined
						? { examYear: question.examYear }
						: {}),
					...(question.difficultyTier !== undefined
						? { difficultyTier: question.difficultyTier }
						: {}),
					promptPreview: question.promptMarkdown.slice(0, 180)
				}))
				const r2Key =
					seed.r2Reader !== undefined
						? yield* seed.r2Reader.writeExamPack(exam)
						: r2KeyForExamPack(exam.examId, exam.version)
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
					yield* seed.indexRepo.syncExamQuestionsForExam(
						exam.examId,
						questionIndexRows
					)
				}
				examsById.set(exam.examId, exam)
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
			updateCommunityPost: Effect.fn("AdminStore.updateCommunityPost")(
				function*(input) {
					yield* verifyAdmin(input.actorUserId)
					yield* validateMarkdownStemBlocks(input.bodyMarkdown)
					const existing = postsById.get(input.threadId)
					const existingShared = seed.sharedThreadsMap?.get(input.threadId)
					const resolvedAuthorId =
						existing !== undefined
							? existing.authorId
							: existingShared !== undefined
								? existingShared.authorId
								: undefined
					if (resolvedAuthorId === undefined) {
						return yield* new ThreadNotFoundError({ threadId: input.threadId })
					}
					const updated: CommunityPostRecord = {
						threadId: input.threadId,
						authorId: resolvedAuthorId,
						title: input.title,
						bodyMarkdown: input.bodyMarkdown,
						isHidden: input.isHidden
					}
					postsById.set(input.threadId, updated)
					if (existingShared !== undefined && seed.sharedThreadsMap !== undefined) {
						seed.sharedThreadsMap.set(input.threadId, {
							...existingShared,
							title: input.title,
							bodyMarkdown: input.bodyMarkdown,
							isHidden: input.isHidden
						})
					}
					return updated
				}
			),
			banUserAccount: Effect.fn("AdminStore.banUserAccount")(function*(input) {
				yield* verifyAdmin(input.actorUserId)
				return yield* moderationSemaphore.withPermits(1)(
					Effect.gen(function* () {
						const nowMs = yield* Clock.currentTimeMillis
						const target = usersById.get(input.targetUserId)
						const banExpiresInSeconds = input.banExpiresInSeconds
						let banExpires: Date | undefined
						if (
							banExpiresInSeconds !== undefined &&
							Number.isFinite(banExpiresInSeconds) &&
							banExpiresInSeconds > 0
						) {
							banExpires = new Date(nowMs + banExpiresInSeconds * 1000)
						}
						if (seed.db !== undefined) {
							yield* persistUserBanInDb(seed.db, {
								userId: input.targetUserId,
								banReason: input.banReason,
								banExpires: banExpires ?? null,
								updatedAt: new Date(nowMs)
							})
						}
						const latestTarget = usersById.get(input.targetUserId) ?? target
						const {
							banExpires: _omittedLatestBanExpires,
							...restLatestTarget
						} = latestTarget ?? {}
						usersById.set(input.targetUserId, {
							...restLatestTarget,
							id: input.targetUserId,
							email:
								latestTarget?.email ??
								`${input.targetUserId}@ahademy.local`,
							role: latestTarget?.role ?? "user",
							banned: true,
							banReason: input.banReason,
							...(banExpires !== undefined ? { banExpires } : {})
						})
						const hiddenThreadIds = new Set<ThreadId>()
						const updatedTarget = usersById.get(input.targetUserId)
						if (
							input.hideUserContributions &&
							updatedTarget !== undefined &&
							isActorCurrentlyBanned(updatedTarget)
						) {
							for (const [id, post] of postsById.entries()) {
								if (post.authorId === input.targetUserId && !post.isHidden) {
									postsById.set(id, { ...post, isHidden: true })
									hiddenThreadIds.add(id)
								}
							}
							if (seed.sharedThreadsMap !== undefined) {
								for (const [id, thread] of seed.sharedThreadsMap.entries()) {
									if (
										thread.authorId === input.targetUserId &&
										!thread.isHidden
									) {
										seed.sharedThreadsMap.set(id, { ...thread, isHidden: true })
										hiddenThreadIds.add(id)
									}
								}
							}
							if (seed.sharedAnalogiesMap !== undefined) {
								for (const [id, analogy] of seed.sharedAnalogiesMap.entries()) {
									if (
										analogy.authorId === input.targetUserId &&
										analogy.status !== "hidden"
									) {
										seed.sharedAnalogiesMap.set(id, {
											...analogy,
											status: "hidden"
										})
									}
								}
							}
						}
						return {
							userId: input.targetUserId,
							banned: true,
							banReason: input.banReason,
							hiddenPostCount: hiddenThreadIds.size
						}
					})
				)
			}),
			unbanUserAccount: Effect.fn("AdminStore.unbanUserAccount")(function*(
				input
			) {
				yield* verifyAdmin(input.actorUserId)
				return yield* moderationSemaphore.withPermits(1)(
					Effect.gen(function* () {
						const nowMs = yield* Clock.currentTimeMillis
						const target = usersById.get(input.targetUserId)
						if (seed.db !== undefined) {
							yield* persistUserUnbanInDb(seed.db, {
								userId: input.targetUserId,
								updatedAt: new Date(nowMs)
							})
						}
						const latestTarget = usersById.get(input.targetUserId) ?? target
						const {
							banReason: _omittedLatestBanReason,
							banExpires: _omittedLatestBanExpires,
							...restLatestTarget
						} = latestTarget ?? {}
						usersById.set(input.targetUserId, {
							...restLatestTarget,
							id: input.targetUserId,
							email:
								latestTarget?.email ??
								`${input.targetUserId}@ahademy.local`,
							role: latestTarget?.role ?? "user",
							banned: false
						})
						return {
							userId: input.targetUserId,
							banned: false,
							banReason: "",
							hiddenPostCount: 0
						}
					})
				)
			}),
			requestTeacherVerification: Effect.fn(
				"AdminStore.requestTeacherVerification"
			)(function*(input) {
				const existingUser = usersById.get(input.userId)
				if (existingUser !== undefined && isActorCurrentlyBanned(existingUser)) {
					return yield* new UserBannedError({
						userId: input.userId,
						banReason: existingUser.banReason ?? "Tài khoản đã bị khóa"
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
				if (seed.db !== undefined) {
					yield* persistTeacherVerificationRequestInDb(seed.db, {
						userId: input.userId,
						credentialNote: input.credentialNote,
						updatedAt: new Date(input.submittedAtEpochMs)
					})
				}
				return record
			}),
			reviewTeacherVerification: Effect.fn(
				"AdminStore.reviewTeacherVerification"
			)(function*(input) {
				yield* verifyAdmin(input.actorUserId)
				const existing = teacherRequestsByUserId.get(input.targetUserId)
				const baseRecord = {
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
					reviewedAtEpochMs: input.reviewedAtEpochMs
				}
				const updated: TeacherVerificationRequestRecord =
					input.reviewNote !== undefined
						? { ...baseRecord, reviewNote: input.reviewNote }
						: baseRecord
				teacherRequestsByUserId.set(input.targetUserId, updated)
				if (seed.db !== undefined) {
					yield* persistTeacherVerificationReviewInDb(seed.db, {
						userId: input.targetUserId,
						decision: input.decision,
						reviewedByAdminId: input.actorUserId,
						reviewedAt: new Date(input.reviewedAtEpochMs)
					})
				}
				return updated
			}),
			listTeacherVerificationRequests: Effect.fn(
				"AdminStore.listTeacherVerificationRequests"
			)(function*(actorUserId) {
				yield* verifyAdmin(actorUserId)
				return Array.from(teacherRequestsByUserId.values())
			}),
			listCommunityPosts: Effect.fn("AdminStore.listCommunityPosts")(
				function*() {
					return yield* Effect.sync(() => {
						const merged = new Map<ThreadId, CommunityPostRecord>(postsById)
						if (seed.sharedThreadsMap !== undefined) {
							for (const [threadId, thread] of seed.sharedThreadsMap.entries()) {
								if (!merged.has(threadId)) {
									merged.set(threadId, {
										threadId: thread.threadId,
										authorId: thread.authorId,
										title: thread.title,
										bodyMarkdown: thread.bodyMarkdown,
										isHidden: thread.isHidden
									})
								}
							}
						}
						return Array.from(merged.values())
					})
				}
			),
			getUser: Effect.fn("AdminStore.getUser")(function*(userId) {
				return yield* Effect.sync(() => usersById.get(userId))
			})
		})
	})
