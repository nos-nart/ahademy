CREATE TABLE "accounts" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"id_token" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "community_analogies" (
	"analogy_id" text PRIMARY KEY,
	"concept_id" text NOT NULL,
	"author_id" text NOT NULL,
	"title" text NOT NULL,
	"body_markdown" text NOT NULL,
	"helpful_count" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "concept_mastery" (
	"user_id" text,
	"concept_id" text,
	"attempts_count" integer DEFAULT 0 NOT NULL,
	"correct_count" integer DEFAULT 0 NOT NULL,
	"last_failed_node_id" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "concept_mastery_pkey" PRIMARY KEY("user_id","concept_id")
);
--> statement-breakpoint
CREATE TABLE "concepts_index" (
	"concept_id" text PRIMARY KEY,
	"stage" text NOT NULL,
	"grade_or_track" text NOT NULL,
	"subject" text NOT NULL,
	"topic_slug" text NOT NULL,
	"title" text NOT NULL,
	"phenomenon_question" text DEFAULT '' NOT NULL,
	"real_world_markdown" text DEFAULT '' NOT NULL,
	"analogy_title" text DEFAULT '' NOT NULL,
	"analogy_markdown" text DEFAULT '' NOT NULL,
	"article_markdown" text DEFAULT '' NOT NULL,
	"r2_key" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exam_attempts" (
	"attempt_id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"exam_id" text NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"submitted_at" timestamp with time zone,
	"score_total" double precision,
	"max_score_total" double precision,
	"answers_json" jsonb DEFAULT '{}' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exams_index" (
	"exam_id" text PRIMARY KEY,
	"stage" text NOT NULL,
	"grade_or_track" text NOT NULL,
	"subject" text NOT NULL,
	"exam_category" text NOT NULL,
	"title" text NOT NULL,
	"duration_seconds" integer NOT NULL,
	"r2_key" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "helpful_votes" (
	"voter_id" text,
	"target_type" text,
	"target_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "helpful_votes_pkey" PRIMARY KEY("voter_id","target_type","target_id")
);
--> statement-breakpoint
CREATE TABLE "schedule_entries" (
	"entry_id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"recurrence_kind" text NOT NULL,
	"title" text NOT NULL,
	"category" text NOT NULL,
	"subject" text,
	"teacher_or_host" text,
	"location_or_link" text,
	"notes" text,
	"days_of_week_json" jsonb,
	"one_off_date" text,
	"effective_from" text,
	"effective_until" text,
	"start_minute" integer NOT NULL,
	"end_minute" integer NOT NULL,
	"linked_concept_id" text,
	"linked_exam_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "schedule_overrides" (
	"override_id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"entry_id" text NOT NULL,
	"occurrence_date" text NOT NULL,
	"override_kind" text NOT NULL,
	"replacement_date" text,
	"replacement_start_minute" integer,
	"replacement_end_minute" integer,
	"patched_title" text,
	"patched_location_or_link" text,
	"patched_notes" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"token" text NOT NULL UNIQUE,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"impersonated_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "studio_flashcard_reviews" (
	"user_id" text,
	"card_id" text,
	"concept_id" text NOT NULL,
	"box_level" integer DEFAULT 1 NOT NULL,
	"ease_factor" double precision DEFAULT 2.5 NOT NULL,
	"knew_count" integer DEFAULT 0 NOT NULL,
	"missed_count" integer DEFAULT 0 NOT NULL,
	"next_due_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "studio_flashcard_reviews_pkey" PRIMARY KEY("user_id","card_id")
);
--> statement-breakpoint
CREATE TABLE "studio_flashcards" (
	"card_id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"concept_id" text NOT NULL,
	"category" text DEFAULT 'concept' NOT NULL,
	"front_markdown" text NOT NULL,
	"back_markdown" text NOT NULL,
	"hint_text" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "studio_quiz_attempts" (
	"attempt_id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"concept_id" text NOT NULL,
	"score" integer NOT NULL,
	"total_questions" integer NOT NULL,
	"completed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "thread_replies" (
	"reply_id" text PRIMARY KEY,
	"thread_id" text NOT NULL,
	"author_id" text NOT NULL,
	"analogy_markdown" text NOT NULL,
	"backward_hint_markdown" text NOT NULL,
	"helpful_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "threads" (
	"thread_id" text PRIMARY KEY,
	"author_id" text NOT NULL,
	"category" text NOT NULL,
	"concept_id" text,
	"question_id" text,
	"title" text NOT NULL,
	"body_markdown" text NOT NULL,
	"is_hidden" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY,
	"name" text NOT NULL,
	"email" text NOT NULL UNIQUE,
	"normalized_email" text UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"role" text DEFAULT 'user' NOT NULL,
	"grade_or_track" text DEFAULT 'grade_12' NOT NULL,
	"school_name" text DEFAULT '' NOT NULL,
	"focus_subjects_json" jsonb DEFAULT '[]' NOT NULL,
	"teacher_verification_status" text DEFAULT 'none' NOT NULL,
	"verification_credential_note" text,
	"verified_by_admin_id" text,
	"verified_at" timestamp with time zone,
	"banned" boolean DEFAULT false NOT NULL,
	"ban_reason" text,
	"ban_expires" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "verifications" (
	"id" text PRIMARY KEY,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "accounts_user_id_idx" ON "accounts" ("user_id");--> statement-breakpoint
CREATE INDEX "community_analogies_concept_id_idx" ON "community_analogies" ("concept_id");--> statement-breakpoint
CREATE INDEX "concept_mastery_user_id_idx" ON "concept_mastery" ("user_id");--> statement-breakpoint
CREATE INDEX "concepts_index_curriculum_idx" ON "concepts_index" ("stage","grade_or_track","subject");--> statement-breakpoint
CREATE INDEX "exam_attempts_user_id_idx" ON "exam_attempts" ("user_id");--> statement-breakpoint
CREATE INDEX "exam_attempts_exam_id_idx" ON "exam_attempts" ("exam_id");--> statement-breakpoint
CREATE INDEX "exams_index_curriculum_idx" ON "exams_index" ("stage","grade_or_track","subject");--> statement-breakpoint
CREATE INDEX "schedule_entries_user_id_idx" ON "schedule_entries" ("user_id");--> statement-breakpoint
CREATE INDEX "schedule_entries_user_recurrence_idx" ON "schedule_entries" ("user_id","recurrence_kind");--> statement-breakpoint
CREATE UNIQUE INDEX "schedule_overrides_user_entry_date_uidx" ON "schedule_overrides" ("user_id","entry_id","occurrence_date");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" ("user_id");--> statement-breakpoint
CREATE INDEX "studio_flashcard_reviews_user_idx" ON "studio_flashcard_reviews" ("user_id");--> statement-breakpoint
CREATE INDEX "studio_flashcards_user_concept_idx" ON "studio_flashcards" ("user_id","concept_id");--> statement-breakpoint
CREATE INDEX "studio_quiz_attempts_user_concept_idx" ON "studio_quiz_attempts" ("user_id","concept_id");--> statement-breakpoint
CREATE INDEX "thread_replies_thread_id_idx" ON "thread_replies" ("thread_id");--> statement-breakpoint
CREATE INDEX "threads_concept_id_idx" ON "threads" ("concept_id");--> statement-breakpoint
CREATE INDEX "threads_question_id_idx" ON "threads" ("question_id");--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "community_analogies" ADD CONSTRAINT "community_analogies_concept_id_concepts_index_concept_id_fkey" FOREIGN KEY ("concept_id") REFERENCES "concepts_index"("concept_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "community_analogies" ADD CONSTRAINT "community_analogies_author_id_users_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "concept_mastery" ADD CONSTRAINT "concept_mastery_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "concept_mastery" ADD CONSTRAINT "concept_mastery_concept_id_concepts_index_concept_id_fkey" FOREIGN KEY ("concept_id") REFERENCES "concepts_index"("concept_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "exam_attempts" ADD CONSTRAINT "exam_attempts_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "exam_attempts" ADD CONSTRAINT "exam_attempts_exam_id_exams_index_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams_index"("exam_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "helpful_votes" ADD CONSTRAINT "helpful_votes_voter_id_users_id_fkey" FOREIGN KEY ("voter_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "schedule_entries" ADD CONSTRAINT "schedule_entries_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "schedule_overrides" ADD CONSTRAINT "schedule_overrides_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "schedule_overrides" ADD CONSTRAINT "schedule_overrides_entry_id_schedule_entries_entry_id_fkey" FOREIGN KEY ("entry_id") REFERENCES "schedule_entries"("entry_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "studio_flashcard_reviews" ADD CONSTRAINT "studio_flashcard_reviews_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "studio_flashcard_reviews" ADD CONSTRAINT "studio_flashcard_reviews_O3VEYQfRcoFy_fkey" FOREIGN KEY ("concept_id") REFERENCES "concepts_index"("concept_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "studio_flashcards" ADD CONSTRAINT "studio_flashcards_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "studio_flashcards" ADD CONSTRAINT "studio_flashcards_concept_id_concepts_index_concept_id_fkey" FOREIGN KEY ("concept_id") REFERENCES "concepts_index"("concept_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "studio_quiz_attempts" ADD CONSTRAINT "studio_quiz_attempts_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "studio_quiz_attempts" ADD CONSTRAINT "studio_quiz_attempts_concept_id_concepts_index_concept_id_fkey" FOREIGN KEY ("concept_id") REFERENCES "concepts_index"("concept_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "thread_replies" ADD CONSTRAINT "thread_replies_thread_id_threads_thread_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "threads"("thread_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "thread_replies" ADD CONSTRAINT "thread_replies_author_id_users_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "threads" ADD CONSTRAINT "threads_author_id_users_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE CASCADE;