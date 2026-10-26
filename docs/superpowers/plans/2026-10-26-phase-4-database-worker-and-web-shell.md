# Phase 4 Drizzle `1.0.0-rc.5` Database, Cloudflare Worker, and Web App Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `@ahademy/database` using `drizzle-orm@1.0.0-rc.5` (`drizzle-orm/pg-core`, `drizzle-orm/effect-postgres`, `drizzle-orm/effect-schema`) and `@effect/sql-pg@4.0.5`, wire `drizzleAdapter` into `@ahademy/auth`, implement the Cloudflare R2 content pack reader and Cloudflare Worker HTTP + Effect `RpcServer` entrypoint in `@ahademy/server`, and wire the TanStack Router single-page application shell in `@ahademy/web`.

**Architecture:** `packages/database` defines the PostgreSQL relational tables for PlanetScale via Cloudflare Hyperdrive (`users`, `sessions`, `accounts`, `verifications`, `concepts_index`, `exams_index`, `exam_attempts`, `concept_mastery`, `threads`, `thread_replies`, `community_analogies`, `helpful_votes`), Effect v4 `DatabaseClient` service backed by `drizzle-orm/effect-postgres`, Effect Schema table validators via `drizzle-orm/effect-schema`, and deterministic R2 object key builders. `packages/auth` wires `drizzleAdapter` from `better-auth/adapters/drizzle`. `apps/server` exposes a unified Web `fetch` handler (`GET /health`, `/api/auth/*`, and `POST /rpc` via `RpcServer.toHttpEffect(AhademyRpcs)`) plus `wrangler.jsonc`. `apps/web` mounts a TanStack Router application shell uniting all five student/admin views and the BYOK homework solver drawer.

**Tech Stack:** Effect `4.0.5` (`effect`, `"effect/rpc"`, `"effect/http"`, `@effect/sql-pg`), `drizzle-orm@1.0.0-rc.5`, `drizzle-kit@1.0.0-rc.5`, `better-auth`, `better-auth-harmony`, `@tanstack/react-router`, React 19, `@ahademy/ui`, Vitest.

---

### Task 1: `@ahademy/database` with `drizzle-orm@1.0.0-rc.5`, PostgreSQL Schema, Effect Schema Builders, and R2 Keys (`packages/database`)

**Files:**
- Modify: `pnpm-workspace.yaml`
- Create: `packages/database/package.json`
- Create: `packages/database/tsconfig.json`
- Create: `packages/database/drizzle.config.ts`
- Create: `packages/database/src/schema.ts`
- Create: `packages/database/src/client.ts`
- Create: `packages/database/src/index.ts`
- Create: `packages/database/test/schema.test.ts`

- [ ] **Step 1: Add `drizzle-orm@1.0.0-rc.5`, `drizzle-kit@1.0.0-rc.5`, `pg`, and `@types/pg` to `pnpm-workspace.yaml` and create `packages/database` config files**

Update `pnpm-workspace.yaml` catalog to include:
```yaml
  "@types/pg": ^8.15.2
  drizzle-kit: 1.0.0-rc.5
  drizzle-orm: 1.0.0-rc.5
  pg: ^8.16.0
```

Create `packages/database/package.json`:
```json
{
	"name": "@ahademy/database",
	"version": "0.1.0",
	"private": true,
	"type": "module",
	"exports": {
		".": {
			"types": "./src/index.ts",
			"import": "./src/index.ts"
		},
		"./schema": {
			"types": "./src/schema.ts",
			"import": "./src/schema.ts"
		},
		"./client": {
			"types": "./src/client.ts",
			"import": "./src/client.ts"
		}
	},
	"scripts": {
		"typecheck": "tsc --noEmit",
		"test": "vitest run"
	},
	"dependencies": {
		"@ahademy/domain": "workspace:*",
		"@ahademy/env": "workspace:*",
		"@effect/sql-pg": "catalog:",
		"drizzle-orm": "catalog:",
		"effect": "catalog:",
		"pg": "catalog:"
	},
	"devDependencies": {
		"@ahademy/config": "workspace:*",
		"@effect/vitest": "catalog:",
		"@types/node": "catalog:",
		"@types/pg": "catalog:",
		"drizzle-kit": "catalog:",
		"typescript": "catalog:",
		"vitest": "catalog:"
	}
}
```

Create `packages/database/tsconfig.json`:
```json
{
	"extends": "@ahademy/config/tsconfig.base.json",
	"compilerOptions": {
		"rootDir": ".",
		"outDir": "dist"
	},
	"include": ["src/**/*.ts", "test/**/*.ts", "drizzle.config.ts"]
}
```

Create `packages/database/drizzle.config.ts`:
```ts
import { defineConfig } from "drizzle-kit"

export default defineConfig({
	dialect: "postgresql",
	schema: "./src/schema.ts",
	out: "./migrations"
})
```

Run `pnpm install` to install `drizzle-orm@1.0.0-rc.5`, `drizzle-kit@1.0.0-rc.5`, and `@effect/sql-pg@4.0.5`.

- [ ] **Step 2: Write the failing test in `packages/database/test/schema.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import { ConceptId, ExamId } from "@ahademy/domain"
import { getTableName } from "drizzle-orm"
import { Schema } from "effect"
import {
	accounts,
	ahademySchema,
	authTables,
	communityAnalogies,
	conceptMastery,
	conceptsIndex,
	ConceptIndexSelectSchema,
	examAttempts,
	examsIndex,
	helpfulVotes,
	r2KeyForAsset,
	r2KeyForConceptPack,
	r2KeyForExamPack,
	sessions,
	threadReplies,
	threads,
	users,
	verifications
} from "../src/index"

describe("@ahademy/database schema and R2 key builders", () => {
	it("defines all twelve PostgreSQL tables for PlanetScale / Hyperdrive", () => {
		expect(getTableName(users)).toBe("users")
		expect(getTableName(sessions)).toBe("sessions")
		expect(getTableName(accounts)).toBe("accounts")
		expect(getTableName(verifications)).toBe("verifications")
		expect(getTableName(conceptsIndex)).toBe("concepts_index")
		expect(getTableName(examsIndex)).toBe("exams_index")
		expect(getTableName(examAttempts)).toBe("exam_attempts")
		expect(getTableName(conceptMastery)).toBe("concept_mastery")
		expect(getTableName(threads)).toBe("threads")
		expect(getTableName(threadReplies)).toBe("thread_replies")
		expect(getTableName(communityAnalogies)).toBe("community_analogies")
		expect(getTableName(helpfulVotes)).toBe("helpful_votes")
		expect(Object.keys(authTables)).toEqual([
			"users",
			"sessions",
			"accounts",
			"verifications"
		])
		expect(Object.keys(ahademySchema).length).toBe(12)
	})

	it("validates table rows using drizzle-orm/effect-schema", () => {
		const decoded = Schema.decodeUnknownSync(ConceptIndexSelectSchema)({
			conceptId: "chem-10-mol-mass",
			stage: "high_school",
			gradeOrTrack: "grade_10",
			subject: "chemistry",
			topicSlug: "luong-chat",
			title: "Tinh khoi luong chat",
			r2Key: "concepts/chem-10-mol-mass/v1.json",
			version: 1,
			updatedAt: new Date("2026-10-26T00:00:00.000Z")
		})
		expect(decoded.conceptId).toBe("chem-10-mol-mass")
		expect(decoded.version).toBe(1)
	})

	it("builds deterministic R2 object keys for concepts, exams, and assets", () => {
		expect(
			r2KeyForConceptPack(ConceptId.makeUnsafe("chem-10-mol-mass"), 2)
		).toBe("concepts/chem-10-mol-mass/v2.json")
		expect(
			r2KeyForExamPack(ExamId.makeUnsafe("exam-chem-10-midterm"), 1)
		).toBe("exams/exam-chem-10-midterm/v1.json")
		expect(r2KeyForAsset("9f86d081884c", "svg")).toBe(
			"assets/9f86d081884c.svg"
		)
	})
})
```

- [ ] **Step 3: Run test to verify it fails**

Run: `pnpm --filter @ahademy/database test`
Expected: FAIL because `../src/index` does not exist yet.

- [ ] **Step 4: Implement `packages/database/src/schema.ts`, `packages/database/src/client.ts`, and `packages/database/src/index.ts`**

Create `packages/database/src/schema.ts`:
```ts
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
	timestamp
} from "drizzle-orm/pg-core"

export const users = pgTable("users", {
	id: text("id").primaryKey(),
	name: text("name").notNull(),
	email: text("email").notNull().unique(),
	normalizedEmail: text("normalized_email").unique(),
	emailVerified: boolean("email_verified").notNull().default(false),
	image: text("image"),
	role: text("role").notNull().default("user"),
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
	(table) => [index("accounts_user_id_idx").on(table.userId)]
)

export const verifications = pgTable("verifications", {
	id: text("id").primaryKey(),
	identifier: text("identifier").notNull(),
	value: text("value").notNull(),
	expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
	updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
})

export const conceptsIndex = pgTable(
	"concepts_index",
	{
		conceptId: text("concept_id").primaryKey(),
		stage: text("stage").notNull(),
		gradeOrTrack: text("grade_or_track").notNull(),
		subject: text("subject").notNull(),
		topicSlug: text("topic_slug").notNull(),
		title: text("title").notNull(),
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

export const authTables = {
	users,
	sessions,
	accounts,
	verifications
} as const

export const ahademySchema = {
	...authTables,
	conceptsIndex,
	examsIndex,
	examAttempts,
	conceptMastery,
	threads,
	threadReplies,
	communityAnalogies,
	helpfulVotes
} as const

export const ConceptIndexSelectSchema = createSelectSchema(conceptsIndex)
export const ConceptIndexInsertSchema = createInsertSchema(conceptsIndex)
export const ExamIndexSelectSchema = createSelectSchema(examsIndex)
export const ExamIndexInsertSchema = createInsertSchema(examsIndex)
```

Create `packages/database/src/client.ts`:
```ts
import type { ConceptId, ExamId } from "@ahademy/domain"
import { ServerEnv } from "@ahademy/env/server"
import * as PgClient from "@effect/sql-pg/PgClient"
import * as PgDrizzle from "drizzle-orm/effect-postgres"
import { Context, Effect, Layer, Redacted } from "effect"
import type { SqlError } from "effect/unstable/sql/SqlError"

export type AhademyDrizzleDatabase = PgDrizzle.EffectPgDatabase & {
	readonly $client: PgClient.PgClient
}

export class DatabaseClient extends Context.Service<
	DatabaseClient,
	AhademyDrizzleDatabase
>()("@ahademy/database/DatabaseClient") {}

export const makePgClientLayerFromUrl = (
	databaseUrl: string
): Layer.Layer<PgClient.PgClient, SqlError> =>
	PgClient.layer({
		url: Redacted.make(databaseUrl)
	})

export const DatabaseClientFromPgLive: Layer.Layer<
	DatabaseClient,
	never,
	PgClient.PgClient
> = Layer.effect(DatabaseClient, PgDrizzle.makeWithDefaults())

export const makeDatabaseClientLayer = (
	databaseUrl: string
): Layer.Layer<DatabaseClient, SqlError> =>
	DatabaseClientFromPgLive.pipe(
		Layer.provide(makePgClientLayerFromUrl(databaseUrl))
	)

export const DatabaseClientLive: Layer.Layer<
	DatabaseClient,
	SqlError,
	ServerEnv
> = Layer.unwrap(
	Effect.gen(function*() {
		const env = yield* ServerEnv
		return makeDatabaseClientLayer(env.DATABASE_URL)
	})
)

export const r2KeyForConceptPack = (
	conceptId: ConceptId,
	version: number
): string => `concepts/${conceptId}/v${version}.json`

export const r2KeyForExamPack = (examId: ExamId, version: number): string =>
	`exams/${examId}/v${version}.json`

export const r2KeyForAsset = (hash: string, extension: string): string =>
	`assets/${hash}.${extension.replace(/^\./, "")}`
```

Create `packages/database/src/index.ts`:
```ts
export * from "./schema"
export * from "./client"
```

- [ ] **Step 5: Run tests, typecheck, and lint**

Run: `pnpm --filter @ahademy/database test && pnpm typecheck && pnpm lint`
Expected: PASS with 0 errors.

- [ ] **Step 6: Commit**

```bash
git add pnpm-workspace.yaml pnpm-lock.yaml packages/database
git commit -m "Add @ahademy/database with drizzle-orm 1.0.0-rc.5 and @effect/sql-pg"
```

---

### Task 2: `better-auth` Drizzle Adapter in `@ahademy/auth` and R2 Content Pack Reader in `@ahademy/server`

**Files:**
- Modify: `packages/auth/package.json`
- Modify: `packages/auth/src/config.ts`
- Modify: `packages/auth/test/auth.test.ts`
- Create: `apps/server/src/r2-pack-reader.ts`
- Modify: `apps/server/src/index.ts`
- Create: `apps/server/test/r2-pack-reader.test.ts`

- [ ] **Step 1: Write failing tests in `packages/auth/test/auth.test.ts` and `apps/server/test/r2-pack-reader.test.ts`**

Read `packages/auth/test/auth.test.ts` and add a test verifying `makeAuthOptions` wires `drizzleAdapter` with `authTables` when `drizzleDb` is provided.
Create `apps/server/test/r2-pack-reader.test.ts`:
```ts
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import { ConceptId, ConceptNotFoundError } from "@ahademy/domain"
import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import {
	makeInMemoryR2Bucket,
	makeR2ContentPackReader
} from "../src/r2-pack-reader"

describe("R2ContentPackReader", () => {
	it.effect("reads and validates a ConceptPack from R2 bucket storage", () =>
		Effect.gen(function*() {
			const pack = HIGH_SCHOOL_SEED_PACKS[0]!
			const bucket = makeInMemoryR2Bucket({
				"concepts/chem-10-mol-mass/v1.json": JSON.stringify(
					Schema.encodeSync(
						Schema.fromJsonString(Schema.Unknown)
					)
						? pack
						: pack
				)
			})
			const reader = makeR2ContentPackReader(bucket)

			const loaded = yield* reader.readConceptPack(
				ConceptId.makeUnsafe("chem-10-mol-mass"),
				1
			)
			expect(loaded.conceptId).toBe(pack.conceptId)
			expect(loaded.title).toBe(pack.title)
		})
	)

	it.effect("returns ConceptNotFoundError when R2 object is missing", () =>
		Effect.gen(function*() {
			const bucket = makeInMemoryR2Bucket({})
			const reader = makeR2ContentPackReader(bucket)

			const error = yield* Effect.flip(
				reader.readConceptPack(ConceptId.makeUnsafe("missing-pack"), 1)
			)
			expect(error).toBeInstanceOf(ConceptNotFoundError)
		})
	)
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm --filter @ahademy/server test test/r2-pack-reader.test.ts`
Expected: FAIL because `../src/r2-pack-reader` does not exist yet.

- [ ] **Step 3: Update `packages/auth` and implement `apps/server/src/r2-pack-reader.ts`**

Add `"@ahademy/database": "workspace:*"` to `packages/auth/package.json` and `apps/server/package.json` dependencies.
In `packages/auth/src/config.ts`, import `authTables` from `@ahademy/database` and `drizzleAdapter` from `better-auth/adapters/drizzle`. Extend `AuthConfig` with optional `readonly drizzleDb?: Record<string, unknown> | undefined` and wire:
```ts
export const makeAuthOptions = (config: AuthConfig): BetterAuthOptions => ({
	appName: "Ahademy",
	baseURL: config.BETTER_AUTH_URL,
	secret: config.BETTER_AUTH_SECRET,
	...(config.drizzleDb !== undefined
		? {
				database: drizzleAdapter(config.drizzleDb, {
					provider: "pg",
					usePlural: true,
					schema: authTables
				})
		  }
		: {}),
	trustedOrigins: [...parseTrustedOrigins(config.CORS_ORIGIN)],
	advanced: {
		useSecureCookies: config.NODE_ENV === "production"
	},
	plugins: createAhademyAuthPlugins()
})
```

Create `apps/server/src/r2-pack-reader.ts`:
```ts
import { r2KeyForConceptPack, r2KeyForExamPack } from "@ahademy/database"
import {
	type ConceptId,
	ConceptNotFoundError,
	ConceptPack,
	type ExamId,
	ExamNotFoundError,
	ExamUpsertInput
} from "@ahademy/domain"
import { Effect, Schema } from "effect"

export interface R2ObjectBodyLike {
	readonly text: () => Promise<string>
}

export interface R2BucketLike {
	readonly get: (key: string) => Promise<R2ObjectBodyLike | null>
	readonly put?: (key: string, value: string) => Promise<void>
}

export interface R2ContentPackReader {
	readonly readConceptPack: (
		conceptId: ConceptId,
		version: number
	) => Effect.Effect<ConceptPack, ConceptNotFoundError>
	readonly readExamPack: (
		examId: ExamId,
		version: number
	) => Effect.Effect<ExamUpsertInput, ExamNotFoundError>
}

const decodeConceptPackJson = Schema.decodeUnknownEffect(
	Schema.fromJsonString(ConceptPack)
)
const decodeExamPackJson = Schema.decodeUnknownEffect(
	Schema.fromJsonString(ExamUpsertInput)
)

export const makeInMemoryR2Bucket = (
	initialObjects: Readonly<Record<string, string>> = {}
): R2BucketLike => {
	const objects = new Map<string, string>(Object.entries(initialObjects))
	return {
		get: async (key) => {
			const found = objects.get(key)
			if (found === undefined) {
				return null
			}
			return {
				text: async () => found
			}
		},
		put: async (key, value) => {
			objects.set(key, value)
		}
	}
}

export const makeR2ContentPackReader = (
	bucket: R2BucketLike
): R2ContentPackReader => ({
	readConceptPack: (conceptId, version) =>
		Effect.gen(function*() {
			const key = r2KeyForConceptPack(conceptId, version)
			const obj = yield* Effect.tryPromise({
				try: () => bucket.get(key),
				catch: () => new ConceptNotFoundError({ conceptId })
			})
			if (obj === null) {
				return yield* new ConceptNotFoundError({ conceptId })
			}
			const rawJson = yield* Effect.tryPromise({
				try: () => obj.text(),
				catch: () => new ConceptNotFoundError({ conceptId })
			})
			return yield* decodeConceptPackJson(rawJson).pipe(
				Effect.mapError(() => new ConceptNotFoundError({ conceptId }))
			)
		}),
	readExamPack: (examId, version) =>
		Effect.gen(function*() {
			const key = r2KeyForExamPack(examId, version)
			const obj = yield* Effect.tryPromise({
				try: () => bucket.get(key),
				catch: () => new ExamNotFoundError({ examId })
			})
			if (obj === null) {
				return yield* new ExamNotFoundError({ examId })
			}
			const rawJson = yield* Effect.tryPromise({
				try: () => obj.text(),
				catch: () => new ExamNotFoundError({ examId })
			})
			return yield* decodeExamPackJson(rawJson).pipe(
				Effect.mapError(() => new ExamNotFoundError({ examId }))
			)
		})
})
```

Export `./r2-pack-reader` in `apps/server/src/index.ts`.

- [ ] **Step 4: Run tests, typecheck, and lint**

Run: `pnpm --filter @ahademy/auth test && pnpm --filter @ahademy/server test && pnpm typecheck && pnpm lint`
Expected: PASS with 0 errors.

- [ ] **Step 5: Commit**

```bash
git add pnpm-lock.yaml packages/auth apps/server
git commit -m "Wire better-auth Drizzle adapter and Cloudflare R2 content pack reader"
```

---

### Task 3: Merged `AhademyRpcs`, Cloudflare Worker HTTP Entrypoint, and `wrangler.jsonc` (`packages/domain`, `apps/server`)

**Files:**
- Create: `packages/domain/src/rpc/ahademy-rpcs.ts`
- Modify: `packages/domain/src/index.ts`
- Create: `apps/server/src/worker.ts`
- Modify: `apps/server/src/index.ts`
- Create: `apps/server/wrangler.jsonc`
- Create: `apps/server/test/worker.test.ts`

- [ ] **Step 1: Write the failing test in `apps/server/test/worker.test.ts`**

```ts
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import { makeAhademyWorkerHandler } from "../src/worker"

describe("Cloudflare Worker HTTP entrypoint", () => {
	it.effect("responds to GET /health with service status", () =>
		Effect.gen(function*() {
			const worker = makeAhademyWorkerHandler()
			const response = yield* Effect.promise(() =>
				worker.fetch(new Request("http://localhost:3000/health"))
			)
			expect(response.status).toBe(200)
			const body = (yield* Effect.promise(() => response.json())) as {
				readonly status: string
				readonly service: string
			}
			expect(body).toEqual({
				status: "ok",
				service: "@ahademy/server"
			})
			yield* Effect.promise(() => worker.dispose())
		})
	)

	it.effect("routes /api/auth/ok to Better Auth handler", () =>
		Effect.gen(function*() {
			const worker = makeAhademyWorkerHandler()
			const response = yield* Effect.promise(() =>
				worker.fetch(new Request("http://localhost:3000/api/auth/ok"))
			)
			expect(response.status).toBe(200)
			yield* Effect.promise(() => worker.dispose())
		})
	)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/server test test/worker.test.ts`
Expected: FAIL because `../src/worker` does not exist yet.

- [ ] **Step 3: Create `packages/domain/src/rpc/ahademy-rpcs.ts`, `apps/server/src/worker.ts`, and `apps/server/wrangler.jsonc`**

Create `packages/domain/src/rpc/ahademy-rpcs.ts`:
```ts
import { AdminRpcs } from "./admin-rpcs"
import { CommunityRpcs } from "./community-rpcs"
import { CurriculumRpcs } from "./curriculum-rpcs"
import { ExamRpcs } from "./exam-rpcs"
import { ProgressRpcs } from "./progress-rpcs"

export const AhademyRpcs = CurriculumRpcs.merge(
	ExamRpcs,
	ProgressRpcs,
	CommunityRpcs,
	AdminRpcs
)
```

Export `./rpc/ahademy-rpcs` in `packages/domain/src/index.ts`.

Create `apps/server/src/worker.ts`:
```ts
import { type AuthConfig, makeAuth } from "@ahademy/auth"
import { AhademyRpcs } from "@ahademy/domain"
import { Layer } from "effect"
import { HttpRouter, HttpServer } from "effect/http"
import { RpcSerialization, RpcServer } from "effect/rpc"
import {
	AdminRequestActor,
	AdminRpcHandlersLive,
	makeInMemoryAdminStoreLayer
} from "./admin-service"
import {
	CommunityRpcHandlersLive,
	makeInMemoryCommunityStoreLayer
} from "./community-service"
import {
	CurriculumRpcHandlersLive,
	makeSeedCurriculumStoreLayer
} from "./curriculum-service"
import {
	ExamRpcHandlersLive,
	makeInMemoryExamAndProgressLayer,
	ProgressRpcHandlersLive
} from "./exam-service"

export interface AhademyWorkerOptions {
	readonly authConfig?: AuthConfig | undefined
}

const DEFAULT_WORKER_AUTH_CONFIG: AuthConfig = {
	BETTER_AUTH_URL: "http://localhost:3000",
	BETTER_AUTH_SECRET: "ahademy-development-secret-at-least-32-characters",
	CORS_ORIGIN: "http://localhost:3001,http://localhost:5173",
	NODE_ENV: "development"
}

export const makeDefaultRpcHandlersLayer = () => {
	const curriculumLayer = CurriculumRpcHandlersLive.pipe(
		Layer.provide(makeSeedCurriculumStoreLayer())
	)
	const examAndProgressStoreLayer = makeInMemoryExamAndProgressLayer()
	const examLayer = ExamRpcHandlersLive.pipe(
		Layer.provide(examAndProgressStoreLayer)
	)
	const progressLayer = ProgressRpcHandlersLive.pipe(
		Layer.provide(examAndProgressStoreLayer)
	)
	const communityLayer = CommunityRpcHandlersLive.pipe(
		Layer.provide(makeInMemoryCommunityStoreLayer())
	)
	const adminLayer = AdminRpcHandlersLive.pipe(
		Layer.provide(
			Layer.mergeAll(
				makeInMemoryAdminStoreLayer(),
				Layer.succeed(AdminRequestActor, undefined)
			)
		)
	)

	return Layer.mergeAll(
		curriculumLayer,
		examLayer,
		progressLayer,
		communityLayer,
		adminLayer
	)
}

export const makeAhademyRpcRouterLayer = (
	handlersLayer = makeDefaultRpcHandlersLayer()
) =>
	RpcServer.layerHttp({
		group: AhademyRpcs,
		path: "/rpc",
		protocol: "http"
	}).pipe(
		Layer.provide(handlersLayer),
		Layer.provide(RpcSerialization.layerNdjson),
		Layer.provide(HttpServer.layerServices)
	)

export interface AhademyWorkerHandler {
	readonly fetch: (request: Request) => Promise<Response>
	readonly dispose: () => Promise<void>
}

export const makeAhademyWorkerHandler = (
	options: AhademyWorkerOptions = {}
): AhademyWorkerHandler => {
	const auth = makeAuth(options.authConfig ?? DEFAULT_WORKER_AUTH_CONFIG)
	const rpcWebHandler = HttpRouter.toWebHandler(makeAhademyRpcRouterLayer(), {
		disableLogger: true
	})

	return {
		fetch: async (request: Request): Promise<Response> => {
			const url = new URL(request.url)
			if (request.method === "GET" && url.pathname === "/health") {
				return new Response(
					JSON.stringify({
						status: "ok",
						service: "@ahademy/server"
					}),
					{
						status: 200,
						headers: {
							"content-type": "application/json"
						}
					}
				)
			}

			if (url.pathname.startsWith("/api/auth")) {
				return auth.handler(request)
			}

			return rpcWebHandler.handler(request)
		},
		dispose: () => rpcWebHandler.dispose()
	}
}

export default {
	fetch: (request: Request): Promise<Response> =>
		makeAhademyWorkerHandler().fetch(request)
}
```

Export `./worker` in `apps/server/src/index.ts`.

Create `apps/server/wrangler.jsonc`:
```jsonc
{
	"$schema": "../../node_modules/wrangler/config-schema.json",
	"name": "ahademy-server",
	"main": "./src/worker.ts",
	"compatibility_date": "2026-04-01",
	"compatibility_flags": ["nodejs_compat"],
	"r2_buckets": [
		{
			"binding": "CONTENT_PACKS_BUCKET",
			"bucket_name": "ahademy-packs"
		}
	],
	"hyperdrive": [
		{
			"binding": "HYPERDRIVE",
			"id": "00000000000000000000000000000000"
		}
	]
}
```

- [ ] **Step 4: Run tests, typecheck, and lint**

Run: `pnpm --filter @ahademy/domain test && pnpm --filter @ahademy/server test && pnpm typecheck && pnpm lint`
Expected: PASS with 0 errors.

- [ ] **Step 5: Commit**

```bash
git add packages/domain apps/server
git commit -m "Add merged AhademyRpcs, Cloudflare Worker HTTP entrypoint, and wrangler.jsonc"
```

---

### Task 4: TanStack Router Web Application Shell (`AhademyAppShell.tsx` and `router.tsx`) in `@ahademy/web`

**Files:**
- Modify: `apps/web/package.json`
- Create: `apps/web/src/AhademyAppShell.tsx`
- Create: `apps/web/src/router.tsx`
- Modify: `apps/web/src/index.ts`
- Create: `apps/web/test/AhademyAppShell.test.tsx`

- [ ] **Step 1: Add `@tanstack/react-router` to `apps/web/package.json` and write the failing test in `apps/web/test/AhademyAppShell.test.tsx`**

Add `"@tanstack/react-router": "catalog:"` to `apps/web/package.json` dependencies and run `pnpm install`.

Create `apps/web/test/AhademyAppShell.test.tsx`:
```tsx
import { describe, expect, it } from "@effect/vitest"
import { renderToStaticMarkup } from "react-dom/server"
import { AhademyAppShell, createAhademyMemoryRouter } from "../src/index"

describe("AhademyAppShell and TanStack Router setup", () => {
	it("renders the navigation bar, active view, and BYOK solver trigger", () => {
		const html = renderToStaticMarkup(<AhademyAppShell initialTab="learn" />)

		expect(html).toContain("Ahademy")
		expect(html).toContain("Bai hoc")
		expect(html).toContain("Thi thu THPT")
		expect(html).toContain("Tien do")
		expect(html).toContain("Cong dong")
		expect(html).toContain("Quan tri de thi")
		expect(html).toContain("Tro ly AI (BYOK)")
		expect(html).toContain("Tinh khoi luong chat tu so mol va phan ung")
	})

	it("renders the exam simulator, progress dashboard, community forum, and admin builder views", () => {
		expect(renderToStaticMarkup(<AhademyAppShell initialTab="exam" />)).toContain(
			"Bat dau lam bai"
		)
		expect(
			renderToStaticMarkup(<AhademyAppShell initialTab="progress" />)
		).toContain("Tien do hoc tap")
		expect(
			renderToStaticMarkup(<AhademyAppShell initialTab="community" />)
		).toContain("Thao luan cong dong")
		expect(
			renderToStaticMarkup(<AhademyAppShell initialTab="admin" />)
		).toContain("Quan tri de thi")
	})

	it("creates a TanStack Router instance with all five routes registered", () => {
		const router = createAhademyMemoryRouter("/exam")
		expect(router.state.location.pathname).toBe("/exam")
	})
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/web test test/AhademyAppShell.test.tsx`
Expected: FAIL because `AhademyAppShell` and `createAhademyMemoryRouter` are not exported yet.

- [ ] **Step 3: Implement `apps/web/src/AhademyAppShell.tsx` and `apps/web/src/router.tsx`, and export in `apps/web/src/index.ts`**

Create `apps/web/src/AhademyAppShell.tsx`:
```tsx
import { HIGH_SCHOOL_SEED_PACKS } from "@ahademy/content-cli"
import {
	BackwardNodeId,
	CommunityAnalogyId,
	ConceptId,
	ExamAttemptId,
	ExamId,
	type ExamUpsertInput,
	QuestionId,
	ReplyId,
	type StudentProgressSummary,
	ThreadId,
	UserId
} from "@ahademy/domain"
import { Badge, Button } from "@ahademy/ui"
import { useState } from "react"
import { AdminExamBuilder } from "./AdminExamBuilder"
import { ByokHomeworkSolverDrawer } from "./ByokHomeworkSolverDrawer"
import { CommunityForum } from "./CommunityForum"
import { ConceptReader } from "./ConceptReader"
import { ExamSimulator } from "./ExamSimulator"
import { StudentProgressDashboard } from "./StudentProgressDashboard"

export type AhademyNavTab =
	| "learn"
	| "exam"
	| "progress"
	| "community"
	| "admin"

export interface AhademyAppShellProps {
	readonly initialTab?: AhademyNavTab | undefined
	readonly onNavigateTab?: ((tab: AhademyNavTab) => void) | undefined
}

const DEFAULT_SAMPLE_EXAM: ExamUpsertInput = {
	examId: ExamId.makeUnsafe("exam-chem-10-thpt-sample"),
	version: 1,
	stage: "high_school",
	gradeOrTrack: "grade_10",
	subject: "chemistry",
	examCategory: "thpt_quoc_gia",
	title: "De thi thu Hoa hoc 10 THPT Quoc Gia",
	durationSeconds: 900,
	questions: [
		{
			_tag: "MultipleChoiceQuestion",
			questionId: QuestionId.makeUnsafe("q-mc-mol-1"),
			stemMarkdown: "Cho $n_{Fe_2O_3} = 0.25\\text{ mol}$ va $M = 160\\text{ g/mol}$. Khoi luong $Fe_2O_3$ la bao nhieu?",
			points: 0.25,
			options: [
				{ key: "A", contentMarkdown: "$20\\text{ g}$" },
				{ key: "B", contentMarkdown: "$40\\text{ g}$" },
				{ key: "C", contentMarkdown: "$80\\text{ g}$" },
				{ key: "D", contentMarkdown: "$160\\text{ g}$" }
			],
			correctKey: "B",
			explanationMarkdown: "Ap dung $m = n \\times M = 0.25 \\times 160 = 40\\text{ g}$.",
			conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
			backwardTree: HIGH_SCHOOL_SEED_PACKS[0]!.backwardTree
		}
	]
}

const DEFAULT_PROGRESS_SUMMARY: StudentProgressSummary = {
	userId: UserId.makeUnsafe("student-demo"),
	totalAttemptsCompleted: 1,
	averagePercentage: 85,
	recentAttempts: [
		{
			attemptId: ExamAttemptId.makeUnsafe("attempt-demo-1"),
			examId: ExamId.makeUnsafe("exam-chem-10-thpt-sample"),
			examTitle: "De thi thu Hoa hoc 10 THPT Quoc Gia",
			subject: "chemistry",
			scoreTotal: 8.5,
			maxScoreTotal: 10,
			percentage: 85,
			submittedAtIso: "2026-10-26T08:00:00.000Z"
		}
	],
	weakConcepts: [
		{
			userId: UserId.makeUnsafe("student-demo"),
			conceptId: ConceptId.makeUnsafe("chem-10-mol-mass"),
			attemptsCount: 2,
			correctCount: 1,
			lastFailedNodeId: BackwardNodeId.makeUnsafe("goal-mass"),
			updatedAtIso: "2026-10-26T08:00:00.000Z"
		}
	]
}

export function AhademyAppShell({
	initialTab = "learn",
	onNavigateTab
}: AhademyAppShellProps) {
	const [activeTab, setActiveTab] = useState<AhademyNavTab>(initialTab)
	const [selectedConceptIndex, setSelectedConceptIndex] = useState(0)
	const [isByokDrawerOpen, setIsByokDrawerOpen] = useState(false)

	const activeConcept =
		HIGH_SCHOOL_SEED_PACKS[selectedConceptIndex] ?? HIGH_SCHOOL_SEED_PACKS[0]!

	const selectTab = (tab: AhademyNavTab) => {
		setActiveTab(tab)
		onNavigateTab?.(tab)
	}

	return (
		<div className="min-h-screen bg-background text-foreground">
			<header className="border-b bg-card px-6 py-4">
				<div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
					<div className="flex items-center gap-3">
						<h1 className="font-serif text-2xl font-bold tracking-tight">
							Ahademy
						</h1>
						<Badge variant="secondary">Tu duy nguoc STEM</Badge>
					</div>

					<nav aria-label="Dieu huong chinh" className="flex flex-wrap gap-2">
						<Button
							type="button"
							size="sm"
							variant={activeTab === "learn" ? "default" : "outline"}
							onClick={() => selectTab("learn")}
						>
							Bai hoc
						</Button>
						<Button
							type="button"
							size="sm"
							variant={activeTab === "exam" ? "default" : "outline"}
							onClick={() => selectTab("exam")}
						>
							Thi thu THPT
						</Button>
						<Button
							type="button"
							size="sm"
							variant={activeTab === "progress" ? "default" : "outline"}
							onClick={() => selectTab("progress")}
						>
							Tien do
						</Button>
						<Button
							type="button"
							size="sm"
							variant={activeTab === "community" ? "default" : "outline"}
							onClick={() => selectTab("community")}
						>
							Cong dong
						</Button>
						<Button
							type="button"
							size="sm"
							variant={activeTab === "admin" ? "default" : "outline"}
							onClick={() => selectTab("admin")}
						>
							Quan tri de thi
						</Button>
						<Button
							type="button"
							size="sm"
							variant={isByokDrawerOpen ? "default" : "secondary"}
							onClick={() => setIsByokDrawerOpen((open) => !open)}
						>
							Tro ly AI (BYOK)
						</Button>
					</nav>
				</div>
			</header>

			<div className="mx-auto max-w-6xl space-y-8 px-6 py-8">
				{isByokDrawerOpen && (
					<ByokHomeworkSolverDrawer
						subject={activeConcept.subject}
						gradeOrTrack={activeConcept.gradeOrTrack}
					/>
				)}

				{activeTab === "learn" && (
					<div className="space-y-6">
						<div className="flex flex-wrap gap-2">
							{HIGH_SCHOOL_SEED_PACKS.map((pack, index) => (
								<Button
									key={pack.conceptId}
									type="button"
									size="xs"
									variant={
										index === selectedConceptIndex ? "default" : "outline"
									}
									onClick={() => setSelectedConceptIndex(index)}
								>
									{pack.title}
								</Button>
							))}
						</div>
						<ConceptReader pack={activeConcept} />
					</div>
				)}

				{activeTab === "exam" && <ExamSimulator exam={DEFAULT_SAMPLE_EXAM} />}

				{activeTab === "progress" && (
					<StudentProgressDashboard
						summary={DEFAULT_PROGRESS_SUMMARY}
						leaderboard={[
							{
								rank: 1,
								userId: UserId.makeUnsafe("student-demo"),
								attemptId: ExamAttemptId.makeUnsafe("attempt-demo-1"),
								scoreTotal: 8.5,
								maxScoreTotal: 10,
								submittedAtIso: "2026-10-26T08:00:00.000Z"
							}
						]}
					/>
				)}

				{activeTab === "community" && (
					<CommunityForum
						threads={[
							{
								thread: {
									threadId: ThreadId.makeUnsafe("thread-demo-1"),
									authorId: UserId.makeUnsafe("student-minh"),
									category: "concept_question",
									conceptId: activeConcept.conceptId,
									title: "Vi sao phai nhan so mol voi M?",
									bodyMarkdown:
										"Khi tim khoi luong $m = n \\times M$, lam sao nho khong nham voi chia cho $M$?",
									isHidden: false,
									createdAtIso: "2026-10-26T08:00:00.000Z"
								},
								replies: [
									{
										replyId: ReplyId.makeUnsafe("reply-demo-1"),
										threadId: ThreadId.makeUnsafe("thread-demo-1"),
										authorId: UserId.makeUnsafe("student-lan"),
										analogyMarkdown:
											"Moi thung nang $M$ kg, co $n$ thung thi tong khoi luong phai nhan $n \\times M$.",
										backwardHintMarkdown:
											"Kiem tra thu nguyen: $\\text{mol} \\times \\text{g/mol} = \\text{g}$.",
										helpfulCount: 3,
										createdAtIso: "2026-10-26T08:05:00.000Z"
									}
								]
							}
						]}
						communityAnalogies={[
							{
								analogyId: CommunityAnalogyId.makeUnsafe("analogy-demo-1"),
								conceptId: activeConcept.conceptId,
								authorId: UserId.makeUnsafe("student-lan"),
								title: "So mol nhu vi trung 10 qua",
								bodyMarkdown:
									"Dem theo vi giup tinh tong khoi luong nhanh hon dem tung qua trung.",
								helpfulCount: 5,
								status: "approved",
								createdAtIso: "2026-10-26T07:30:00.000Z"
							}
						]}
						topExplainers={[
							{
								rank: 1,
								userId: UserId.makeUnsafe("student-lan"),
								totalHelpfulVotes: 8,
								approvedAnalogyCount: 1,
								replyCount: 1
							}
						]}
					/>
				)}

				{activeTab === "admin" && <AdminExamBuilder />}
			</div>
		</div>
	)
}
```

Create `apps/web/src/router.tsx`:
```tsx
import {
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
	Outlet
} from "@tanstack/react-router"
import { AhademyAppShell } from "./AhademyAppShell"

const rootRoute = createRootRoute({
	component: () => <Outlet />
})

const learnRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/",
	component: () => <AhademyAppShell initialTab="learn" />
})

const examRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/exam",
	component: () => <AhademyAppShell initialTab="exam" />
})

const progressRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/progress",
	component: () => <AhademyAppShell initialTab="progress" />
})

const communityRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/community",
	component: () => <AhademyAppShell initialTab="community" />
})

const adminRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/admin",
	component: () => <AhademyAppShell initialTab="admin" />
})

export const ahademyRouteTree = rootRoute.addChildren([
	learnRoute,
	examRoute,
	progressRoute,
	communityRoute,
	adminRoute
])

export const createAhademyMemoryRouter = (initialPath = "/") =>
	createRouter({
		routeTree: ahademyRouteTree,
		history: createMemoryHistory({
			initialEntries: [initialPath]
		})
	})
```

Export `./AhademyAppShell` and `./router` in `apps/web/src/index.ts`.

- [ ] **Step 4: Run tests, typecheck, and lint**

Run: `pnpm --filter @ahademy/web test && pnpm typecheck && pnpm lint`
Expected: PASS with 0 errors.

- [ ] **Step 5: Commit**

```bash
git add pnpm-lock.yaml apps/web
git commit -m "Add AhademyAppShell and TanStack Router setup in @ahademy/web"
```
