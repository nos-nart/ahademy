# Real Auth API, Effect v4 Ethereal Mail, Docker Postgres, and Fail-Closed Admin Guard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wire real Better Auth backed by Docker Postgres and an Effect v4 `MailService` (zero-config Ethereal Mail in dev + optional `SMTP_*` override), proxy `/api/auth`, `/rpc`, and `/health` through Vite in dev, replace `/login`'s client-side mock auth with a typed Effect `AuthApiClient`, and close the fail-open `/admin` security hole across domain, router, and server RPC layers.

**Architecture:** `packages/env` adds optional SMTP configuration; `packages/database` adds `users.onboarding_completed`; `packages/auth` defines scoped Effect v4 `AuthPgDatabase` and `MailService` layers wrapping `pg.Pool` and `nodemailer`; `packages/domain` makes `evaluateAdminRouteGuard(undefined)` fail closed; `apps/server/src/worker.ts` runs Better Auth against Postgres + `MailService`, exposes `/api/auth/providers` and dev-only `/api/auth/dev/magic-link-preview`, and injects verified `CurrentAuthActor` from the session cookie into every `/rpc` request; `apps/web` adds the Vite dev proxy, Effect `AuthApiClient`, real `/login` UX with Ethereal preview link, and async session-verified `/admin` router guard.

**Tech Stack:** TypeScript 5.9, Effect v4 (`Context.Service`, `Layer.scoped`, `Effect.fn`, `Schema.TaggedError`, `Effect.cached`, `Ref`), Better Auth + `better-auth-harmony` + `magicLink`, Drizzle ORM (`drizzle-orm/node-postgres`), PostgreSQL 17 (Docker), Nodemailer (Ethereal Mail / SMTP), TanStack Router, Vite+, Vitest.

## Global Constraints

- Follow Effect v4 conventions: `Context.Service`, `Layer.scoped` / `Layer.effect` / `Layer.sync` returning `Service.of({ ... })`, public operations wrapped in `Effect.fn("Service.operation")`, typed errors with `Schema.TaggedError`, no direct `process.env` reads outside `@ahademy/env`.
- Maintain strict TS settings (`exactOptionalPropertyTypes: true`, `noUncheckedIndexedAccess: true`, omit `.js` extensions on relative TS imports, import test APIs from `vite-plus/test`).
- Register `apps/web/src/shared/auth-client.ts` in `automation/no-direct-fetch` `allowedFiles` in `packages/config/oxlint/index.ts`.
- Never mention `better-auth` in user-facing UI copy on `/login`; keep `better-auth-harmony` active on the server.
- Maintain 1:1 VI/EN key parity in `messages/vi.json` and `messages/en.json` and recompile Paraglide modules.
- Preserve fast, zero-network in-memory tests when optional test overrides (`authConfig`, `mailLayer`, `drizzleDb`) are provided.

---

### Task 1: Dependencies, SMTP Env Schema, and `users.onboarding_completed` Column

**Files:**
- Modify: `pnpm-workspace.yaml` (add `nodemailer` and `@types/nodemailer` catalog entries)
- Modify: `packages/auth/package.json` (add `drizzle-orm`, `nodemailer`, `pg`, devDependencies `@types/nodemailer`, `@types/pg`)
- Modify: `packages/env/src/server.ts` (add optional `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE`)
- Modify: `apps/server/.env.schema` (document optional `SMTP_*` and `EMAIL_FROM` vars)
- Modify: `packages/database/src/schema.ts` (add `onboardingCompleted: boolean("onboarding_completed").notNull().default(false)` on `users`)
- Modify: `packages/auth/src/config.ts` (add `onboardingCompleted` to `AHADEMY_USER_ADDITIONAL_FIELDS` and `AuthUserActor`)
- Test: `packages/env/test/env.test.ts` (or existing env test file) and `packages/auth/test/auth.test.ts`

**Interfaces:**
- Produces: `ServerEnvShape` optional SMTP fields (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_SECURE`); `users.onboardingCompleted`; `AHADEMY_USER_ADDITIONAL_FIELDS.onboardingCompleted`; `AuthUserActor.onboardingCompleted`.

- [ ] **Step 1:** Add `nodemailer` (`^10.6.1` or compatible latest) and `@types/nodemailer` (`^8.0.2`) to `pnpm-workspace.yaml` catalog and `packages/auth/package.json` (alongside `drizzle-orm`, `pg`, `@types/pg`), then run `pnpm install`.
- [ ] **Step 2:** Write failing tests verifying `decodeServerEnv` parses optional `SMTP_*` fields (including boolean `SMTP_SECURE` and numeric `SMTP_PORT`) and `AHADEMY_USER_ADDITIONAL_FIELDS` includes `onboardingCompleted`.
- [ ] **Step 3:** Update `packages/env/src/server.ts`, `apps/server/.env.schema`, `packages/database/src/schema.ts`, and `packages/auth/src/config.ts`.
- [ ] **Step 4:** Run `pnpm --filter @ahademy/env test && pnpm --filter @ahademy/auth test && pnpm typecheck`.

---

### Task 2: Effect v4 `MailService` (Auto-Ethereal + Explicit SMTP) and `AuthPgDatabase`

**Files:**
- Create: `packages/auth/src/mail-service.ts`
- Create: `packages/auth/src/auth-db.ts`
- Modify: `packages/auth/src/config.ts` (update `AuthServiceLive` to consume `MailService` and optional `AuthPgDatabase`, improve Magic Link HTML + plain-text email copy)
- Modify: `packages/auth/src/index.ts` (export `MailService`, `MailServiceLive`, `makeMailServiceLayer`, `makeTestMailServiceLayer`, `MailMessage`, `MailReceipt`, `MailDeliveryError`, `AuthPgDatabase`, `makeAuthPgDatabaseLayer`, `AuthPgDatabaseLive`)
- Create: `packages/auth/test/mail-service.test.ts`

**Interfaces:**
- Consumes: `ServerEnv` SMTP fields from Task 1, `authTables` from `@ahademy/database`.
- Produces:
  - `MailService` (`sendMail(msg: MailMessage): Effect<MailReceipt, MailDeliveryError>`, `getLatestDevPreview(email: string): Effect<Option<MailReceipt>>`)
  - `makeMailServiceLayer(config, deps?)` and `MailServiceLive`
  - `makeTestMailServiceLayer()`
  - `AuthPgDatabase` and `makeAuthPgDatabaseLayer(databaseUrl)`

- [ ] **Step 1:** Write failing unit tests in `packages/auth/test/mail-service.test.ts` covering:
  - `makeTestMailServiceLayer` captures sent messages and returns dev preview URLs
  - `makeMailServiceLayer` in `development` without `SMTP_HOST` lazily creates ONE Ethereal test account (`Effect.cached`), reuses it across 2 sends, stores preview receipts in a bounded 50-item `Ref`, and closes transporter on scope exit
  - `makeMailServiceLayer` with explicit `SMTP_HOST`/`SMTP_USER`/`SMTP_PASS` uses SMTP directly without calling `createTestAccount`
  - `makeMailServiceLayer` in `production` without `SMTP_HOST` fails with `MailDeliveryError({ reason: "SMTP_NOT_CONFIGURED" })`
- [ ] **Step 2:** Run `pnpm --filter @ahademy/auth test` to verify tests fail.
- [ ] **Step 3:** Implement `packages/auth/src/mail-service.ts`, `packages/auth/src/auth-db.ts`, update `packages/auth/src/config.ts` and `packages/auth/src/index.ts`.
- [ ] **Step 4:** Run `pnpm --filter @ahademy/auth test && pnpm exec vp lint packages/auth/src/mail-service.ts packages/auth/src/auth-db.ts packages/auth/src/config.ts packages/auth/test/mail-service.test.ts && pnpm typecheck`.

---

### Task 3: P0 Fail-Closed Admin Guard (Domain + Server Session Actor on `/rpc`)

**Files:**
- Modify: `packages/domain/src/domains/identity/academic-profile.ts` (add `"unauthenticated"` reason to `AdminRouteGuardDecision`; make `evaluateAdminRouteGuard(undefined)` return `{ allowed: false, reason: "unauthenticated", message }`)
- Modify: `packages/domain/test/learning-loop.test.ts` (assert `evaluateAdminRouteGuard(undefined)` returns `allowed: false, reason: "unauthenticated"`)
- Create: `apps/server/src/domains/admin/current-auth-actor.ts` (`CurrentAuthActor` `Context.Service` + `requireVerifiedAdminActor` helper)
- Modify: `apps/server/src/domains/admin/in-memory-admin-store.ts` (verify `CurrentAuthActor` when present on request context, rejecting spoofed `actorUserId: "user-admin-1"` from unauthenticated HTTP `/rpc` callers!)
- Modify: `apps/server/src/worker.ts` (wire `AuthPgDatabase` + `MailServiceLive` + `GET /api/auth/providers` + dev-only `GET /api/auth/dev/magic-link-preview` + resolve Better Auth session cookie into `CurrentAuthActor` on every `/rpc` request!)
- Create: `apps/server/test/worker-auth-and-admin.test.ts`

**Interfaces:**
- Consumes: `MailService`, `makeMailServiceLayer`, `makeTestMailServiceLayer`, `makeAuthPgDatabaseLayer` from Task 2.
- Produces: Fail-closed `evaluateAdminRouteGuard`; HTTP routes `GET /api/auth/providers`, `GET /api/auth/dev/magic-link-preview`; session-enforced `/rpc` admin handlers.

- [ ] **Step 1:** Write failing tests in `packages/domain/test/learning-loop.test.ts` and `apps/server/test/worker-auth-and-admin.test.ts` verifying:
  - `evaluateAdminRouteGuard(undefined)` fails closed with `reason: "unauthenticated"`
  - `GET /api/auth/providers` reports `{ google, magicLink: true, devMailPreview }`
  - `GET /api/auth/dev/magic-link-preview` returns `200` with preview URL in `development` and `404` in `production`
  - Unauthenticated `POST /rpc` calling `UpsertConceptPack` with spoofed `actorUserId: "user-admin-1"` returns `ForbiddenAdminError`!
- [ ] **Step 2:** Run `pnpm --filter @ahademy/domain test && pnpm --filter @ahademy/server test` to verify failures.
- [ ] **Step 3:** Implement the domain fail-closed guard, `CurrentAuthActor`, server admin check, and `apps/server/src/worker.ts` auth/mail/session wiring.
- [ ] **Step 4:** Run `pnpm --filter @ahademy/domain test && pnpm --filter @ahademy/server test && pnpm typecheck`.

---

### Task 4: Vite Dev Proxy, Effect `AuthApiClient`, and Oxlint Allowlist

**Files:**
- Modify: `apps/web/vite.config.ts` (add `server.proxy` for `/api/auth`, `/rpc`, `/health` -> `http://localhost:3000` with `changeOrigin: false`)
- Modify: `packages/config/oxlint/index.ts` (add `"apps/web/src/shared/auth-client.ts"` to `automation/no-direct-fetch` `allowedFiles`)
- Create: `apps/web/src/shared/auth-client.ts` (Effect v4 `AuthApiClient` operations + schemas + `AuthApiError`)
- Create: `apps/web/test/AuthApiClient.test.ts`

**Interfaces:**
- Consumes: `/api/auth/*`, `/api/auth/providers`, `/api/auth/dev/magic-link-preview` from Task 3.
- Produces: `AuthApiClient` (`getSession`, `getAuthCapabilities`, `signInWithEmail`, `signUpWithEmail`, `requestMagicLink`, `getDevMagicLinkPreview`, `signInWithGoogle`, `updateUserProfile`, `signOut`, `AuthSessionUser`, `AuthApiError`).

- [ ] **Step 1:** Write failing unit tests in `apps/web/test/AuthApiClient.test.ts` covering session decoding, sign-in/sign-up error decoding (including disposable email error), Magic Link + dev Ethereal preview fetch, and sign-out.
- [ ] **Step 2:** Run `pnpm --filter @ahademy/web exec vp test run test/AuthApiClient.test.ts` to verify failure.
- [ ] **Step 3:** Update `apps/web/vite.config.ts`, `packages/config/oxlint/index.ts`, and implement `apps/web/src/shared/auth-client.ts`.
- [ ] **Step 4:** Run `pnpm --filter @ahademy/web exec vp test run test/AuthApiClient.test.ts && pnpm exec vp lint apps/web/src/shared/auth-client.ts apps/web/vite.config.ts`.

---

### Task 5: Wire Real `/login`, Session Hydration, and Async Fail-Closed `/admin` Router Guard

**Files:**
- Modify: `messages/vi.json` and `messages/en.json` (add localized keys for Ethereal preview button, auth server errors, unconfigured Google notice, magic link inbox check & resend, unauthenticated admin denial)
- Modify: `apps/web/src/i18n.tsx` (expose new auth i18n keys)
- Modify: `apps/web/src/domains/identity/AuthLoginScreen.tsx` (wire real `AuthApiClient` calls; Magic Link stays in inbox confirmation with dev Ethereal preview link; Google checks real server capability; surface real server & harmony errors)
- Modify: `apps/web/src/domains/identity/atoms.ts` (add `hydrateAuthenticatedSessionInAtoms`, wire real `signOut` & `updateUserProfile` persistence)
- Modify: `apps/web/src/router.tsx` and `apps/web/src/main.tsx` (async `resolveAuth` in `enforceAdminRouteBeforeLoad`, pass live session resolver from `main.tsx`!)
- Modify: `apps/web/src/AhademyAppShell.tsx` (hydrate session on mount, pass `adminGuardActor` cleanly, wire real onboarding profile sync and sign-out)
- Modify/Create: `apps/web/test/AhademyAppShell.test.tsx` (update existing tests that assumed fail-open `/admin` or instant fake Magic Link) and `apps/web/test/AuthLoginRealApi.test.tsx`

**Interfaces:**
- Consumes: `AuthApiClient` from Task 4, fail-closed `evaluateAdminRouteGuard` from Task 3.
- Produces: Real end-to-end browser login, Magic Link + Ethereal preview button, real session hydration, and fail-closed `/admin` navigation.

- [ ] **Step 1:** Write failing tests in `apps/web/test/AuthLoginRealApi.test.tsx` covering email sign-in, disposable email error display, Magic Link inbox state + clickable Ethereal preview link, honest unconfigured Google notice, and unauthenticated guest redirect off `/admin`.
- [ ] **Step 2:** Compile Paraglide (`pnpm --filter @ahademy/web run i18n:compile`) and implement `AuthLoginScreen.tsx`, `atoms.ts`, `router.tsx`, `main.tsx`, and `AhademyAppShell.tsx`.
- [ ] **Step 3:** Update affected tests in `apps/web/test/AhademyAppShell.test.tsx` to pass explicit `{ role: "admin" }` actors for admin tests and verify real guard behavior.
- [ ] **Step 4:** Run `pnpm exec vp lint && pnpm typecheck && pnpm test && pnpm --filter @ahademy/web build`.

---

### Task 6: Live End-to-End Verification (Docker Postgres + Ethereal Mail + Fail-Closed `/admin`)

**Files:** None (runtime verification only).

- [ ] **Step 1:** Ensure Docker Postgres is running (`pnpm docker:up`) and push updated schema (`pnpm db:push`).
- [ ] **Step 2:** Start `pnpm dev` (`@ahademy/server` on `3000` + `@ahademy/web` on `3001`).
- [ ] **Step 3:** Verify in live headless browser against `http://localhost:3001`:
  1. Unauthenticated guest navigating to `/admin`, `/admin/lessons`, and `/admin/moderation` immediately redirects to `/?adminDenied=unauthenticated...`.
  2. `/login` rejects a disposable email (`test@mailinator.com`) via real `better-auth-harmony` on the server.
  3. `/login` Email/Password Sign Up creates a real user in Postgres and routes to `/onboarding`, surviving a hard reload.
  4. `/login` Magic Link sends a real email through Ethereal Mail, surfaces the clickable `https://ethereal.email/message/...` button in dev, and verifying the link authenticates the browser with a persistent `HttpOnly` session cookie.
- [ ] **Step 4:** Stop temporary dev servers cleanly and report measured results.
