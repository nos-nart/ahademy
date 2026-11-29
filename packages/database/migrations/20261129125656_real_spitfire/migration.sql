CREATE TABLE "concept_revisions" (
	"revision_id" text PRIMARY KEY,
	"concept_id" text NOT NULL,
	"version" integer NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"editor_user_id" text NOT NULL,
	"r2_key" text NOT NULL,
	"change_summary" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "exam_questions_index" (
	"question_id" text,
	"exam_id" text,
	"concept_id" text,
	"part_kind" text NOT NULL,
	"exam_source" text DEFAULT '' NOT NULL,
	"exam_year" integer,
	"difficulty_tier" text,
	"prompt_preview" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "exam_questions_index_pkey" PRIMARY KEY("exam_id","question_id")
);
--> statement-breakpoint
CREATE TABLE "lesson_feedback" (
	"feedback_id" text PRIMARY KEY,
	"concept_id" text NOT NULL,
	"user_id" text NOT NULL,
	"is_helpful" boolean NOT NULL,
	"reason" text,
	"comment_markdown" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "concepts_index" ADD COLUMN "status" text DEFAULT 'published' NOT NULL;--> statement-breakpoint
ALTER TABLE "concepts_index" ADD COLUMN "locale" text DEFAULT 'vi' NOT NULL;--> statement-breakpoint
ALTER TABLE "concepts_index" ADD COLUMN "chapter_slug" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "concepts_index" ADD COLUMN "chapter_order" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "concepts_index" ADD COLUMN "lesson_order" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "concepts_index" ADD COLUMN "curriculum_stream" text DEFAULT 'core' NOT NULL;--> statement-breakpoint
ALTER TABLE "concepts_index" ADD COLUMN "track" text DEFAULT 'common' NOT NULL;--> statement-breakpoint
ALTER TABLE "concepts_index" ADD COLUMN "helpful_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "concepts_index" ADD COLUMN "published_at" timestamp with time zone;--> statement-breakpoint
CREATE UNIQUE INDEX "accounts_provider_account_uidx" ON "accounts" ("provider_id","account_id");--> statement-breakpoint
CREATE INDEX "concept_revisions_concept_version_idx" ON "concept_revisions" ("concept_id","version");--> statement-breakpoint
CREATE INDEX "exam_questions_index_concept_idx" ON "exam_questions_index" ("concept_id");--> statement-breakpoint
CREATE INDEX "exam_questions_index_exam_idx" ON "exam_questions_index" ("exam_id");--> statement-breakpoint
CREATE INDEX "lesson_feedback_concept_id_idx" ON "lesson_feedback" ("concept_id");--> statement-breakpoint
CREATE INDEX "verifications_identifier_idx" ON "verifications" ("identifier");--> statement-breakpoint
ALTER TABLE "concept_revisions" ADD CONSTRAINT "concept_revisions_concept_id_concepts_index_concept_id_fkey" FOREIGN KEY ("concept_id") REFERENCES "concepts_index"("concept_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "exam_questions_index" ADD CONSTRAINT "exam_questions_index_exam_id_exams_index_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams_index"("exam_id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "lesson_feedback" ADD CONSTRAINT "lesson_feedback_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;