import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import * as ConfigProvider from "effect/ConfigProvider"
import * as Effect from "effect/Effect"
import * as Exit from "effect/Exit"
import { describe, expect, it } from "vite-plus/test"
import {
	ahademyBucketName,
	ahademyDatabaseMode,
	ahademyStageSlug,
	ahademyWorkerName,
	normalizeOptionalDomain,
	parseCommaSeparatedOrigins,
	readOptionalBooleanConfig,
	readOptionalIntConfig,
	resolveStageDomain
} from "../src/deployment-config"

describe("Ahademy Alchemy deployment config", () => {
	it("normalizes stage names into safe Cloudflare resource slugs", () => {
		expect(ahademyStageSlug("prod")).toBe("prod")
		expect(ahademyStageSlug("  My_Laptop / Dev ")).toBe("my-laptop-dev")
		expect(ahademyStageSlug("---")).toBe("dev")
	})

	it("uses the shared PlanetScale database on prod and an isolated branch on every other stage", () => {
		expect(ahademyDatabaseMode("prod")).toBe("shared-database")
		expect(ahademyDatabaseMode("dev")).toBe("stage-branch")
		expect(ahademyDatabaseMode("staging")).toBe("stage-branch")
		expect(ahademyDatabaseMode("alice")).toBe("stage-branch")
	})

	it("derives stage-scoped Worker and R2 bucket names", () => {
		expect(ahademyWorkerName("prod")).toBe("ahademy")
		expect(ahademyWorkerName("dev")).toBe("ahademy-dev")
		expect(ahademyWorkerName("Nam_Local")).toBe("ahademy-nam-local")

		expect(ahademyBucketName("prod")).toBe("ahademy-packs")
		expect(ahademyBucketName("dev")).toBe("ahademy-packs-dev")
		expect(ahademyBucketName("PR 42")).toBe("ahademy-packs-pr-42")
	})

	it("normalizes optional custom domains, restricts AHADEMY_DOMAIN to prod, and parses extra CORS lists", () => {
		expect(normalizeOptionalDomain(undefined)).toBeUndefined()
		expect(normalizeOptionalDomain("   ")).toBeUndefined()
		expect(normalizeOptionalDomain("https://Ahademy.VN///")).toBe("ahademy.vn")
		expect(normalizeOptionalDomain("http://staging.ahademy.vn/")).toBe("staging.ahademy.vn")

		expect(resolveStageDomain("prod", "https://ahademy.vn/")).toBe("ahademy.vn")
		expect(resolveStageDomain("dev", "https://ahademy.vn/")).toBeUndefined()

		expect(parseCommaSeparatedOrigins(undefined)).toEqual([])
		expect(
			parseCommaSeparatedOrigins(" https://ahademy.vn/ , , https://preview.ahademy.vn/// ")
		).toEqual(["https://ahademy.vn", "https://preview.ahademy.vn"])
	})

	it("treats blank DotEnv strings as undefined and validates non-empty int and boolean values", async () => {
		const provider = ConfigProvider.fromEnv({
			env: {
				EMPTY_INT: "",
				WHITESPACE_INT: "   ",
				VALID_INT: "587",
				PADDED_INT: " 587 ",
				BAD_INT: "not-a-number",
				EMPTY_BOOL: "",
				WHITESPACE_BOOL: "  ",
				VALID_BOOL: "true",
				PADDED_UPPER_BOOL: " TRUE ",
				BAD_BOOL: "sometimes"
			}
		})

		const runWithProvider = <A, E>(eff: Effect.Effect<A, E>) =>
			Effect.runPromiseExit(
				eff.pipe(Effect.provideService(ConfigProvider.ConfigProvider, provider))
			)

		expect(await runWithProvider(readOptionalIntConfig("MISSING_INT"))).toEqual(
			Exit.succeed(undefined)
		)
		expect(await runWithProvider(readOptionalIntConfig("EMPTY_INT"))).toEqual(
			Exit.succeed(undefined)
		)
		expect(await runWithProvider(readOptionalIntConfig("WHITESPACE_INT"))).toEqual(
			Exit.succeed(undefined)
		)
		expect(await runWithProvider(readOptionalIntConfig("VALID_INT"))).toEqual(Exit.succeed(587))
		expect(await runWithProvider(readOptionalIntConfig("PADDED_INT"))).toEqual(Exit.succeed(587))
		expect(Exit.isFailure(await runWithProvider(readOptionalIntConfig("BAD_INT")))).toBe(true)

		expect(await runWithProvider(readOptionalBooleanConfig("MISSING_BOOL"))).toEqual(
			Exit.succeed(undefined)
		)
		expect(await runWithProvider(readOptionalBooleanConfig("EMPTY_BOOL"))).toEqual(
			Exit.succeed(undefined)
		)
		expect(await runWithProvider(readOptionalBooleanConfig("WHITESPACE_BOOL"))).toEqual(
			Exit.succeed(undefined)
		)
		expect(await runWithProvider(readOptionalBooleanConfig("VALID_BOOL"))).toEqual(
			Exit.succeed(true)
		)
		expect(await runWithProvider(readOptionalBooleanConfig("PADDED_UPPER_BOOL"))).toEqual(
			Exit.succeed(true)
		)
		expect(Exit.isFailure(await runWithProvider(readOptionalBooleanConfig("BAD_BOOL")))).toBe(true)
	})

	it("enforces Hyperdrive prepare: false, Better Auth pool max: 1, and prod RemovalPolicy.retain()", () => {
		const repoRoot = resolve(import.meta.dirname, "../../..")
		const infraWorkerSource = readFileSync(
			resolve(repoRoot, "infra/ahademy/src/worker.ts"),
			"utf8"
		)
		const serverWorkerSource = readFileSync(
			resolve(repoRoot, "apps/server/src/worker.ts"),
			"utf8"
		)
		const dbSource = readFileSync(
			resolve(repoRoot, "infra/ahademy/src/db.ts"),
			"utf8"
		)
		const storageSource = readFileSync(
			resolve(repoRoot, "infra/ahademy/src/storage.ts"),
			"utf8"
		)

		expect(infraWorkerSource).toContain("prepare: false")
		expect(serverWorkerSource).toMatch(/max:\s*1\b/)
		expect(dbSource).toContain("RemovalPolicy.retain()")
		expect(storageSource).toContain("RemovalPolicy.retain(isProd)")
	})
})
