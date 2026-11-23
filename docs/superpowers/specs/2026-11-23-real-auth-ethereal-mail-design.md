# Sub-Project 1: Real Auth API, Effect v4 Ethereal Mail, Docker Postgres, and Fail-Closed Admin Guard

**Date:** 2026-11-23
**Status:** Design Approved (Approach 1)
**Goal:** Replace Ahademy's client-side mock login with real Better Auth backed by local Docker Postgres, wire Magic Link delivery through an Effect v4 `MailService` supporting zero-config Ethereal Mail in development (plus explicit SMTP override), proxy `/api/auth`, `/rpc`, and `/health` through Vite in dev, and close the P0 fail-open `/admin` security hole on both router and server RPC boundaries.

---

## 1. Global Constraints

- **Effect v4 conventions:** Define services with `Context.Service`, allocate state/resources inside `Layer.scoped` / `Layer.effect` / `Layer.sync` returning `Service.of({ ... })`, wrap public operations in `Effect.fn("Service.operation")`, model expected errors with `Schema.TaggedError`, and never read `process.env` directly outside `@ahademy/env`.
- **TypeScript strictness:** Preserve `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true` (use conditional spreads for optional keys, omit `.js` extensions on relative TS imports).
- **Oxlint boundaries:** Register `apps/web/src/shared/auth-client.ts` in `automation/no-direct-fetch` `allowedFiles` in `packages/config/oxlint/index.ts`. Do not introduce React Context or banned Tailwind tokens.
- **No Better Auth branding in user UI:** Keep `/login` UI copy free of the literal string `better-auth`. Keep `better-auth-harmony` active on the server for email normalization and disposable email blocking.
- **Vietnamese diacritics & i18n:** Author all new user-facing UI strings cleanly in `messages/vi.json` and `messages/en.json` with 1:1 key parity and recompile Paraglide modules.
- **Testability:** Existing in-memory server/web tests that do not run Docker Postgres must stay fast and deterministic via injected `makeTestMailServiceLayer` and optional `AhademyWorkerOptions` overrides.

---

## 2. Architecture Overview

```
Browser (http://localhost:3001)
  │  /api/auth/*, /rpc, /health (same-origin Vite dev proxy -> http://localhost:3000)
  ▼
@ahademy/server (apps/server/src/worker.ts)
  ├── GET  /health                         -> JSON health probe
  ├── GET  /api/auth/providers             -> { google, magicLink, devMailPreview }
  ├── GET  /api/auth/dev/magic-link-preview-> 404 outside development; returns latest Ethereal URL
  ├── ALL  /api/auth/*                     -> Better Auth handler (Postgres + harmony + magicLink)
  └── POST /rpc                            -> Effect RPC router (reads verified session actor per request)
        │
        ├── AuthPgDatabase (Layer.scoped: pg.Pool + drizzle-orm/node-postgres -> Docker Postgres)
        ├── MailServiceLive (Layer.scoped: nodemailer SMTP or auto-Ethereal via Effect.cached + Ref)
        └── AuthServiceLive (Layer.effect: Better Auth wired to AuthPgDatabase + MailService)
```

---

## 3. Component & Boundary Design

### 3.1 Environment Configuration (`packages/env` & `apps/server/.env.schema`)

Extend `ServerEnvSchema` in `packages/env/src/server.ts` and `apps/server/.env.schema` with optional SMTP configuration:

- `SMTP_HOST`: optional `NonEmptyString`
- `SMTP_PORT`: optional `Number` (normalized via `normalizePort`, defaults to `587` when `SMTP_HOST` is set)
- `SMTP_USER`: optional `NonEmptyString`
- `SMTP_PASS`: optional `NonEmptyString` (`@sensitive=true`)
- `SMTP_SECURE`: optional `Boolean` (normalized from `"true"` / `"false"` / boolean)
- `EMAIL_FROM`: optional `NonEmptyString` (defaults to `"Ahademy <no-reply@ahademy.local>"`)

When `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` are omitted in `development`, `MailServiceLive` automatically provisions an Ethereal test account without requiring any manual `.env` setup.

### 3.2 Database Schema (`packages/database` & `packages/auth`)

- Add `onboardingCompleted: boolean("onboarding_completed").notNull().default(false)` to the `users` table in `packages/database/src/schema.ts`.
- Add `onboardingCompleted` to `AHADEMY_USER_ADDITIONAL_FIELDS` in `packages/auth/src/config.ts`:
  ```ts
  onboardingCompleted: {
    type: "boolean",
    required: false,
    defaultValue: false,
    input: true
  }
  ```
- Export `AuthUserActor` with `readonly onboardingCompleted?: boolean | null | undefined`.

### 3.3 Effect v4 `AuthPgDatabase` (`packages/auth/src/auth-db.ts`)

- Define `AuthPgDatabase` (`Context.Service<AuthPgDatabase, ReturnType<typeof drizzle<typeof authTables>>>()("@ahademy/auth/AuthPgDatabase")`).
- Provide `makeAuthPgDatabaseLayer(databaseUrl: string)` using `Layer.scoped` + `Effect.acquireRelease`:
  - Acquire: creates `new Pool({ connectionString: databaseUrl })` and wraps it with `drizzle(pool, { schema: authTables })` (`drizzle-orm/node-postgres`).
  - Release: calls `Effect.promise(() => pool.end()).pipe(Effect.ignore)` cleanly when the server runtime disposes.
- Provide `AuthPgDatabaseLive` deriving `databaseUrl` from `ServerEnv`.

### 3.4 Effect v4 `MailService` (`packages/auth/src/mail-service.ts`)

- **Data shapes:**
  - `MailMessage`: `Schema.Struct({ to, subject, html, text?: string, from?: string })`
  - `MailReceipt`: `Schema.Struct({ messageId, previewUrl?: string, sentAtIso })`
  - `MailDeliveryError`: `Schema.TaggedError("MailDeliveryError")({ reason: Schema.Literals(["SMTP_NOT_CONFIGURED", "ETHEREAL_ACCOUNT_ERROR", "TRANSPORT_SEND_ERROR"]), message: Schema.String })`
- **Service contract (`MailService`):**
  - `sendMail(message: MailMessage): Effect.Effect<MailReceipt, MailDeliveryError>`
  - `getLatestDevPreview(email: string): Effect.Effect<Option.Option<MailReceipt>>`
- **Live layer (`MailServiceLive`):**
  - Built with `Layer.scoped`, yielding `ServerEnv` and creating a bounded `Ref<ReadonlyMap<string, MailReceipt>>` (capped at 50 entries, oldest evicted first).
  - **Explicit SMTP mode:** When `SMTP_HOST`, `SMTP_USER`, and `SMTP_PASS` are all present, acquires a single `nodemailer.createTransport(...)` via `Effect.acquireRelease` (calling `transporter.close()` on release).
  - **Auto-Ethereal dev mode:** When SMTP vars are absent and `NODE_ENV === "development"`, uses `Effect.cached` to lazily provision one Ethereal test account (`nodemailer.createTestAccount()`), acquires its transporter cleanly via `Effect.acquireRelease` on the layer scope, logs the Ethereal account address once via `Effect.logInfo`, and logs every delivered email's `nodemailer.getTestMessageUrl(info)` via `Effect.logInfo`.
  - **Dev preview cache:** Only when `NODE_ENV === "development"` and a `previewUrl` exists, stores the `MailReceipt` in the `Ref` keyed by `message.to.trim().toLowerCase()`.
  - **Production guard:** When SMTP vars are absent and `NODE_ENV !== "development"`, `sendMail` fails with `MailDeliveryError({ reason: "SMTP_NOT_CONFIGURED", ... })`.
- **Test layer (`makeTestMailServiceLayer`):** Pure `Layer.sync` storing sent messages and synthetic receipts in an Effect `Ref` with zero network I/O.

### 3.5 Server Runtime & Routes (`apps/server/src/worker.ts`)

- Build a scoped runtime inside `makeAhademyWorkerHandler(options)` that wires:
  - `AuthService` backed by `AuthPgDatabase` (when `options.drizzleDb` is passed or `DATABASE_URL` is configured in live server mode) and `MailService` (using `options.mailLayer` or `MailServiceLive`).
  - Preserve fast unit testing: when tests call `makeAhademyWorkerHandler({ authConfig })` without `databaseUrl` and without `NODE_ENV === "development"` live env, keep existing unit-test ergonomics intact while live `apps/server` dev/prod boots with real Postgres + `MailServiceLive`.
- Expose auth routes before RPC handling:
  - `GET /api/auth/providers`: returns `{ google: boolean, magicLink: true, devMailPreview: boolean }`.
  - `GET /api/auth/dev/magic-link-preview?email=...`: returns HTTP `404` whenever `NODE_ENV !== "development"`. In `development`, looks up `MailService.getLatestDevPreview(email)` and returns `{ previewUrl, messageId, sentAtIso }` (or `404` if none).
  - All other `/api/auth/*`: delegates to `auth.handler(request)`.
- **Magic Link email template:** Styled, clean HTML + plain-text Magic Link email in `packages/auth/src/config.ts` with `magicLinkUrl` rewritten from `BETTER_AUTH_URL` to `WEB_ORIGIN` (e.g. `http://localhost:3001/api/auth/magic-link/verify?...`).

### 3.6 P0 Fail-Closed Admin Guard (Domain + Router + Server RPC)

1. **Fail-closed domain guard (`packages/domain/src/domains/identity/academic-profile.ts`):**
   - Add `"unauthenticated"` to `AdminRouteGuardDecision` (`reason: "unauthenticated" | "banned" | "forbidden_role"`).
   - Change `evaluateAdminRouteGuard(actor, locale)`: when `actor === undefined`, return `{ allowed: false, reason: "unauthenticated", message: ... }` instead of `{ allowed: true }`.
   - Update tests (`packages/domain/test/learning-loop.test.ts` and `apps/web/test/*`) so admin tests pass an explicit `{ role: "admin" }` actor and explicitly assert `evaluateAdminRouteGuard(undefined)` denies access!
2. **Router auth hydration (`apps/web/src/main.tsx` & `apps/web/src/router.tsx`):**
   - `AhademyRouterContext` supports either a pre-supplied `auth` actor (used by tests and after session hydration) or an optional `resolveAuth?: () => Promise<AdminGuardActor | undefined>` resolver provided by `main.tsx` (calling `AuthApiClient.getSession()`).
   - `enforceAdminRouteBeforeLoad` is `async`-capable: if `context.auth === undefined && context.resolveAuth !== undefined`, it awaits `context.resolveAuth()` first (so a real signed-in Admin hard-refreshing `/admin` is verified cleanly without a false redirect). It then evaluates `evaluateAdminRouteGuard(resolvedActor, context.locale)` and immediately throws `redirect({ to: "/", search: { adminDenied: decision.reason, redirect: location.href } })` whenever `!decision.allowed` (`unauthenticated`, `forbidden_role`, or `banned`).
   - Navigating directly to `/admin`, `/admin/lessons`, `/admin/exams`, `/admin/storage`, or `/admin/moderation` as a guest or student redirects away before `[data-slot="admin-layout"]` ever mounts.
3. **Server RPC session enforcement (`apps/server/src/worker.ts` & `apps/server/src/domains/admin/`):**
   - Define `CurrentAuthActor` (`Context.Service<CurrentAuthActor, Option.Option<AuthUserActor>>()`).
   - On every `/rpc` request in `worker.ts`, resolve the verified Better Auth session from the incoming request cookie headers (`auth.api.getSession({ headers: request.headers })`) and provide `CurrentAuthActor` into the RPC handler execution context.
   - Admin store methods (`upsertConceptPack`, `deleteConceptPack`, `upsertMockExam`, `updateCommunityPost`, `banUserAccount`, `unbanUserAccount`, `reviewTeacherVerification`, `listTeacherVerificationRequests`) authorize strictly against the verified session actor from `CurrentAuthActor` (falling back to the store lookup ONLY in isolated unit tests that construct `AdminStore` directly without an HTTP layer), so client-spoofed `actorUserId: "user-admin-1"` over HTTP `/rpc` fails with `ForbiddenAdminError`!

### 3.7 Web Vite Proxy & Effect `AuthApiClient` (`apps/web/`)

- **Vite dev proxy (`apps/web/vite.config.ts`):**
  ```ts
  proxy: {
    "/api/auth": { target: "http://localhost:3000", changeOrigin: false },
    "/rpc": { target: "http://localhost:3000", changeOrigin: false },
    "/health": { target: "http://localhost:3000", changeOrigin: false }
  }
  ```
- **Effect `AuthApiClient` (`apps/web/src/shared/auth-client.ts`):**
  - Allowlisted in `packages/config/oxlint/index.ts` under `automation/no-direct-fetch`.
  - Uses `Effect.fn("AuthApiClient.*")`, `credentials: "include"`, `Schema.decodeUnknownEffect`, and typed `AuthApiError`.
  - Operations: `getSession`, `getAuthCapabilities`, `signInWithEmail`, `signUpWithEmail`, `requestMagicLink`, `getDevMagicLinkPreview`, `signInWithGoogle`, `updateUserProfile`, `signOut`.
- **Real `/login` UX (`AuthLoginScreen.tsx`) & Shell Boot (`AhademyAppShell.tsx`):**
  - Submitting Email/Password Sign In or Sign Up invokes real `signInWithEmail` / `signUpWithEmail`, disables submit while loading, displays real server errors (including `better-auth-harmony` disposable email rejections and invalid credentials), and transitions to `/onboarding` when `user.onboardingCompleted !== true` or `/` when `true`.
  - Requesting a Magic Link invokes real `requestMagicLink` (with `callbackURL: "/"` and `newUserCallbackURL: "/onboarding"`). It does **NOT** fake-sign-in immediately; instead it displays a clear "Check your inbox" status card with a Resend button and, in local development when `previewUrl` is returned, a clickable **"Open Ethereal Email Preview"** button (`data-slot="auth-ethereal-preview-link"`).
  - Google button checks `getAuthCapabilities()`: when `google === true`, calls `signInWithGoogle`; when `false`, displays an honest inline notice that Google sign-in is not configured in this environment instead of faking a login.
  - `AhademyAppShell.tsx` hydrates the real session via `getSession()` on mount (and clears guest fallback / updates router auth context), persists onboarding completion via `updateUserProfile({ onboardingCompleted: true, ... })`, and calls real `signOut()` on sign-out.

---

## 4. Error Handling & Edge Cases

- **Disposable email blocked by `better-auth-harmony`:** Map Better Auth error codes/messages into clean Vietnamese and English error banners on `/login`.
- **Server unreachable during dev (`apps/server` not running):** `getSession()` degrades gracefully to guest mode without crashing the app; attempting to submit `/login` shows a clear localized error explaining that the authentication server is unreachable rather than silently faking a sign-in.
- **Invalid/expired Magic Link token:** Better Auth redirects to `/login?error=...`; `/login` reads `?error=` query params and shows an actionable localized notice to request a fresh Magic Link.
- **Banned admin account:** Both `evaluateAdminRouteGuard` and server `requireAdminActor` reject with `banned` / `UserBannedError`.

---

## 5. Verification Strategy

1. **Unit & Integration Tests:**
   - `packages/auth/test/mail-service.test.ts`: test `makeTestMailServiceLayer`, `MailServiceLive` with mocked `nodemailer` (explicit SMTP, auto-Ethereal `Effect.cached` reuse, dev preview `Ref` 50-item cap, production fail-fast without SMTP).
   - `packages/auth/test/auth.test.ts`: verify `onboardingCompleted` field, `better-auth-harmony` + `magicLink` HTML/text dispatch through `MailService`.
   - `packages/domain/test/learning-loop.test.ts`: verify `evaluateAdminRouteGuard(undefined)` returns `{ allowed: false, reason: "unauthenticated" }`.
   - `apps/server/test/worker-auth-and-admin.test.ts`: verify `/api/auth/providers`, `/api/auth/dev/magic-link-preview` (200 in dev, 404 in prod), and unauthenticated `/rpc` call to `UpsertConceptPack` with spoofed `actorUserId: "user-admin-1"` returns `ForbiddenAdminError`.
   - `apps/web/test/AuthLoginRealApi.test.tsx`: verify real `AuthApiClient` wiring on `/login` (email sign-in, disposable email error display, Magic Link stays on inbox state + renders Ethereal preview button, unconfigured Google button does not fake login, unauthenticated guest visiting `/admin` is redirected away).
2. **Live End-to-End Verification (Docker Postgres + Ethereal Mail):**
   - Start Docker Postgres (`pnpm docker:up`) and push schema (`pnpm db:push`).
   - Run `pnpm dev` (`@ahademy/server` on `3000` + `@ahademy/web` on `3001`).
   - Verify in live browser:
     1. Visiting `/admin` and `/admin/moderation` as a guest immediately redirects to `/` (`adminDenied=unauthenticated`).
     2. Signing up on `/login` with a disposable email (`test@mailinator.com`) is rejected by `better-auth-harmony`.
     3. Signing up with a real email persists the user in Postgres and routes to `/onboarding`.
     4. Requesting a Magic Link sends a real email via Ethereal Mail, exposes the clickable Ethereal preview link on `/login`, and clicking the verification link signs the user in with a real persistent `HttpOnly` session cookie across full page reload.
