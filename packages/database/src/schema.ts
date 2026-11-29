import { createInsertSchema, createSelectSchema } from "drizzle-orm/effect-schema"
import {
	boolean,
	doublePrecision,
	index,
	integer,
	jsonb,
	pgTable,
	primaryKey,
	text,
	timestamp,
	uniqueIndex
} from "drizzle-orm/pg-core"

export const users = pgTable("users", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	normalizedEmail: text("normalized_email").unique(),
	emailVerified: boolean("email_verified").notNull().default(false),
	image: text("image"),
	role: text("role").notNull().default("user"),
	gradeOrTrack: text("grade_or_track").notNull().default("grade_12"),
	schoolName: text("school_name").notNull().default(""),
	targetSchoolName: text("target_school_name").notNull().default(""),
	onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
	focusSubjectsJson: jsonb("focus_subjects_json").notNull().default([]),
	teacherVerificationStatus: text("teacher_verification_status")
		.notNull()
		.default("none"),
	verificationCredentialNote: text("verification_credential_note"),
	verifiedByAdminId: text("verified_by_admin_id"),
	verifiedAt: timestamp("verified_at", { withTimezone: true }),
	banned: boolean("banned").notNull().default(false),
	banReason: text("ban_reason"),
	banExpires: timestamp("ban_expires", { withTimezone: true }),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
})

export const sessions = pgTable(
	"sessions",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		token: text("token").notNull().unique(),
		expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
		ipAddress: text("ip_address"),
		userAgent: text("user_agent"),
		impersonatedBy: text("impersonated_by"),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [index("sessions_user_id_idx").on(table.userId)]
)

export const accounts = pgTable(
	"accounts",
	{
		id: text("id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		accountId: text("account_id").notNull(),
		providerId: text("provider_id").notNull(),
		accessToken: text("access_token"),
		refreshToken: text("refresh_token"),
		accessTokenExpiresAt: timestamp("access_token_expires_at", {
			withTimezone: true
		}),
		refreshTokenExpiresAt: timestamp("refresh_token_expires_at", {
			withTimezone: true
		}),
		scope: text("scope"),
		idToken: text("id_token"),
		password: text("password"),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [
		index("accounts_user_id_idx").on(table.userId),
		uniqueIndex("accounts_provider_account_uidx").on(
			table.providerId,
			table.accountId
		)
	]
)

export const verifications = pgTable(
	"verifications",
	{
		id: text("id").primaryKey(),
		identifier: text("identifier").notNull(),
		value: text("value").notNull(),
		expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [index("verifications_identifier_idx").on(table.identifier)]
)

export const conceptsIndex = pgTable(
	"concepts_index",
	{
		conceptId: text("concept_id").primaryKey(),
		stage: text("stage").notNull(),
		gradeOrTrack: text("grade_or_track").notNull(),
		subject: text("subject").notNull(),
		topicSlug: text("topic_slug").notNull(),
		title: text("title").notNull(),
		phenomenonQuestion: text("phenomenon_question").notNull().default(""),
		realWorldMarkdown: text("real_world_markdown").notNull().default(""),
		analogyTitle: text("analogy_title").notNull().default(""),
		analogyMarkdown: text("analogy_markdown").notNull().default(""),
		articleMarkdown: text("article_markdown").notNull().default(""),
		status: text("status").notNull().default("published"),
		locale: text("locale").notNull().default("vi"),
		chapterSlug: text("chapter_slug").notNull().default(""),
		chapterOrder: integer("chapter_order").notNull().default(0),
		lessonOrder: integer("lesson_order").notNull().default(0),
		curriculumStream: text("curriculum_stream").notNull().default("core"),
		track: text("track").notNull().default("common"),
		helpfulCount: integer("helpful_count").notNull().default(0),
		publishedAt: timestamp("published_at", { withTimezone: true }),
		r2Key: text("r2_key").notNull(),
		version: integer("version").notNull().default(1),
		updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [
		index("concepts_index_curriculum_idx").on(
			table.stage,
			table.gradeOrTrack,
			table.subject
		)
	]
)

export const conceptRevisions = pgTable(
	"concept_revisions",
	{
		revisionId: text("revision_id").primaryKey(),
		conceptId: text("concept_id")
			.notNull()
			.references(() => conceptsIndex.conceptId, { onDelete: "cascade" }),
		version: integer("version").notNull(),
		status: text("status").notNull().default("draft"),
		editorUserId: text("editor_user_id").notNull(),
		r2Key: text("r2_key").notNull(),
		changeSummary: text("change_summary").notNull().default(""),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [
		index("concept_revisions_concept_version_idx").on(
			table.conceptId,
			table.version
		)
	]
)

export const examsIndex = pgTable(
	"exams_index",
	{
		examId: text("exam_id").primaryKey(),
		stage: text("stage").notNull(),
		gradeOrTrack: text("grade_or_track").notNull(),
		subject: text("subject").notNull(),
		examCategory: text("exam_category").notNull(),
		title: text("title").notNull(),
		durationSeconds: integer("duration_seconds").notNull(),
		r2Key: text("r2_key").notNull(),
		version: integer("version").notNull().default(1),
		updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [
		index("exams_index_curriculum_idx").on(
			table.stage,
			table.gradeOrTrack,
			table.subject
		)
	]
)

export const examQuestionsIndex = pgTable(
	"exam_questions_index",
	{
		questionId: text("question_id").notNull(),
		examId: text("exam_id")
			.notNull()
			.references(() => examsIndex.examId, { onDelete: "cascade" }),
		conceptId: text("concept_id"),
		partKind: text("part_kind").notNull(),
		examSource: text("exam_source").notNull().default(""),
		examYear: integer("exam_year"),
		difficultyTier: text("difficulty_tier"),
		promptPreview: text("prompt_preview").notNull().default(""),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [
		primaryKey({ columns: [table.examId, table.questionId] }),
		index("exam_questions_index_concept_idx").on(table.conceptId),
		index("exam_questions_index_exam_idx").on(table.examId)
	]
)

export const examAttempts = pgTable(
	"exam_attempts",
	{
		attemptId: text("attempt_id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		examId: text("exam_id")
			.notNull()
			.references(() => examsIndex.examId, { onDelete: "cascade" }),
		startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
		submittedAt: timestamp("submitted_at", { withTimezone: true }),
		scoreTotal: doublePrecision("score_total"),
		maxScoreTotal: doublePrecision("max_score_total"),
		answersJson: jsonb("answers_json").notNull().default({})
	},
	(table) => [
		index("exam_attempts_user_id_idx").on(table.userId),
		index("exam_attempts_exam_id_idx").on(table.examId)
	]
)

export const conceptMastery = pgTable(
	"concept_mastery",
	{
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		conceptId: text("concept_id")
			.notNull()
			.references(() => conceptsIndex.conceptId, { onDelete: "cascade" }),
		attemptsCount: integer("attempts_count").notNull().default(0),
		correctCount: integer("correct_count").notNull().default(0),
		lastFailedNodeId: text("last_failed_node_id"),
		updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [
		primaryKey({ columns: [table.userId, table.conceptId] }),
		index("concept_mastery_user_id_idx").on(table.userId)
	]
)

export const threads = pgTable(
	"threads",
	{
		threadId: text("thread_id").primaryKey(),
		authorId: text("author_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		category: text("category").notNull(),
		conceptId: text("concept_id"),
		questionId: text("question_id"),
		title: text("title").notNull(),
		bodyMarkdown: text("body_markdown").notNull(),
		isHidden: boolean("is_hidden").notNull().default(false),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [
		index("threads_concept_id_idx").on(table.conceptId),
		index("threads_question_id_idx").on(table.questionId)
	]
)

export const threadReplies = pgTable(
	"thread_replies",
	{
		replyId: text("reply_id").primaryKey(),
		threadId: text("thread_id")
			.notNull()
			.references(() => threads.threadId, { onDelete: "cascade" }),
		authorId: text("author_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		analogyMarkdown: text("analogy_markdown").notNull(),
		backwardHintMarkdown: text("backward_hint_markdown").notNull(),
		helpfulCount: integer("helpful_count").notNull().default(0),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [index("thread_replies_thread_id_idx").on(table.threadId)]
)

export const communityAnalogies = pgTable(
	"community_analogies",
	{
		analogyId: text("analogy_id").primaryKey(),
		conceptId: text("concept_id")
			.notNull()
			.references(() => conceptsIndex.conceptId, { onDelete: "cascade" }),
		authorId: text("author_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		title: text("title").notNull(),
		bodyMarkdown: text("body_markdown").notNull(),
		helpfulCount: integer("helpful_count").notNull().default(0),
		status: text("status").notNull().default("pending"),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [index("community_analogies_concept_id_idx").on(table.conceptId)]
)

export const helpfulVotes = pgTable(
	"helpful_votes",
	{
		voterId: text("voter_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		targetType: text("target_type").notNull(),
		targetId: text("target_id").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [
		primaryKey({ columns: [table.voterId, table.targetType, table.targetId] })
	]
)

export const lessonFeedback = pgTable(
	"lesson_feedback",
	{
		feedbackId: text("feedback_id").primaryKey(),
		conceptId: text("concept_id").notNull(),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		isHelpful: boolean("is_helpful").notNull(),
		reason: text("reason"),
		commentMarkdown: text("comment_markdown"),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [index("lesson_feedback_concept_id_idx").on(table.conceptId)]
)

export const studioFlashcards = pgTable(
	"studio_flashcards",
	{
		cardId: text("card_id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		conceptId: text("concept_id")
			.notNull()
			.references(() => conceptsIndex.conceptId, { onDelete: "cascade" }),
		category: text("category").notNull().default("concept"),
		frontMarkdown: text("front_markdown").notNull(),
		backMarkdown: text("back_markdown").notNull(),
		hintText: text("hint_text"),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [
		index("studio_flashcards_user_concept_idx").on(
			table.userId,
			table.conceptId
		)
	]
)

export const studioFlashcardReviews = pgTable(
	"studio_flashcard_reviews",
	{
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		cardId: text("card_id").notNull(),
		conceptId: text("concept_id")
			.notNull()
			.references(() => conceptsIndex.conceptId, { onDelete: "cascade" }),
		boxLevel: integer("box_level").notNull().default(1),
		easeFactor: doublePrecision("ease_factor").notNull().default(2.5),
		knewCount: integer("knew_count").notNull().default(0),
		missedCount: integer("missed_count").notNull().default(0),
		nextDueAt: timestamp("next_due_at", { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [
		primaryKey({ columns: [table.userId, table.cardId] }),
		index("studio_flashcard_reviews_user_idx").on(table.userId)
	]
)

export const studioQuizAttempts = pgTable(
	"studio_quiz_attempts",
	{
		attemptId: text("attempt_id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		conceptId: text("concept_id")
			.notNull()
			.references(() => conceptsIndex.conceptId, { onDelete: "cascade" }),
		score: integer("score").notNull(),
		totalQuestions: integer("total_questions").notNull(),
		completedAt: timestamp("completed_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [
		index("studio_quiz_attempts_user_concept_idx").on(
			table.userId,
			table.conceptId
		)
	]
)

export const scheduleEntries = pgTable(
	"schedule_entries",
	{
		entryId: text("entry_id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		recurrenceKind: text("recurrence_kind").notNull(),
		title: text("title").notNull(),
		category: text("category").notNull(),
		subject: text("subject"),
		teacherOrHost: text("teacher_or_host"),
		locationOrLink: text("location_or_link"),
		notes: text("notes"),
		daysOfWeekJson: jsonb("days_of_week_json").$type<ReadonlyArray<number>>(),
		oneOffDate: text("one_off_date"),
		effectiveFrom: text("effective_from"),
		effectiveUntil: text("effective_until"),
		startMinute: integer("start_minute").notNull(),
		endMinute: integer("end_minute").notNull(),
		linkedConceptId: text("linked_concept_id"),
		linkedExamId: text("linked_exam_id"),
		createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
		updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [
		index("schedule_entries_user_id_idx").on(table.userId),
		index("schedule_entries_user_recurrence_idx").on(
			table.userId,
			table.recurrenceKind
		)
	]
)

export const scheduleOverrides = pgTable(
	"schedule_overrides",
	{
		overrideId: text("override_id").primaryKey(),
		userId: text("user_id")
			.notNull()
			.references(() => users.id, { onDelete: "cascade" }),
		entryId: text("entry_id")
			.notNull()
			.references(() => scheduleEntries.entryId, { onDelete: "cascade" }),
		occurrenceDate: text("occurrence_date").notNull(),
		overrideKind: text("override_kind").notNull(),
		replacementDate: text("replacement_date"),
		replacementStartMinute: integer("replacement_start_minute"),
		replacementEndMinute: integer("replacement_end_minute"),
		patchedTitle: text("patched_title"),
		patchedLocationOrLink: text("patched_location_or_link"),
		patchedNotes: text("patched_notes"),
		updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
	},
	(table) => [
		uniqueIndex("schedule_overrides_user_entry_date_uidx").on(
			table.userId,
			table.entryId,
			table.occurrenceDate
		)
	]
)

export const authTables = {
	users,
	sessions,
	accounts,
	verifications
} as const

export const ahademySchema = {
	...authTables,
	conceptsIndex,
	conceptRevisions,
	examsIndex,
	examQuestionsIndex,
	examAttempts,
	conceptMastery,
	threads,
	threadReplies,
	communityAnalogies,
	helpfulVotes,
	lessonFeedback,
	studioFlashcards,
	studioFlashcardReviews,
	studioQuizAttempts,
	scheduleEntries,
	scheduleOverrides
} as const

export const ConceptIndexSelectSchema = createSelectSchema(conceptsIndex)
export const ConceptIndexInsertSchema = createInsertSchema(conceptsIndex)
export const ConceptRevisionSelectSchema = createSelectSchema(conceptRevisions)
export const ExamIndexSelectSchema = createSelectSchema(examsIndex)
export const ExamIndexInsertSchema = createInsertSchema(examsIndex)
export const ExamQuestionIndexSelectSchema =
	createSelectSchema(examQuestionsIndex)
export const LessonFeedbackSelectSchema = createSelectSchema(lessonFeedback)
export const ScheduleEntrySelectSchema = createSelectSchema(scheduleEntries)
export const ScheduleOverrideSelectSchema = createSelectSchema(scheduleOverrides)
