# Ahademy Desktop App and Local Provider Daemon Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Ahademy Electron desktop app (`apps/desktop`) and bundled local Effect v4 provider daemon (`apps/local-daemon`) for macOS and Windows so students get automatic local CLI detection (OpenCode, Ollama, and LM Studio in v1, extensible to Claude Code and Codex in Phase 2), zero-CORS local model access, OS-encrypted secret storage, and 100% reuse of `apps/web`.

**Architecture:** Electron serves the existing `apps/web/dist` bundle under a custom privileged scheme (`ahademy://app/` in production, proxied Vite HMR under `ahademy-dev://app/` in dev) and spawns `apps/local-daemon` as a child process using Electron's own built-in Node binary (`ELECTRON_RUN_AS_NODE=1`) with a per-launch 32-byte secret delivered over FD 3 (`--bootstrap-fd 3`). The web app detects `window.ahademyDesktop` and swaps `ProviderConfigService` and `ProviderRuntimeService` via Effect `Layer`, degrading gracefully to existing browser-only BYOK behavior when run outside Electron.

**Tech Stack:** Electron (`electron`, `electron-builder`, `electron-updater`), Effect `4.1.2`, `@effect/platform-node` `4.1.2`, `@tanstack/ai` `1.2.0`, `@tanstack/ai-effect` `0.1.0`, `@tanstack/redact` `0.3.1`, `vite-plus` `1.5.0`, `vitest` `5.1.0`, `pnpm` `12.18.0`, Node `>=26.12.1`.

## Global Constraints

- Pin Effect to `4.1.2` and `@effect/platform-node` to `4.1.2` via `catalog:` in `pnpm-workspace.yaml`.
- Omit `.js` extensions on all relative TypeScript imports and import Vite/Vitest APIs through `vite-plus` and `vite-plus/test`.
- Keep `packages/domain/src/` free of Node built-ins (`node:*`) and Electron imports (`automation/no-api-backend-imports`).
- Keep `0` React state or effect hooks (`useState`, `useEffect`, `useReducer`) in any new `.tsx` file (`automation/no-react-state-hooks`).
- Keep `ByokHomeworkSolverDrawer.tsx` at or below `20` legacy React state/effect hooks and free of hardcoded Vietnamese literals (`forbidVietnameseLiteralsInFiles`).
- Author all Vietnamese copy in `packages/domain/src/ai/local-tutor-skills.ts` and `messages/vi.json` with full Vietnamese diacritics paired with English copy.
- Use `@ahademy/ui` primitives and radius tokens (`rounded`, `rounded-sm`, `border-2`, `elevate`) in all UI changes, with zero `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-2xl`, or Tailwind `shadow-*` overrides.
- Satisfy `exactOptionalPropertyTypes: true` and `noUncheckedIndexedAccess: true` in `packages/config/tsconfig.base.json`.
- Never place long-lived tokens or secrets in CLI arguments, environment variables, query strings, or unencrypted browser storage.
- Never write unnecessary comments; add comments only for non-obvious invariants.

---

## File Structure

### Phase 1: Domain Contracts, Effect Layers, and Monorepo Guardrails
- Create: `packages/domain/src/desktop/contracts.ts` (Effect Schemas for `DesktopBridge`, `DesktopDaemonBootstrap`, `LocalCliProviderId`, `RuntimeProviderId`, `RuntimeProviderSnapshot`, `DaemonChatStreamRequest`, `DaemonChatChunk`, `DesktopUpdateStatus`)
- Create: `packages/domain/src/ai/provider-runtime-service.ts` (Effect `ProviderRuntimeService` tag and error types decoupling UI from browser `fetch` and `AhademyByokTextAdapter`)
- Create: `packages/domain/test/desktop-contracts.test.ts` (Schema round-trip, HMAC bootstrap token verification, and contract tests)
- Modify: `packages/domain/src/index.ts` (re-export desktop contracts and `ProviderRuntimeService`)
- Modify: `packages/domain/src/ai/provider-config-service.ts` (add `getEnabledProviders`, `setEnabledProviders`, `clearAllSecrets`)
- Modify: `packages/domain/src/machines/provider-config.ts` (hold `enabledProviders` inside `ProviderConfigSnapshot` and add `SetEnabledProviders` / `ClearAllSecrets` events)
- Modify: `apps/web/src/shared/provider-config-service-live.ts` (implement the three new `ProviderConfigService` methods)
- Create: `apps/web/src/shared/provider-runtime-live.ts` (`BrowserProviderRuntimeLive` default web implementation)
- Modify: `apps/web/src/shared/atom-runtime.ts` (export `resolveRuntimeAppLayer()` switching cleanly between browser and desktop layers)
- Modify: `apps/web/src/shared/rpc-client.ts` (resolve default RPC endpoint from `VITE_SERVER_URL` when running on non-HTTP origins like `ahademy://app/`)
- Modify: `packages/config/oxlint/index.ts` (add strict Effect overrides for `apps/local-daemon/src/**/*.ts` and `apps/desktop/src/**/*.ts`, and allow `apps/web/src/shared/desktop-local-adapter.ts` in `no-direct-fetch`)
- Modify: `pnpm-workspace.yaml` (add `electron`, `electron-builder`, `electron-updater`, `acorn` to `catalog:`)

### Phase 2: Local Node/Effect Provider Daemon (`apps/local-daemon`)
- Create: `apps/local-daemon/package.json`
- Create: `apps/local-daemon/tsconfig.json`
- Create: `apps/local-daemon/vite.config.ts` (`vp pack` bundling `src/bin.ts` -> `dist/bin.mjs`)
- Create: `apps/local-daemon/vitest.config.ts`
- Create: `apps/local-daemon/src/bootstrap.ts` (FD 3 JSON bootstrap reader + 12-hour rotating HMAC-SHA256 bearer verifier)
- Create: `apps/local-daemon/src/ownership.ts` (single-owner SQLite lock `daemon-owner.sqlite` exiting with code `78` on contention + `process.ppid` launcher watchdog)
- Create: `apps/local-daemon/src/drivers/types.ts` (`LocalProviderDriver` interface + process-group `SIGTERM -> SIGKILL` teardown helper)
- Create: `apps/local-daemon/src/drivers/local-openai-driver.ts` (Ollama `127.0.0.1:11434` and LM Studio `127.0.0.1:1234` loopback driver with zero CORS prompts)
- Create: `apps/local-daemon/src/drivers/opencode/version-probe.ts` (`opencode --version` v1/v2 classifier + `/api/info` and `/global/health` JSON probe)
- Create: `apps/local-daemon/src/drivers/opencode/server-ledger.ts` (`<stateDir>/opencode-servers/` PID/PGID/startTime orphan reaper)
- Create: `apps/local-daemon/src/drivers/opencode/server-owner.ts` (ref-counted `opencode serve` borrower pool with 30-second idle TTL and `Redacted` v2 `OPENCODE_PASSWORD`)
- Create: `apps/local-daemon/src/drivers/opencode/driver.ts` (`OpenCodeDriver` implementing `LocalProviderDriver` with catalog discovery and SSE streaming)
- Create: `apps/local-daemon/src/registry.ts` (`ProviderRegistryService` combining all drivers, serialized refreshes via `Semaphore(1)`, and cached snapshots)
- Create: `apps/local-daemon/src/http-server.ts` (loopback `127.0.0.1` HTTP + SSE server with Origin checks and Bearer auth: `GET /health`, `GET /v1/providers`, `POST /v1/providers/refresh`, `POST /v1/chat/stream`)
- Create: `apps/local-daemon/src/bin.ts` (Effect `NodeRuntime.runMain` entry point racing HTTP server against launcher watchdog)
- Create: `apps/local-daemon/test/bootstrap-and-ownership.test.ts`
- Create: `apps/local-daemon/test/opencode-and-http.test.ts`

### Phase 3: Electron Desktop Shell (`apps/desktop`)
- Create: `apps/desktop/package.json`
- Create: `apps/desktop/tsconfig.json`
- Create: `apps/desktop/vite.config.ts` (multi-entry `vp pack` emitting `boot.cjs`, `compileCache.cjs`, `main.cjs`, and self-contained sandboxed `preload.cjs`)
- Create: `apps/desktop/scripts/verify-preload-bundle.mjs` (AST + `node:vm` sandbox verification for `preload.cjs`)
- Create: `apps/desktop/scripts/dev-desktop.mjs` (unified dev runner coordinating Vite HMR, daemon watch build, and Electron restart)
- Create: `apps/desktop/src/compileCache.ts` and `apps/desktop/src/boot.ts`
- Create: `apps/desktop/src/shell-env.ts` (macOS login-shell `PATH` + `launchctl` fallback and Windows PowerShell `PATH` hydration)
- Create: `apps/desktop/src/secret-vault.ts` (Electron `safeStorage` encrypted key store with `0o600` file writes)
- Create: `apps/desktop/src/daemon-manager.ts` (Effect supervisor spawning `process.execPath` with `ELECTRON_RUN_AS_NODE=1` and `--bootstrap-fd 3`, readiness probe, crash backoff, exit `78` handling, clean teardown)
- Create: `apps/desktop/src/protocol.ts` (`ahademy://app/` static asset handler and `ahademy-dev://app/` Vite proxy with strict CSP)
- Create: `apps/desktop/src/window.ts` (hardened `BrowserWindow`, validated bounds persistence, `render-process-gone` recovery, external URL allowlist)
- Create: `apps/desktop/src/ipc.ts` (Schema-validated `ipcMain.handle` registrations verifying `event.sender.id`)
- Create: `apps/desktop/src/preload.ts` (`contextBridge.exposeInMainWorld("ahademyDesktop", ...)`)
- Create: `apps/desktop/src/updater.ts` (`electron-updater` wrapper with explicit daemon teardown before `quitAndInstall`)
- Create: `apps/desktop/src/main.ts` (Effect layer composition, pre-ready scheme registration, single-instance lock, `ahademy://` deep links, graceful `before-quit` with 10s stall escape hatch)
- Create: `apps/desktop/test/desktop-shell.test.ts`

### Phase 4: Web Desktop Integration and UI
- Create: `apps/web/src/vite-env.d.ts` (or extend existing global `Window` declaration with `ahademyDesktop?: DesktopBridge`)
- Create: `apps/web/src/shared/desktop-local-adapter.ts` (`DesktopLocalTextAdapter` subclassing `@tanstack/ai/adapters` `BaseTextAdapter` over loopback HTTP/SSE)
- Create: `apps/web/src/shared/desktop-provider-config-live.ts` (`DesktopProviderConfigServiceLive` backed by `window.ahademyDesktop.secrets`)
- Create: `apps/web/src/shared/desktop-provider-runtime-live.ts` (`DesktopProviderRuntimeLive` backed by `apps/local-daemon`)
- Modify: `packages/ui/src/components/ai-provider-icon.tsx` (add `"opencode"` brand SVG mark)
- Modify: `packages/domain/src/ai/local-tutor-skills.ts` (add bilingual desktop provider labels, OpenCode install guidance, and update banner copy)
- Modify: `apps/web/src/domains/curriculum/TutorProviderSettingsDialog.tsx` (display desktop-detected CLI providers and version badges when `isDesktopRuntime`, hide browser `OLLAMA_ORIGINS=*` hint on desktop)
- Modify: `apps/web/src/ByokHomeworkSolverDrawer.tsx` (consume `ProviderRuntimeService` instead of calling `probeByokProviderConnection` and `makeByokTanStackAdapter` directly)
- Modify: `apps/web/test/CommunityAndByok.test.tsx` and `packages/ui/test/ui.test.tsx`

### Phase 5: Packaging, Code Signing, and Auto-Update
- Create: `apps/desktop/resources/entitlements.mac.plist`
- Create: `apps/desktop/scripts/build-desktop-artifact.ts` (`electron-builder` packaging for macOS `arm64`/`x64` and Windows `x64` NSIS)
- Create: `.github/workflows/desktop-release.yml` (CI signing, Apple notarization, Windows signing, and GitHub Releases publish)
- Modify: `package.json` (add `dev:desktop`, `build:desktop`, `package:mac`, `package:win` root scripts)

---

## Phase 1: Pure Domain Contracts and Web Provider Seam

### Task 1: Define desktop bridge, bootstrap token, and local provider contracts in `packages/domain`

**Files:**
- Create: `packages/domain/src/desktop/contracts.ts`
- Create: `packages/domain/src/ai/provider-runtime-service.ts`
- Modify: `packages/domain/src/index.ts`
- Test: `packages/domain/test/desktop-contracts.test.ts`

**Interfaces:**
- Consumes: `ByokProviderKind`, `ByokProviderProbeResult`, `ByokModelOption`, `AnyTextAdapter` from `@tanstack/ai` and `packages/domain/src/ai/byok-tutor.ts`
- Produces:
  - `LocalCliProviderId` (`"opencode"` in v1; extensible schema)
  - `RuntimeProviderId` (`ByokProviderKind | LocalCliProviderId`)
  - `DesktopDaemonBootstrapSchema` / `DesktopDaemonBootstrap`
  - `RuntimeProviderSnapshotSchema` / `RuntimeProviderSnapshot`
  - `DaemonChatStreamRequestSchema` / `DaemonChatStreamRequest`
  - `DaemonChatChunkSchema` / `DaemonChatChunk`
  - `DesktopUpdateStatusSchema` / `DesktopUpdateStatus`
  - `DesktopBridge` interface
  - `ProviderRuntimeService` (`Context.Service`) and `ProviderRuntimeError` (`Schema.TaggedError`)

- [ ] **Step 1: Write the failing test**

Create `packages/domain/test/desktop-contracts.test.ts`:

```ts
import { Schema } from "effect"
import { describe, expect, it } from "vite-plus/test"
import {
	DaemonChatChunkSchema,
	DesktopDaemonBootstrapSchema,
	RuntimeProviderSnapshotSchema
} from "../src/desktop/contracts"

describe("desktop contracts", () => {
	it("round-trips DesktopDaemonBootstrap and RuntimeProviderSnapshot through Effect Schema", () => {
		const bootstrap = Schema.decodeUnknownSync(DesktopDaemonBootstrapSchema)({
			httpBaseUrl: "http://127.0.0.1:17410",
			token: "v1.1000.abcdef",
			daemonVersion: "0.1.0",
			platform: "darwin"
		})
		expect(bootstrap.httpBaseUrl).toBe("http://127.0.0.1:17410")

		const snapshot = Schema.decodeUnknownSync(RuntimeProviderSnapshotSchema)({
			id: "opencode",
			label: "OpenCode",
			transport: "local_cli",
			status: "ready",
			version: "2.1.0",
			requiresApiKey: false,
			models: [
				{
					slug: "opencode/big-pickle",
					label: "Big Pickle",
					supportsVision: false,
					isFree: true
				}
			]
		})
		expect(snapshot.models[0]?.isFree).toBe(true)

		const chunk = Schema.decodeUnknownSync(DaemonChatChunkSchema)({
			_tag: "TextDelta",
			delta: "Xin chào"
		})
		expect(chunk._tag).toBe("TextDelta")
	})

	it("rejects non-loopback httpBaseUrl in DesktopDaemonBootstrapSchema", () => {
		expect(() =>
			Schema.decodeUnknownSync(DesktopDaemonBootstrapSchema)({
				httpBaseUrl: "http://0.0.0.0:17410",
				token: "v1.1000.abcdef",
				daemonVersion: "0.1.0",
				platform: "darwin"
			})
		).toThrow()
	})
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/domain exec vp test run test/desktop-contracts.test.ts`
Expected: FAIL because `../src/desktop/contracts` does not exist yet.

- [ ] **Step 3: Implement desktop contracts and `ProviderRuntimeService`**

Create `packages/domain/src/desktop/contracts.ts`:

```ts
import { Schema } from "effect"
import { ByokProviderKind } from "../ai/byok-tutor"

export const LocalCliProviderIdSchema = Schema.Literals(["opencode"])
export type LocalCliProviderId = typeof LocalCliProviderIdSchema.Type

export const RuntimeProviderIdSchema = Schema.Union([
	ByokProviderKind,
	LocalCliProviderIdSchema
])
export type RuntimeProviderId = typeof RuntimeProviderIdSchema.Type

export const DesktopPlatformSchema = Schema.Literals([
	"darwin",
	"win32",
	"linux"
])
export type DesktopPlatform = typeof DesktopPlatformSchema.Type

const LoopbackHttpUrlSchema = Schema.String.pipe(
	Schema.filter(
		(value) => /^http:\/\/(127\.0\.0\.1|localhost):\d{2,5}$/.test(value),
		{
			identifier: "LoopbackHttpUrl",
			description: "Loopback http://127.0.0.1:<port> or http://localhost:<port>"
		}
	)
)

export const DesktopDaemonBootstrapSchema = Schema.Struct({
	httpBaseUrl: LoopbackHttpUrlSchema,
	token: Schema.String.pipe(Schema.minLength(8)),
	daemonVersion: Schema.String,
	platform: DesktopPlatformSchema
})
export type DesktopDaemonBootstrap = typeof DesktopDaemonBootstrapSchema.Type

export const RuntimeModelDescriptorSchema = Schema.Struct({
	slug: Schema.String,
	label: Schema.String,
	supportsVision: Schema.Boolean,
	isFree: Schema.optional(Schema.Boolean)
})
export type RuntimeModelDescriptor = typeof RuntimeModelDescriptorSchema.Type

export const RuntimeProviderSnapshotSchema = Schema.Struct({
	id: RuntimeProviderIdSchema,
	label: Schema.String,
	transport: Schema.Literals(["cloud_byok", "local_http", "local_cli"]),
	status: Schema.Literals([
		"ready",
		"unauthenticated",
		"not_installed",
		"unreachable",
		"error"
	]),
	version: Schema.optional(Schema.String),
	detail: Schema.optional(Schema.String),
	requiresApiKey: Schema.Boolean,
	models: Schema.Array(RuntimeModelDescriptorSchema)
})
export type RuntimeProviderSnapshot = typeof RuntimeProviderSnapshotSchema.Type

export const DaemonChatMessageSchema = Schema.Struct({
	role: Schema.Literals(["system", "user", "assistant"]),
	content: Schema.String
})
export type DaemonChatMessage = typeof DaemonChatMessageSchema.Type

export const DaemonChatStreamRequestSchema = Schema.Struct({
	provider: RuntimeProviderIdSchema,
	model: Schema.String,
	messages: Schema.Array(DaemonChatMessageSchema),
	baseUrl: Schema.optional(Schema.String)
})
export type DaemonChatStreamRequest = typeof DaemonChatStreamRequestSchema.Type

export const DaemonChatChunkSchema = Schema.Union([
	Schema.Struct({
		_tag: Schema.Literal("TextDelta"),
		delta: Schema.String
	}),
	Schema.Struct({
		_tag: Schema.Literal("Done")
	}),
	Schema.Struct({
		_tag: Schema.Literal("Error"),
		message: Schema.String
	})
])
export type DaemonChatChunk = typeof DaemonChatChunkSchema.Type

export const DesktopUpdateStatusSchema = Schema.Union([
	Schema.Struct({ _tag: Schema.Literal("Idle") }),
	Schema.Struct({ _tag: Schema.Literal("Disabled") }),
	Schema.Struct({ _tag: Schema.Literal("Checking") }),
	Schema.Struct({ _tag: Schema.Literal("Available"), version: Schema.String }),
	Schema.Struct({
		_tag: Schema.Literal("Downloading"),
		percent: Schema.Number
	}),
	Schema.Struct({ _tag: Schema.Literal("Ready"), version: Schema.String }),
	Schema.Struct({ _tag: Schema.Literal("Error"), message: Schema.String })
])
export type DesktopUpdateStatus = typeof DesktopUpdateStatusSchema.Type

export interface DesktopBridge {
	readonly appVersion: string
	readonly platform: DesktopPlatform
	readonly getDaemonBootstrap: () => Promise<DesktopDaemonBootstrap>
	readonly getDaemonAuthToken: () => Promise<string>
	readonly secrets: {
		readonly get: (key: string) => Promise<string | null>
		readonly set: (key: string, value: string) => Promise<void>
		readonly delete: (key: string) => Promise<void>
		readonly clearAll: () => Promise<void>
	}
	readonly shell: {
		readonly openExternal: (url: string) => Promise<void>
	}
	readonly updates: {
		readonly getStatus: () => Promise<DesktopUpdateStatus>
		readonly checkForUpdates: () => Promise<void>
		readonly downloadAndInstall: () => Promise<void>
		readonly onStatusChange: (
			listener: (status: DesktopUpdateStatus) => void
		) => () => void
	}
	readonly onDeepLink: (listener: (url: string) => void) => () => void
}
```

Create `packages/domain/src/ai/provider-runtime-service.ts`:

```ts
import type { AnyTextAdapter } from "@tanstack/ai"
import { Context, Data, type Effect } from "effect"
import type {
	RuntimeProviderId,
	RuntimeProviderSnapshot
} from "../desktop/contracts"
import type { ByokProviderProbeResult } from "./byok-tutor"

export class ProviderRuntimeError extends Data.TaggedError(
	"ProviderRuntimeError"
)<{
	readonly provider: RuntimeProviderId
	readonly message: string
}> {}

export interface ProviderRuntimeProbeInput {
	readonly provider: RuntimeProviderId
	readonly apiKey: string
	readonly model: string
	readonly baseUrl?: string | undefined
}

export interface ProviderRuntimeAdapterInput {
	readonly provider: RuntimeProviderId
	readonly apiKey: string
	readonly model: string
	readonly baseUrl?: string | undefined
}

export interface ProviderRuntimeService {
	readonly isDesktopRuntime: boolean
	readonly listSnapshots: () => Effect.Effect<
		ReadonlyArray<RuntimeProviderSnapshot>
	>
	readonly refreshAllSnapshots: () => Effect.Effect<
		ReadonlyArray<RuntimeProviderSnapshot>
	>
	readonly probeProvider: (
		input: ProviderRuntimeProbeInput
	) => Effect.Effect<ByokProviderProbeResult>
	readonly createTextAdapter: (
		input: ProviderRuntimeAdapterInput
	) => Effect.Effect<AnyTextAdapter, ProviderRuntimeError>
}

export const ProviderRuntimeService = Context.Service<ProviderRuntimeService>(
	"@ahademy/domain/ProviderRuntimeService"
)
```

Export both modules from `packages/domain/src/index.ts`.

- [ ] **Step 4: Run test and typecheck to verify**

Run: `pnpm --filter @ahademy/domain exec vp test run test/desktop-contracts.test.ts && pnpm typecheck`
Expected: PASS (`2` tests pass, `9/9` typecheck green).

- [ ] **Step 5: Commit**

```bash
git add packages/domain/src/desktop/contracts.ts packages/domain/src/ai/provider-runtime-service.ts packages/domain/src/index.ts packages/domain/test/desktop-contracts.test.ts
git commit -m "feat(domain): add desktop bridge schemas and ProviderRuntimeService contract"
```

---

### Task 2: Close `ProviderConfigService` storage leaks and add `BrowserProviderRuntimeLive`

**Files:**
- Modify: `packages/domain/src/ai/provider-config-service.ts:12-42`
- Modify: `packages/domain/src/machines/provider-config.ts:10-130`
- Modify: `apps/web/src/shared/provider-config-service-live.ts:1-181`
- Create: `apps/web/src/shared/provider-runtime-live.ts`
- Modify: `apps/web/src/shared/atom-runtime.ts:1-60`
- Test: `packages/domain/test/provider-config-machine.test.ts`

**Interfaces:**
- Consumes: `ProviderRuntimeService`, `ProviderRuntimeError` (Task 1), `makeByokTanStackAdapter`, `probeByokProviderConnection`
- Produces:
  - `ProviderConfigService.getEnabledProviders()`, `setEnabledProviders(map)`, `clearAllSecrets()`
  - `BrowserProviderRuntimeLive: Layer.Layer<ProviderRuntimeService>`
  - `resolveAppLayer(options?)` in `apps/web/src/shared/atom-runtime.ts`

- [ ] **Step 1: Write the failing test**

Append a test case to `packages/domain/test/provider-config-machine.test.ts` verifying that `ProviderConfigMachine` persists `enabledProviders` via `ProviderConfigService.setEnabledProviders` and resets keys via `ClearAllSecrets`:

```ts
it("loads and updates enabledProviders and clears secrets through ProviderConfigService", async () => {
	const enabledState: Record<ByokProviderKind, boolean> = {
		gemini: true,
		openai: true,
		anthropic: true,
		openrouter: true,
		ollama: true,
		lmstudio: true
	}
	let clearAllCalls = 0
	const testLayer = Layer.succeed(
		ProviderConfigService,
		ProviderConfigService.of({
			...makeInMemoryProviderConfigService(),
			getEnabledProviders: () => Effect.succeed({ ...enabledState }),
			setEnabledProviders: (next) =>
				Effect.sync(() => {
					Object.assign(enabledState, next)
				}),
			clearAllSecrets: () =>
				Effect.sync(() => {
					clearAllCalls += 1
				})
		})
	)
	const result = await Effect.runPromise(
		Effect.gen(function*() {
			const svc = yield* ProviderConfigService
			yield* svc.setEnabledProviders({ ...enabledState, anthropic: false })
			const loaded = yield* svc.getEnabledProviders()
			yield* svc.clearAllSecrets()
			return { loaded, clearAllCalls }
		}).pipe(Effect.provide(testLayer))
	)
	expect(result.loaded.anthropic).toBe(false)
	expect(result.clearAllCalls).toBe(1)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/domain exec vp test run test/provider-config-machine.test.ts`
Expected: FAIL because `getEnabledProviders`, `setEnabledProviders`, and `clearAllSecrets` do not exist on `ProviderConfigService`.

- [ ] **Step 3: Extend `ProviderConfigService`, `ProviderConfigMachine`, and create `BrowserProviderRuntimeLive`**

1. In `packages/domain/src/ai/provider-config-service.ts`, add:
```ts
	readonly getEnabledProviders: () => Effect.Effect<
		Readonly<Record<ByokProviderKind, boolean>>
	>
	readonly setEnabledProviders: (
		enabled: Readonly<Record<ByokProviderKind, boolean>>
	) => Effect.Effect<void>
	readonly clearAllSecrets: () => Effect.Effect<void>
```
2. In `apps/web/src/shared/provider-config-service-live.ts`, delegate `getEnabledProviders`, `setEnabledProviders`, and `clearAllSecrets` to `readEnabledByokProviders`, `writeEnabledByokProviders`, and `clearByokBrowserStorage` from `./byok-storage`.
3. Create `apps/web/src/shared/provider-runtime-live.ts`:

```ts
import {
	BYOK_PROVIDER_CATALOG,
	BYOK_PROVIDER_IDS,
	type ByokProviderKind,
	isByokProviderKind,
	makeByokTanStackAdapter,
	ProviderRuntimeError,
	ProviderRuntimeService,
	probeByokProviderConnection,
	type RuntimeProviderSnapshot
} from "@ahademy/domain"
import { Effect, Layer } from "effect"

const buildBrowserSnapshots = (): ReadonlyArray<RuntimeProviderSnapshot> =>
	BYOK_PROVIDER_IDS.map((provider: ByokProviderKind) => {
		const catalog = BYOK_PROVIDER_CATALOG[provider]
		return {
			id: provider,
			label: catalog.label,
			transport: catalog.isLocal ? "local_http" : "cloud_byok",
			status: catalog.isLocal ? "unreachable" : "unauthenticated",
			requiresApiKey: catalog.requiresApiKey,
			models: catalog.builtInModels.map((entry) => ({
				slug: entry.slug,
				label: entry.label,
				supportsVision: entry.supportsVision,
				...(entry.isFree !== undefined ? { isFree: entry.isFree } : {})
			}))
		}
	})

export const BrowserProviderRuntimeLive: Layer.Layer<ProviderRuntimeService> =
	Layer.succeed(
		ProviderRuntimeService,
		ProviderRuntimeService.of({
			isDesktopRuntime: false,
			listSnapshots: () => Effect.succeed(buildBrowserSnapshots()),
			refreshAllSnapshots: () => Effect.succeed(buildBrowserSnapshots()),
			probeProvider: (input) => {
				if (!isByokProviderKind(input.provider)) {
					return Effect.succeed({
						provider: "gemini",
						status: "unreachable",
						latencyMs: 0,
						discoveredModels: [],
						failure: {
							class: "local_unreachable_or_cors",
							message: "Desktop runtime required for CLI providers."
						}
					})
				}
				return probeByokProviderConnection({
					provider: input.provider,
					apiKey: input.apiKey,
					model: input.model,
					...(input.baseUrl !== undefined ? { baseUrl: input.baseUrl } : {})
				})
			},
			createTextAdapter: (input) => {
				if (!isByokProviderKind(input.provider)) {
					return Effect.fail(
						new ProviderRuntimeError({
							provider: input.provider,
							message: "Desktop runtime required for CLI providers."
						})
					)
				}
				return Effect.succeed(
					makeByokTanStackAdapter({
						provider: input.provider,
						apiKey: input.apiKey,
						model: input.model,
						...(input.baseUrl !== undefined ? { baseUrl: input.baseUrl } : {})
					})
				)
			}
		})
	)
```

4. Merge `BrowserProviderRuntimeLive` into `AppLayer` in `apps/web/src/shared/atom-runtime.ts`.

- [ ] **Step 4: Run tests, typecheck, and lint**

Run: `pnpm --filter @ahademy/domain exec vp test run test/provider-config-machine.test.ts && pnpm typecheck && pnpm lint`
Expected: PASS (`0` lint warnings/errors).

- [ ] **Step 5: Commit**

```bash
git add packages/domain/src/ai/provider-config-service.ts packages/domain/src/machines/provider-config.ts packages/domain/test/provider-config-machine.test.ts apps/web/src/shared/provider-config-service-live.ts apps/web/src/shared/provider-runtime-live.ts apps/web/src/shared/atom-runtime.ts
git commit -m "feat(domain,web): add BrowserProviderRuntimeLive and move enabled providers into ProviderConfigService"
```

---

### Task 3: Register desktop catalog pins, oxlint boundaries, and configurable remote RPC URL

**Files:**
- Modify: `pnpm-workspace.yaml`
- Modify: `packages/config/oxlint/index.ts:338-460`
- Modify: `apps/web/src/shared/rpc-client.ts:26-50`
- Test: `apps/web/test/AhademyAppShell.test.tsx` (add RPC endpoint resolution test)

**Interfaces:**
- Consumes: `VITE_SERVER_URL` from `import.meta.env`
- Produces: `resolveDefaultAhademyRpcEndpoint()` in `apps/web/src/shared/rpc-client.ts`; oxlint strict overrides for `apps/local-daemon/src/**/*.ts` and `apps/desktop/src/**/*.ts`

- [ ] **Step 1: Write the failing test**

Add a unit test checking that `resolveDefaultAhademyRpcEndpoint` returns `"/rpc"` on standard `http:` / `https:` origins and returns `"https://api.ahademy.edu.vn/rpc"` when running on `ahademy://app/` with `serverUrl = "https://api.ahademy.edu.vn"`:

```ts
it("resolves absolute RPC URL on desktop custom scheme and relative /rpc on web origins", () => {
	expect(
		resolveDefaultAhademyRpcEndpoint({
			locationProtocol: "https:",
			serverUrl: "https://api.ahademy.edu.vn"
		})
	).toBe("/rpc")
	expect(
		resolveDefaultAhademyRpcEndpoint({
			locationProtocol: "ahademy:",
			serverUrl: "https://api.ahademy.edu.vn/"
		})
	).toBe("https://api.ahademy.edu.vn/rpc")
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/web exec vp test run test/AhademyAppShell.test.tsx`
Expected: FAIL (`resolveDefaultAhademyRpcEndpoint` not exported).

- [ ] **Step 3: Update `rpc-client.ts`, `packages/config/oxlint/index.ts`, and `pnpm-workspace.yaml`**

1. In `apps/web/src/shared/rpc-client.ts`, export:
```ts
export const resolveDefaultAhademyRpcEndpoint = (input?: {
	readonly locationProtocol?: string | undefined
	readonly serverUrl?: string | undefined
}): string => {
	const protocol =
		input?.locationProtocol ??
		(typeof window !== "undefined" ? window.location.protocol : "http:")
	const isDesktopProtocol =
		protocol === "ahademy:" || protocol === "ahademy-dev:"
	if (!isDesktopProtocol) {
		return "/rpc"
	}
	const configured = (input?.serverUrl ?? "").trim().replace(/\/+$/, "")
	return configured.length > 0 ? `${configured}/rpc` : "/rpc"
}
```
2. In `packages/config/oxlint/index.ts`:
   - Add `"apps/web/src/shared/desktop-local-adapter.ts"` to `automation/no-direct-fetch` `allowedFiles`.
   - Extend `AHADEMY_OXLINT_OVERRIDES` so `apps/local-daemon/src/**/*.ts` and `apps/desktop/src/**/*.ts` enforce `automation/no-try-catch`, `automation/no-global-json`, `automation/no-direct-browser-storage`, and `automation/no-ambient-nondeterminism`.
3. In `pnpm-workspace.yaml`, add desktop catalog versions:
```yaml
  acorn: ^8.14.1
  electron: 44.9.3
  electron-builder: 26.16.1
  electron-updater: ^6.8.9
```
   Run `pnpm install` when ready to pull desktop dev dependencies during Phase 3.

- [ ] **Step 4: Run tests and lint**

Run: `pnpm --filter @ahademy/web exec vp test run test/AhademyAppShell.test.tsx && pnpm lint && pnpm typecheck`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/shared/rpc-client.ts packages/config/oxlint/index.ts pnpm-workspace.yaml apps/web/test/AhademyAppShell.test.tsx
git commit -m "chore(config,web): configure desktop oxlint boundaries and custom-scheme RPC endpoint"
```

---

## Phase 2: Local Node/Effect Provider Daemon (`apps/local-daemon`)

### Task 4: Scaffold `apps/local-daemon`, FD 3 bootstrap auth, SQLite ownership lock, and orphan watchdog

**Files:**
- Create: `apps/local-daemon/package.json`
- Create: `apps/local-daemon/tsconfig.json`
- Create: `apps/local-daemon/vite.config.ts`
- Create: `apps/local-daemon/vitest.config.ts`
- Create: `apps/local-daemon/src/bootstrap.ts`
- Create: `apps/local-daemon/src/ownership.ts`
- Test: `apps/local-daemon/test/bootstrap-and-ownership.test.ts`

**Interfaces:**
- Consumes: `effect@4.1.2`, `@effect/platform-node@4.1.2`, `node:crypto`, `node:sqlite` (`DatabaseSync` built into Node 26)
- Produces:
  - `DaemonBootstrapConfigSchema` / `readBootstrapFromFd(fd: number)`
  - `deriveWindowBearerToken(secretHex: string, epochMs: number)`
  - `verifyWindowBearerToken(secretHex: string, candidate: string, epochMs: number): boolean`
  - `DAEMON_EXIT_CODE_LOCKED = 78`
  - `acquireStateDirLock(stateDir: string): Effect.Effect<void, DaemonLockedError, Scope.Scope>`
  - `awaitLauncherLoss(initialPpid: number, pollIntervalMs?: number): Effect.Effect<void>`

- [ ] **Step 1: Scaffold package files and write the failing test**

Create `apps/local-daemon/package.json`:

```json
{
	"name": "@ahademy/local-daemon",
	"version": "0.1.0",
	"private": true,
	"type": "module",
	"scripts": {
		"build": "vp pack",
		"typecheck": "tsc --noEmit",
		"test": "vp test run"
	},
	"dependencies": {
		"@ahademy/domain": "workspace:*",
		"@effect/platform-node": "catalog:",
		"effect": "catalog:"
	},
	"devDependencies": {
		"@ahademy/config": "workspace:*",
		"@effect/vitest": "catalog:",
		"@types/node": "catalog:",
		"typescript": "catalog:",
		"vite-plus": "catalog:",
		"vitest": "catalog:"
	}
}
```

Create `apps/local-daemon/tsconfig.json`:

```json
{
	"extends": "@ahademy/config/tsconfig.base.json",
	"compilerOptions": {
		"types": ["node"]
	},
	"include": ["src", "test", "vite.config.ts", "vitest.config.ts"]
}
```

Create `apps/local-daemon/vite.config.ts`:

```ts
import { defineConfig } from "vite-plus"

export default defineConfig({
	pack: {
		entry: ["src/bin.ts"],
		format: ["esm"],
		platform: "node",
		target: "node26",
		outDir: "dist",
		clean: true,
		noExternal: [/.*/],
		external: [/^node:/]
	}
})
```

Create `apps/local-daemon/vitest.config.ts`:

```ts
import { defineConfig } from "vite-plus"

export default defineConfig({
	test: {
		environment: "node"
	}
})
```

Create `apps/local-daemon/test/bootstrap-and-ownership.test.ts`:

```ts
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { Effect } from "effect"
import { describe, expect, it } from "vite-plus/test"
import {
	deriveWindowBearerToken,
	verifyWindowBearerToken
} from "../src/bootstrap"
import { acquireStateDirLock, DAEMON_EXIT_CODE_LOCKED } from "../src/ownership"

describe("local-daemon bootstrap token and SQLite lock", () => {
	it("accepts current and adjacent 12h HMAC buckets and rejects wrong tokens", () => {
		const secret = "a".repeat(64)
		const now = 1_750_000_000_000
		const currentToken = deriveWindowBearerToken(secret, now)
		const prevToken = deriveWindowBearerToken(secret, now - 12 * 3600 * 1000)
		const expiredToken = deriveWindowBearerToken(secret, now - 36 * 3600 * 1000)

		expect(verifyWindowBearerToken(secret, currentToken, now)).toBe(true)
		expect(verifyWindowBearerToken(secret, prevToken, now)).toBe(true)
		expect(verifyWindowBearerToken(secret, expiredToken, now)).toBe(false)
		expect(verifyWindowBearerToken(secret, "v1.0.deadbeef", now)).toBe(false)
	})

	it("acquires an exclusive SQLite lock and fails with code 78 on concurrent contention", async () => {
		const dir = mkdtempSync(join(tmpdir(), "ahademy-daemon-lock-"))
		try {
			const outcome = await Effect.runPromise(
				Effect.scoped(
					Effect.gen(function*() {
						yield* acquireStateDirLock(dir)
						const second = yield* Effect.exit(
							Effect.scoped(acquireStateDirLock(dir))
						)
						return second._tag
					})
				)
			)
			expect(outcome).toBe("Failure")
			expect(DAEMON_EXIT_CODE_LOCKED).toBe(78)
		} finally {
			rmSync(dir, { recursive: true, force: true })
		}
	})
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm install && pnpm --filter @ahademy/local-daemon exec vp test run test/bootstrap-and-ownership.test.ts`
Expected: FAIL because `../src/bootstrap` and `../src/ownership` do not exist yet.

- [ ] **Step 3: Implement `bootstrap.ts` and `ownership.ts`**

Create `apps/local-daemon/src/bootstrap.ts`:

```ts
import { createHmac, timingSafeEqual } from "node:crypto"
import { readFileSync } from "node:fs"
import { Data, Effect, Schema } from "effect"

const WINDOW_MS = 12 * 60 * 60 * 1000

export class DaemonBootstrapError extends Data.TaggedError(
	"DaemonBootstrapError"
)<{
	readonly message: string
}> {}

export const DaemonBootstrapPayloadSchema = Schema.Struct({
	port: Schema.Number.pipe(Schema.int(), Schema.between(1024, 65535)),
	secretHex: Schema.String.pipe(Schema.minLength(64)),
	stateDir: Schema.String.pipe(Schema.minLength(1)),
	allowedOrigins: Schema.Array(Schema.String)
})
export type DaemonBootstrapPayload = typeof DaemonBootstrapPayloadSchema.Type

const computeBucketToken = (secretHex: string, bucket: number): string => {
	const digest = createHmac("sha256", Buffer.from(secretHex, "hex"))
		.update(`ahademy-daemon:v1:${bucket}`)
		.digest("hex")
	return `v1.${bucket}.${digest}`
}

export const deriveWindowBearerToken = (
	secretHex: string,
	epochMs: number
): string => computeBucketToken(secretHex, Math.floor(epochMs / WINDOW_MS))

export const verifyWindowBearerToken = (
	secretHex: string,
	candidate: string,
	epochMs: number
): boolean => {
	const currentBucket = Math.floor(epochMs / WINDOW_MS)
	const candidateBuf = Buffer.from(candidate, "utf8")
	for (const bucket of [currentBucket - 1, currentBucket, currentBucket + 1]) {
		const expectedBuf = Buffer.from(
			computeBucketToken(secretHex, bucket),
			"utf8"
		)
		if (
			candidateBuf.length === expectedBuf.length &&
			timingSafeEqual(candidateBuf, expectedBuf)
		) {
			return true
		}
	}
	return false
}

export const readBootstrapFromFd = (
	fd: number
): Effect.Effect<DaemonBootstrapPayload, DaemonBootstrapError> =>
	Effect.try({
		try: () => {
			const fdPath =
				process.platform === "darwin"
					? `/dev/fd/${fd}`
					: process.platform === "linux"
						? `/proc/self/fd/${fd}`
						: fd
			return readFileSync(fdPath, "utf8")
		},
		catch: (cause) =>
			new DaemonBootstrapError({
				message: `Failed to read bootstrap FD ${fd}: ${String(cause)}`
			})
	}).pipe(
		Effect.flatMap((raw) =>
			Schema.decodeUnknownEffect(
				Schema.fromJsonString(DaemonBootstrapPayloadSchema)
			)(raw).pipe(
				Effect.mapError(
					(error) =>
						new DaemonBootstrapError({
							message: `Invalid bootstrap payload: ${String(error)}`
						})
				)
			)
		)
	)
```

Create `apps/local-daemon/src/ownership.ts`:

```ts
import { mkdirSync } from "node:fs"
import { join } from "node:path"
import { DatabaseSync } from "node:sqlite"
import { Data, Duration, Effect, type Scope } from "effect"

export const DAEMON_EXIT_CODE_LOCKED = 78

export class DaemonLockedError extends Data.TaggedError("DaemonLockedError")<{
	readonly stateDir: string
	readonly message: string
}> {}

export const acquireStateDirLock = (
	stateDir: string
): Effect.Effect<void, DaemonLockedError, Scope.Scope> =>
	Effect.acquireRelease(
		Effect.try({
			try: () => {
				mkdirSync(stateDir, { recursive: true, mode: 0o700 })
				const db = new DatabaseSync(join(stateDir, "daemon-owner.sqlite"))
				db.exec("PRAGMA busy_timeout = 0; BEGIN EXCLUSIVE;")
				return db
			},
			catch: (cause) =>
				new DaemonLockedError({
					stateDir,
					message: `State directory already owned by another Ahademy daemon: ${String(cause)}`
				})
		}),
		(db) =>
			Effect.sync(() => {
				db.close()
			})
	).pipe(Effect.map(() => undefined))

export const awaitLauncherLoss = (
	initialPpid: number,
	pollIntervalMs = 2000
): Effect.Effect<void> =>
	Effect.gen(function*() {
		if (process.platform === "win32" || initialPpid <= 1) {
			return yield* Effect.never
		}
		while (process.ppid === initialPpid) {
			yield* Effect.sleep(Duration.millis(pollIntervalMs))
		}
	})
```

- [ ] **Step 4: Run test, typecheck, and lint**

Run: `pnpm --filter @ahademy/local-daemon exec vp test run && pnpm typecheck && pnpm lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/local-daemon/package.json apps/local-daemon/tsconfig.json apps/local-daemon/vite.config.ts apps/local-daemon/vitest.config.ts apps/local-daemon/src/bootstrap.ts apps/local-daemon/src/ownership.ts apps/local-daemon/test/bootstrap-and-ownership.test.ts
git commit -m "feat(local-daemon): scaffold daemon with FD 3 HMAC auth, SQLite owner lock, and launcher watchdog"
```

---

### Task 5: Build `LocalProviderDriver` registry, Ollama/LM Studio driver, and loopback HTTP/SSE server

**Files:**
- Create: `apps/local-daemon/src/drivers/types.ts`
- Create: `apps/local-daemon/src/drivers/local-openai-driver.ts`
- Create: `apps/local-daemon/src/registry.ts`
- Create: `apps/local-daemon/src/http-server.ts`
- Test: `apps/local-daemon/test/http-server.test.ts`

**Interfaces:**
- Consumes: `DaemonChatChunk`, `DaemonChatStreamRequest`, `RuntimeProviderSnapshot`, `verifyWindowBearerToken`
- Produces:
  - `LocalProviderDriver` interface and `terminateProcessGroup(pid: number)`
  - `createLocalOpenAiDriver(kind: "ollama" | "lmstudio")`
  - `makeProviderRegistry(drivers)` (`getSnapshots`, `refreshAll`, `streamChat`)
  - `startDaemonHttpServer(config)` exposing `GET /health`, `GET /v1/providers`, `POST /v1/providers/refresh`, `POST /v1/chat/stream`

- [ ] **Step 1: Write the failing test**

Create `apps/local-daemon/test/http-server.test.ts` testing:
1. `GET /health` succeeds without auth (`200`).
2. `GET /v1/providers` returns `401` with missing/bad Bearer token and `200` with valid HMAC Bearer token.
3. Requests with a disallowed `Origin: https://evil.example` return `403`.
4. `POST /v1/chat/stream` emits valid `data: {...}\n\n` SSE frames matching `DaemonChatChunkSchema`.

```ts
import { Clock, Effect, Stream } from "effect"
import { describe, expect, it } from "vite-plus/test"
import { deriveWindowBearerToken } from "../src/bootstrap"
import type { LocalProviderDriver } from "../src/drivers/types"
import { startDaemonHttpServer } from "../src/http-server"
import { makeProviderRegistry } from "../src/registry"

describe("local-daemon HTTP and SSE server", () => {
	it("enforces Bearer auth, Origin allowlist, and streams SSE chat chunks", async () => {
		const secret = "b".repeat(64)
		const stubDriver: LocalProviderDriver = {
			id: "ollama",
			probe: () =>
				Effect.succeed({
					id: "ollama",
					label: "Ollama (Local)",
					transport: "local_http",
					status: "ready",
					requiresApiKey: false,
					models: [
						{
							slug: "qwen2.5-math:7b",
							label: "qwen2.5-math:7b",
							supportsVision: false,
							isFree: true
						}
					]
				}),
			streamChat: () =>
				Stream.fromIterable([
					{ _tag: "TextDelta" as const, delta: "2 + 2 = 4" },
					{ _tag: "Done" as const }
				])
		}

		await Effect.runPromise(
			Effect.scoped(
				Effect.gen(function*() {
					const registry = yield* makeProviderRegistry([stubDriver])
					const server = yield* startDaemonHttpServer({
						port: 0,
						secretHex: secret,
						allowedOrigins: ["ahademy://app"],
						registry
					})
					const now = yield* Clock.currentTimeMillis
					const token = deriveWindowBearerToken(secret, now)

					const healthRes = yield* Effect.promise(() =>
						fetch(`${server.httpBaseUrl}/health`)
					)
					expect(healthRes.status).toBe(200)

					const unauthRes = yield* Effect.promise(() =>
						fetch(`${server.httpBaseUrl}/v1/providers`)
					)
					expect(unauthRes.status).toBe(401)

					const badOriginRes = yield* Effect.promise(() =>
						fetch(`${server.httpBaseUrl}/v1/providers`, {
							headers: {
								authorization: `Bearer ${token}`,
								origin: "https://evil.example"
							}
						})
					)
					expect(badOriginRes.status).toBe(403)

					const streamRes = yield* Effect.promise(() =>
						fetch(`${server.httpBaseUrl}/v1/chat/stream`, {
							method: "POST",
							headers: {
								authorization: `Bearer ${token}`,
								origin: "ahademy://app",
								"content-type": "application/json"
							},
							body: JSON.stringify({
								provider: "ollama",
								model: "qwen2.5-math:7b",
								messages: [{ role: "user", content: "2+2?" }]
							})
						})
					)
					expect(streamRes.status).toBe(200)
					const body = yield* Effect.promise(() => streamRes.text())
					expect(body).toContain('"TextDelta"')
					expect(body).toContain("2 + 2 = 4")
				})
			)
		)
	})
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/local-daemon exec vp test run test/http-server.test.ts`
Expected: FAIL because driver, registry, and server modules do not exist yet.

- [ ] **Step 3: Implement driver contract, `local-openai-driver.ts`, `registry.ts`, and `http-server.ts`**

Create `apps/local-daemon/src/drivers/types.ts`:

```ts
import type {
	DaemonChatChunk,
	DaemonChatStreamRequest,
	RuntimeProviderId,
	RuntimeProviderSnapshot
} from "@ahademy/domain"
import { Data, Duration, Effect, type Stream } from "effect"

export class DaemonProviderError extends Data.TaggedError(
	"DaemonProviderError"
)<{
	readonly provider: RuntimeProviderId
	readonly message: string
}> {}

export interface LocalProviderDriver {
	readonly id: RuntimeProviderId
	readonly probe: () => Effect.Effect<RuntimeProviderSnapshot>
	readonly streamChat: (
		request: DaemonChatStreamRequest
	) => Stream.Stream<DaemonChatChunk, DaemonProviderError>
}

export const terminateProcessGroup = (pid: number): Effect.Effect<void> =>
	Effect.gen(function*() {
		const target = process.platform === "win32" ? pid : -pid
		yield* Effect.ignore(
			Effect.try(() => {
				process.kill(target, "SIGTERM")
			})
		)
		yield* Effect.sleep(Duration.seconds(1))
		yield* Effect.ignore(
			Effect.try(() => {
				process.kill(target, "SIGKILL")
			})
		)
	})
```

Create `apps/local-daemon/src/drivers/local-openai-driver.ts` using `@effect/platform-node` `NodeHttpClient` (zero raw `fetch`, probing `127.0.0.1:11434/v1/models` with `/api/tags` fallback for Ollama and `127.0.0.1:1234/v1/models` for LM Studio, and streaming OpenAI SSE deltas into `DaemonChatChunk`).

Create `apps/local-daemon/src/registry.ts` combining `Ref<ReadonlyArray<RuntimeProviderSnapshot>>` + `Semaphore.make(1)` to serialize refreshes and route `streamChat(request)` by `request.provider` table lookup (no `if/else` chains).

Create `apps/local-daemon/src/http-server.ts` using `node:http` bound strictly to `"127.0.0.1"`, validating `Origin` against `allowedOrigins`, validating `Authorization: Bearer <token>` with `verifyWindowBearerToken` using `Clock.currentTimeMillis`, decoding request JSON via `Schema.fromJsonString(DaemonChatStreamRequestSchema)`, and flushing SSE frames (`data: <json>\n\n`) while closing the stream when the HTTP client disconnects (`req.on("close", ...)`).

- [ ] **Step 4: Run tests, typecheck, and lint**

Run: `pnpm --filter @ahademy/local-daemon exec vp test run && pnpm typecheck && pnpm lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/local-daemon/src/drivers/types.ts apps/local-daemon/src/drivers/local-openai-driver.ts apps/local-daemon/src/registry.ts apps/local-daemon/src/http-server.ts apps/local-daemon/test/http-server.test.ts
git commit -m "feat(local-daemon): add LocalProviderDriver registry, Ollama/LM Studio driver, and authenticated loopback HTTP/SSE server"
```

---

### Task 6: Implement OpenCode CLI driver (version probe, 30s idle-TTL server pool, orphan ledger, SSE streaming)

**Files:**
- Create: `apps/local-daemon/src/drivers/opencode/version-probe.ts`
- Create: `apps/local-daemon/src/drivers/opencode/server-ledger.ts`
- Create: `apps/local-daemon/src/drivers/opencode/server-owner.ts`
- Create: `apps/local-daemon/src/drivers/opencode/driver.ts`
- Create: `apps/local-daemon/src/bin.ts`
- Test: `apps/local-daemon/test/opencode-driver.test.ts`

**Interfaces:**
- Consumes: `LocalProviderDriver`, `terminateProcessGroup`, `DaemonBootstrapPayload`, `acquireStateDirLock`, `awaitLauncherLoss`
- Produces:
  - `classifyOpenCodeVersion(stdout: string): { readonly generation: "v1" | "v2"; readonly version: string } | null`
  - `classifyOpenCodeProbeResponse(path: "/api/info" | "/global/health", response)`
  - `makeOpenCodeServerLedger(stateDir: string)` (`record`, `remove`, `reapOrphans`)
  - `makeOpenCodeServerOwner(options)` (`borrow<A, E>(use)` with 30-second idle TTL)
  - `makeOpenCodeDriver(options): Effect.Effect<LocalProviderDriver, never, Scope.Scope>`

- [ ] **Step 1: Write the failing test**

Create `apps/local-daemon/test/opencode-driver.test.ts` testing:
1. `classifyOpenCodeVersion("1.19.6")` -> `v1`, `classifyOpenCodeVersion("2.2.0")` -> `v2`, garbage output -> `null`.
2. `classifyOpenCodeProbeResponse` rejects `200 text/html` SPA fallbacks, returns `"unauthorized"` on `401`, and classifies valid `/api/info` JSON as `v2` and `/global/health` JSON as `v1`.
3. `OpenCodeServerOwner` spawns a mock Node script acting as `opencode serve`, prints `server listening on http://127.0.0.1:<port>`, reuses the same process across two back-to-back borrows, and kills the child process after the configured idle TTL (using `idleTtlMs: 150` in the test so the test runs in under 1 second!).

```ts
import { writeFileSync, mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { Duration, Effect } from "effect"
import { describe, expect, it } from "vite-plus/test"
import {
	classifyOpenCodeProbeResponse,
	classifyOpenCodeVersion
} from "../src/drivers/opencode/version-probe"
import { makeOpenCodeServerOwner } from "../src/drivers/opencode/server-owner"

describe("OpenCode driver version probe and idle-TTL server owner", () => {
	it("classifies v1/v2 versions and rejects HTML fallback responses", () => {
		expect(classifyOpenCodeVersion("opencode 1.19.6")).toEqual({
			generation: "v1",
			version: "1.19.6"
		})
		expect(classifyOpenCodeVersion("2.0.4")).toEqual({
			generation: "v2",
			version: "2.0.4"
		})
		expect(
			classifyOpenCodeProbeResponse("/api/info", {
				status: 200,
				contentType: "text/html; charset=utf-8",
				body: "<html><body>SPA</body></html>"
			})
		).toBeUndefined()
		expect(
			classifyOpenCodeProbeResponse("/api/info", {
				status: 401,
				contentType: "application/json",
				body: "{}"
			})
		).toBe("unauthorized")
	})

	it("reuses one managed server across borrows and shuts it down after idle TTL", async () => {
		const dir = mkdtempSync(join(tmpdir(), "ahademy-opencode-mock-"))
		const mockBin = join(dir, "mock-opencode.mjs")
		writeFileSync(
			mockBin,
			`
import { createServer } from "node:http";
const portArg = process.argv.find((a) => a.startsWith("--port="))?.split("=")[1] ?? "0";
const server = createServer((req, res) => {
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify({ version: "2.1.0", pid: process.pid }));
});
server.listen(Number(portArg), "127.0.0.1", () => {
  const addr = server.address();
  console.log("server listening on http://127.0.0.1:" + addr.port);
});
`
		)
		try {
			const pids = await Effect.runPromise(
				Effect.scoped(
					Effect.gen(function*() {
						const owner = yield* makeOpenCodeServerOwner({
							binaryPath: process.execPath,
							extraArgsPrefix: [mockBin],
							stateDir: dir,
							idleTtl: Duration.millis(150)
						})
						const firstPid = yield* owner.borrow((handle) =>
							Effect.succeed(handle.pid)
						)
						const secondPid = yield* owner.borrow((handle) =>
							Effect.succeed(handle.pid)
						)
						yield* Effect.sleep(Duration.millis(300))
						const thirdPid = yield* owner.borrow((handle) =>
							Effect.succeed(handle.pid)
						)
						return { firstPid, secondPid, thirdPid }
					})
				)
			)
			expect(pids.firstPid).toBe(pids.secondPid)
			expect(pids.thirdPid).not.toBe(pids.firstPid)
		} finally {
			rmSync(dir, { recursive: true, force: true })
		}
	})
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/local-daemon exec vp test run test/opencode-driver.test.ts`
Expected: FAIL because OpenCode modules do not exist yet.

- [ ] **Step 3: Implement OpenCode driver modules and `apps/local-daemon/src/bin.ts`**

1. Implement `version-probe.ts` (`classifyOpenCodeVersion`, `classifyOpenCodeProbeResponse`, and `probeOpenCodeBinary` with 10s timeout).
2. Implement `server-ledger.ts` storing `{ pid, pgid, startTime, command }` JSON files in `<stateDir>/opencode-servers/`, reaping orphaned entries on boot only after verifying process existence and command identity.
3. Implement `server-owner.ts` with `Semaphore.make(1)`, child `Scope.Closeable`, random 32-byte `Redacted` `OPENCODE_PASSWORD`, 64 KiB stdout/stderr ring buffer, `Deferred` resolving on `/server listening on\s+(https?:\/\/[^\s]+)/i`, and 30-second default idle TTL fiber canceled on next borrow.
4. Implement `driver.ts` (`OpenCodeDriver`):
   - `probe()` checks `opencode --version`, returns `status: "not_installed"` cleanly if binary is missing, or borrows the server to fetch `/api/model` + `/api/provider` (v2) or `/provider` (v1), marking `cost.input === 0 && cost.output === 0` entries with `isFree: true`.
   - `streamChat(request)` borrows the server, opens a session/prompt against the chosen model, consumes SSE events with a 45-second silent-stream timeout, and emits `DaemonChatChunk` items.
5. Implement `apps/local-daemon/src/bin.ts`:
   - Parses `--bootstrap-fd <n>`, reads `DaemonBootstrapPayload` from FD `<n>`.
   - Reaps orphan OpenCode ledger entries, acquires `acquireStateDirLock(payload.stateDir)` (exiting with code `78` on `DaemonLockedError`), starts `ProviderRegistryService` (`OpenCodeDriver`, `OllamaDriver`, `LmStudioDriver`), starts `startDaemonHttpServer`, and races against `awaitLauncherLoss(process.ppid)`.

- [ ] **Step 4: Run tests, build bundle, typecheck, and lint**

Run: `pnpm --filter @ahademy/local-daemon exec vp test run && pnpm --filter @ahademy/local-daemon run build && pnpm typecheck && pnpm lint`
Expected: PASS and `apps/local-daemon/dist/bin.mjs` exists.

- [ ] **Step 5: Commit**

```bash
git add apps/local-daemon/src/drivers/opencode apps/local-daemon/src/bin.ts apps/local-daemon/test/opencode-driver.test.ts
git commit -m "feat(local-daemon): add OpenCode v1/v2 driver with 30s idle-TTL pool, orphan ledger, and bin entrypoint"
```

---

## Phase 3: Electron Desktop Shell (`apps/desktop`)

### Task 7: Scaffold `apps/desktop`, multi-entry `vp pack` config, and sandboxed preload verifier

**Files:**
- Create: `apps/desktop/package.json`
- Create: `apps/desktop/tsconfig.json`
- Create: `apps/desktop/vite.config.ts`
- Create: `apps/desktop/src/compileCache.ts`
- Create: `apps/desktop/src/boot.ts`
- Create: `apps/desktop/src/preload.ts`
- Create: `apps/desktop/scripts/verify-preload-bundle.mjs`

**Interfaces:**
- Consumes: `DesktopBridge` from `@ahademy/domain`
- Produces:
  - `dist-electron/boot.cjs`, `dist-electron/compileCache.cjs`, `dist-electron/main.cjs`, self-contained `dist-electron/preload.cjs`
  - `verify-preload-bundle.mjs` AST + `node:vm` CI check guaranteeing `preload.cjs` runs cleanly under Electron `sandbox: true`

- [ ] **Step 1: Create `apps/desktop` config files and preload bundle verifier**

Create `apps/desktop/package.json`:

```json
{
	"name": "@ahademy/desktop",
	"version": "0.1.0",
	"private": true,
	"type": "module",
	"main": "dist-electron/boot.cjs",
	"scripts": {
		"build": "vp pack && node scripts/verify-preload-bundle.mjs",
		"typecheck": "tsc --noEmit",
		"test": "vp test run",
		"package:mac": "pnpm --filter @ahademy/web build && pnpm --filter @ahademy/local-daemon build && pnpm run build && node --experimental-strip-types scripts/build-desktop-artifact.ts --platform mac",
		"package:win": "pnpm --filter @ahademy/web build && pnpm --filter @ahademy/local-daemon build && pnpm run build && node --experimental-strip-types scripts/build-desktop-artifact.ts --platform win"
	},
	"dependencies": {
		"@ahademy/domain": "workspace:*",
		"@effect/platform-node": "catalog:",
		"effect": "catalog:",
		"electron-updater": "catalog:"
	},
	"devDependencies": {
		"@ahademy/config": "workspace:*",
		"@types/node": "catalog:",
		"acorn": "catalog:",
		"electron": "catalog:",
		"electron-builder": "catalog:",
		"typescript": "catalog:",
		"vite-plus": "catalog:",
		"vitest": "catalog:"
	}
}
```

Create `apps/desktop/vite.config.ts`:

```ts
import { defineConfig } from "vite-plus"

export default defineConfig({
	pack: [
		{
			entry: ["src/boot.ts", "src/compileCache.ts", "src/main.ts"],
			format: ["cjs"],
			platform: "node",
			target: "node26",
			outDir: "dist-electron",
			clean: true,
			codeSplitting: false,
			noExternal: [/.*/],
			external: ["electron", /^node:/]
		},
		{
			entry: ["src/preload.ts"],
			format: ["cjs"],
			platform: "browser",
			target: "es2023",
			outDir: "dist-electron",
			clean: false,
			codeSplitting: false,
			noExternal: [/.*/],
			external: ["electron"]
		}
	]
})
```

Create `apps/desktop/src/preload.ts`:

```ts
import type { DesktopBridge, DesktopUpdateStatus } from "@ahademy/domain"
import { contextBridge, ipcRenderer } from "electron"

const bridge: DesktopBridge = {
	appVersion: ipcRenderer.sendSync("ahademy:app:version"),
	platform: ipcRenderer.sendSync("ahademy:app:platform"),
	getDaemonBootstrap: () => ipcRenderer.invoke("ahademy:daemon:bootstrap"),
	getDaemonAuthToken: () => ipcRenderer.invoke("ahademy:daemon:token"),
	secrets: {
		get: (key) => ipcRenderer.invoke("ahademy:secrets:get", key),
		set: (key, value) => ipcRenderer.invoke("ahademy:secrets:set", key, value),
		delete: (key) => ipcRenderer.invoke("ahademy:secrets:delete", key),
		clearAll: () => ipcRenderer.invoke("ahademy:secrets:clearAll")
	},
	shell: {
		openExternal: (url) => ipcRenderer.invoke("ahademy:shell:openExternal", url)
	},
	updates: {
		getStatus: () => ipcRenderer.invoke("ahademy:updates:status"),
		checkForUpdates: () => ipcRenderer.invoke("ahademy:updates:check"),
		downloadAndInstall: () => ipcRenderer.invoke("ahademy:updates:install"),
		onStatusChange: (listener) => {
			const handler = (
				_event: Electron.IpcRendererEvent,
				status: DesktopUpdateStatus
			) => listener(status)
			ipcRenderer.on("ahademy:updates:changed", handler)
			return () => {
				ipcRenderer.removeListener("ahademy:updates:changed", handler)
			}
		}
	},
	onDeepLink: (listener) => {
		const handler = (_event: Electron.IpcRendererEvent, url: string) =>
			listener(url)
		ipcRenderer.on("ahademy:deep-link", handler)
		return () => {
			ipcRenderer.removeListener("ahademy:deep-link", handler)
		}
	}
}

contextBridge.exposeInMainWorld("ahademyDesktop", bridge)
```

Create `apps/desktop/scripts/verify-preload-bundle.mjs` parsing `dist-electron/preload.cjs` with `acorn`, failing if any `require(...)` targets anything other than `"electron"` or uses dynamic `import()`, and executing it inside `node:vm` with mocked `contextBridge` + `ipcRenderer` to assert `ahademyDesktop` is exposed cleanly.

- [ ] **Step 2: Create `compileCache.ts`, `boot.ts`, and minimal `main.ts` stub, then run build + verifier**

Run: `pnpm install && pnpm --filter @ahademy/desktop run build`
Expected: PASS (`preload.cjs` verified cleanly in sandboxed VM).

- [ ] **Step 3: Commit**

```bash
git add apps/desktop/package.json apps/desktop/tsconfig.json apps/desktop/vite.config.ts apps/desktop/src/compileCache.ts apps/desktop/src/boot.ts apps/desktop/src/preload.ts apps/desktop/scripts/verify-preload-bundle.mjs
git commit -m "feat(desktop): scaffold Electron shell with sandboxed preload and AST/VM bundle verifier"
```

---

### Task 8: Implement GUI `PATH` hydration, encrypted secret vault, and FD 3 daemon supervisor

**Files:**
- Create: `apps/desktop/src/shell-env.ts`
- Create: `apps/desktop/src/secret-vault.ts`
- Create: `apps/desktop/src/daemon-manager.ts`
- Test: `apps/desktop/test/desktop-shell.test.ts`

**Interfaces:**
- Consumes: `DaemonBootstrapPayload`, `deriveWindowBearerToken` (or shared HMAC helper), Electron `safeStorage`
- Produces:
  - `hydrateDesktopShellPath(): Effect.Effect<string>`
  - `makeDesktopSecretVault(filePath: string, safeStorageAdapter)`
  - `makeDesktopDaemonManager(config)` (`start`, `stop`, `getBootstrap`, `getAuthToken`)

- [ ] **Step 1: Write the failing test**

Create `apps/desktop/test/desktop-shell.test.ts` verifying:
1. `mergePathEntries` deduplicates PATH entries while preserving precedence across login shell + `launchctl` + Homebrew default directories.
2. `makeDesktopSecretVault` encrypts values before writing to disk (`0o600`), never writes plaintext API keys into the JSON file on disk, and wipes all keys on `clearAll()`.
3. `findAvailableLoopbackPort` skips an already-bound `127.0.0.1` port and picks the next free port.

```ts
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { createServer } from "node:net"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { Effect } from "effect"
import { describe, expect, it } from "vite-plus/test"
import { findAvailableLoopbackPort } from "../src/daemon-manager"
import { makeDesktopSecretVault } from "../src/secret-vault"
import { mergePathEntries } from "../src/shell-env"

describe("desktop shell foundation", () => {
	it("deduplicates PATH entries in priority order", () => {
		expect(
			mergePathEntries(["/opt/homebrew/bin:/usr/bin", "/usr/bin:/usr/local/bin"], ":")
		).toBe("/opt/homebrew/bin:/usr/bin:/usr/local/bin")
	})

	it("stores only encrypted ciphertext in DesktopSecretVault", async () => {
		const dir = mkdtempSync(join(tmpdir(), "ahademy-vault-"))
		const vaultFile = join(dir, "secrets.json")
		try {
			const vault = makeDesktopSecretVault(vaultFile, {
				isEncryptionAvailable: () => true,
				encryptString: (plain) => Buffer.from(`ENC:${plain}`, "utf8"),
				decryptString: (buf) => buf.toString("utf8").replace(/^ENC:/, "")
			})
			await Effect.runPromise(vault.set("openai", "sk-live-secret-123"))
			const rawOnDisk = readFileSync(vaultFile, "utf8")
			expect(rawOnDisk).not.toContain("sk-live-secret-123")
			const loaded = await Effect.runPromise(vault.get("openai"))
			expect(loaded).toBe("sk-live-secret-123")
			await Effect.runPromise(vault.clearAll())
			expect(await Effect.runPromise(vault.get("openai"))).toBeNull()
		} finally {
			rmSync(dir, { recursive: true, force: true })
		}
	})

	it("skips occupied loopback port when selecting daemon port", async () => {
		const blocker = createServer()
		await new Promise<void>((resolve) =>
			blocker.listen(0, "127.0.0.1", () => resolve())
		)
		try {
			const addr = blocker.address()
			const occupiedPort =
				typeof addr === "object" && addr !== null ? addr.port : 17410
			const picked = await Effect.runPromise(
				findAvailableLoopbackPort(occupiedPort)
			)
			expect(picked).toBeGreaterThan(occupiedPort)
		} finally {
			await new Promise<void>((resolve) => blocker.close(() => resolve()))
		}
	})
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/desktop exec vp test run test/desktop-shell.test.ts`
Expected: FAIL because `shell-env.ts`, `secret-vault.ts`, and `daemon-manager.ts` do not exist yet.

- [ ] **Step 3: Implement `shell-env.ts`, `secret-vault.ts`, and `daemon-manager.ts`**

1. `apps/desktop/src/shell-env.ts`:
   - On macOS: runs login shell (`$SHELL` -> `os.userInfo().shell` -> `/bin/zsh`) with `-ilc` and marker-delimited `printenv PATH` (5s timeout), falls back to `/bin/launchctl getenv PATH` (2s timeout), and merges `/opt/homebrew/bin:/usr/local/bin` via `mergePathEntries`.
   - On Windows: probes `%APPDATA%\npm`, `%LOCALAPPDATA%\pnpm`, `%USERPROFILE%\.opencode\bin`, and existing `process.env.PATH`.
2. `apps/desktop/src/secret-vault.ts`:
   - Atomic temp-file write + rename with `chmod 0o600` inside `0o700` directory; stores base64-encoded `safeStorage.encryptString(value)` records keyed by secret name.
3. `apps/desktop/src/daemon-manager.ts`:
   - Generates a fresh 32-byte random hex secret (`randomBytes(32).toString("hex")`) per launch.
   - Picks a free `127.0.0.1` port via `findAvailableLoopbackPort(17410)`.
   - Spawns `process.execPath` with `env: { ...hydratedEnv, ELECTRON_RUN_AS_NODE: "1" }` and `stdio: ["ignore", "pipe", "pipe", "pipe"]` (`fd 3` writable pipe!), writes JSON bootstrap payload to FD 3 and closes FD 3.
   - Polls `GET http://127.0.0.1:<port>/health` every `100ms` (up to `15s`).
   - On unexpected exit: stops restarting if exit code is `78` (`DAEMON_EXIT_CODE_LOCKED`), otherwise restarts with exponential backoff (`500ms * 2^attempt`, max `10s`).
   - On `stop()`: sends `SIGTERM`, waits up to `5s`, then `SIGKILL`.

- [ ] **Step 4: Run tests, typecheck, and lint**

Run: `pnpm --filter @ahademy/desktop exec vp test run && pnpm typecheck && pnpm lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/desktop/src/shell-env.ts apps/desktop/src/secret-vault.ts apps/desktop/src/daemon-manager.ts apps/desktop/test/desktop-shell.test.ts
git commit -m "feat(desktop): add login-shell PATH hydration, safeStorage secret vault, and FD 3 daemon supervisor"
```

---

### Task 9: Implement custom `ahademy://app/` protocol, hardened window, IPC handlers, updater, and dev runner

**Files:**
- Create: `apps/desktop/src/protocol.ts`
- Create: `apps/desktop/src/window.ts`
- Create: `apps/desktop/src/ipc.ts`
- Create: `apps/desktop/src/updater.ts`
- Modify: `apps/desktop/src/main.ts`
- Create: `apps/desktop/scripts/dev-desktop.mjs`
- Modify: `package.json`

**Interfaces:**
- Consumes: `DesktopDaemonManager`, `DesktopSecretVault`, `DesktopBridge` channel names (`ahademy:*`)
- Produces:
  - `registerProtocolSchemePrivileges(isDev)` (called synchronously BEFORE `app.whenReady()`)
  - `mountDesktopProtocol({ isDev, webAssetsDir, viteDevUrl, daemonBaseUrl })`
  - `createMainWindow(options)` with strict CSP, `sandbox: true`, `contextIsolation: true`, `nodeIntegration: false`, bounds persistence, crash recovery, and external URL allowlist
  - `pnpm dev:desktop` root script launching Vite HMR + daemon watch build + Electron

- [ ] **Step 1: Implement `protocol.ts`, `window.ts`, `ipc.ts`, `updater.ts`, and `main.ts`**

Key security & reliability invariants to include verbatim:
1. `protocol.registerSchemesAsPrivileged([{ scheme, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true, codeCache: !isDev } }])` runs synchronously before `app.whenReady()`.
2. `mountDesktopProtocol`:
   - In dev: proxies `ahademy-dev://app/*` to `VITE_DEV_SERVER_URL` via `net.fetch`.
   - In prod: resolves path inside `resources/web`, rejects path traversal (`!resolved.startsWith(webAssetsDir)`), falls back to `index.html` for SPA routes, and attaches CSP (`default-src 'self' ahademy:; connect-src 'self' http://127.0.0.1:* https:; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline'; script-src 'self'`).
3. `ipc.ts`: every `ipcMain.handle` asserts `event.sender.id === mainWindow.webContents.id`, validates URLs in `ahademy:shell:openExternal` to `https:` or `http:` only, and delegates daemon token / secret vault / updater calls cleanly.
4. `main.ts`: calls `app.requestSingleInstanceLock()` pre-ready, registers `ahademy://` deep link (`open-url` + `second-instance`), wires `before-quit` to stop `daemonManager` with a 5s timeout (plus a 10s stall escape hatch on repeated quit), and starts `updater` only when `app.isPackaged && process.env.AHADEMY_DISABLE_AUTO_UPDATE !== "1"`.

- [ ] **Step 2: Create `apps/desktop/scripts/dev-desktop.mjs` and wire root `"dev:desktop"` script**

`dev-desktop.mjs` starts `pnpm --filter @ahademy/web exec vp dev --host 127.0.0.1 --port 5173 --strictPort`, starts `vp pack --watch` on `@ahademy/local-daemon` and `@ahademy/desktop`, waits for initial bundles, and spawns Electron with `VITE_DEV_SERVER_URL=http://127.0.0.1:5173`, restarting Electron cleanly when `dist-electron/main.cjs` or `apps/local-daemon/dist/bin.mjs` rebuilds.

- [ ] **Step 3: Build desktop and run verification**

Run: `pnpm --filter @ahademy/local-daemon run build && pnpm --filter @ahademy/desktop run build && pnpm typecheck && pnpm lint`
Expected: PASS (`preload.cjs` AST + VM check green, `0` lint errors).

- [ ] **Step 4: Commit**

```bash
git add apps/desktop/src/protocol.ts apps/desktop/src/window.ts apps/desktop/src/ipc.ts apps/desktop/src/updater.ts apps/desktop/src/main.ts apps/desktop/scripts/dev-desktop.mjs package.json
git commit -m "feat(desktop): wire custom ahademy:// protocol, hardened window, typed IPC, updater, and dev:desktop runner"
```

---

## Phase 4: Web Desktop Integration and UI Polish

### Task 10: Add `DesktopLocalTextAdapter`, `DesktopProviderConfigServiceLive`, and `DesktopProviderRuntimeLive`

**Files:**
- Create: `apps/web/src/shared/desktop-bridge.ts`
- Create: `apps/web/src/shared/desktop-local-adapter.ts`
- Create: `apps/web/src/shared/desktop-provider-config-live.ts`
- Create: `apps/web/src/shared/desktop-provider-runtime-live.ts`
- Modify: `apps/web/src/shared/atom-runtime.ts`
- Test: `apps/web/test/desktop-runtime.test.ts`

**Interfaces:**
- Consumes: `window.ahademyDesktop` (`DesktopBridge`), `ProviderRuntimeService`, `ProviderConfigService`, `@tanstack/ai/adapters` `BaseTextAdapter`
- Produces:
  - `getDesktopBridge(): DesktopBridge | null`
  - `DesktopLocalTextAdapter` (subclasses `BaseTextAdapter`; implements `chatStream` over `/v1/chat/stream` SSE and `structuredOutput` by collecting streamed JSON text so 4-step breakdowns work identically)
  - `makeDesktopProviderConfigLayer(bridge)` and `DesktopProviderConfigServiceLive` (stores API keys in `window.ahademyDesktop.secrets`)
  - `makeDesktopProviderRuntimeLayer(bridge, fetchFn?)` and `DesktopProviderRuntimeLive` (calls `GET /v1/providers`, `POST /v1/providers/refresh`, and returns `DesktopLocalTextAdapter` for local providers while keeping `AhademyByokTextAdapter` for cloud providers)

- [ ] **Step 1: Write the failing test**

Create `apps/web/test/desktop-runtime.test.ts` mocking `DesktopBridge` and `fetchFn` to verify:
1. `DesktopProviderRuntimeLive.listSnapshots()` sends `Authorization: Bearer <token>` and decodes OpenCode + Ollama snapshots.
2. `DesktopLocalTextAdapter.chatStream()` converts daemon SSE `TextDelta` + `Done` chunks into `@tanstack/ai` `TEXT_MESSAGE_CONTENT` and `RUN_FINISHED` chunks without leaking the bearer token on errors.
3. `DesktopProviderConfigServiceLive.setApiKey()` delegates to `bridge.secrets.set()` instead of `localStorage`/`sessionStorage`.

```ts
import { ProviderConfigService, ProviderRuntimeService } from "@ahademy/domain"
import { Effect } from "effect"
import { describe, expect, it } from "vite-plus/test"
import { makeDesktopProviderConfigLayer } from "../src/shared/desktop-provider-config-live"
import { makeDesktopProviderRuntimeLayer } from "../src/shared/desktop-provider-runtime-live"

describe("web desktop runtime integration", () => {
	it("routes API keys through desktop safeStorage vault and streams SSE from local daemon", async () => {
		const secretMap = new Map<string, string>()
		const mockBridge = {
			appVersion: "0.1.0",
			platform: "darwin" as const,
			getDaemonBootstrap: async () => ({
				httpBaseUrl: "http://127.0.0.1:17410",
				token: "v1.1.token",
				daemonVersion: "0.1.0",
				platform: "darwin" as const
			}),
			getDaemonAuthToken: async () => "v1.1.token",
			secrets: {
				get: async (k: string) => secretMap.get(k) ?? null,
				set: async (k: string, v: string) => {
					secretMap.set(k, v)
				},
				delete: async (k: string) => {
					secretMap.delete(k)
				},
				clearAll: async () => {
					secretMap.clear()
				}
			},
			shell: { openExternal: async () => {} },
			updates: {
				getStatus: async () => ({ _tag: "Idle" as const }),
				checkForUpdates: async () => {},
				downloadAndInstall: async () => {},
				onStatusChange: () => () => {}
			},
			onDeepLink: () => () => {}
		}

		const configLayer = makeDesktopProviderConfigLayer(mockBridge)
		await Effect.runPromise(
			Effect.gen(function*() {
				const svc = yield* ProviderConfigService
				yield* svc.setApiKey("gemini", "AIzaDesktopTest", true)
				const readBack = yield* svc.getApiKey("gemini")
				expect(readBack).toBe("AIzaDesktopTest")
			}).pipe(Effect.provide(configLayer))
		)
		expect(secretMap.get("ahademy.byok.geminiApiKey")).toBe("AIzaDesktopTest")

		const mockFetch: typeof fetch = async (input, init) => {
			const auth = new Headers(init?.headers).get("authorization")
			expect(auth).toBe("Bearer v1.1.token")
			if (String(input).endsWith("/v1/providers")) {
				return new Response(
					JSON.stringify([
						{
							id: "opencode",
							label: "OpenCode",
							transport: "local_cli",
							status: "ready",
							version: "2.1.0",
							requiresApiKey: false,
							models: [
								{
									slug: "opencode/big-pickle",
									label: "Big Pickle",
									supportsVision: false,
									isFree: true
								}
							]
						}
					]),
					{ status: 200, headers: { "content-type": "application/json" } }
				)
			}
			return new Response(
				'data: {"_tag":"TextDelta","delta":"Hello"}\n\ndata: {"_tag":"Done"}\n\n',
				{ status: 200, headers: { "content-type": "text/event-stream" } }
			)
		}

		const runtimeLayer = makeDesktopProviderRuntimeLayer(mockBridge, mockFetch)
		const snapshots = await Effect.runPromise(
			Effect.gen(function*() {
				const rt = yield* ProviderRuntimeService
				return yield* rt.listSnapshots()
			}).pipe(Effect.provide(runtimeLayer))
		)
		expect(snapshots.some((s) => s.id === "opencode" && s.status === "ready")).toBe(
			true
		)
	})
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm --filter @ahademy/web exec vp test run test/desktop-runtime.test.ts`
Expected: FAIL because the desktop runtime modules do not exist yet.

- [ ] **Step 3: Implement desktop bridge helper, `DesktopLocalTextAdapter`, and Effect layers**

1. Create `apps/web/src/shared/desktop-bridge.ts` declaring `Window.ahademyDesktop?: DesktopBridge` and `getDesktopBridge()`.
2. Create `apps/web/src/shared/desktop-local-adapter.ts` implementing `DesktopLocalTextAdapter extends BaseTextAdapter` (registered in `no-direct-fetch` `allowedFiles`), streaming SSE lines from `${httpBaseUrl}/v1/chat/stream` with `Authorization: Bearer <token>` and `AbortSignal` for `chatStream` and collecting structured JSON replies for `structuredOutput`.
3. Create `apps/web/src/shared/desktop-provider-config-live.ts` and `apps/web/src/shared/desktop-provider-runtime-live.ts`.
4. Update `apps/web/src/shared/atom-runtime.ts` so `AppLayer` checks `getDesktopBridge()` once at startup and provides either the desktop layers or the existing browser layers seamlessly.

- [ ] **Step 4: Run tests, typecheck, and lint**

Run: `pnpm --filter @ahademy/web exec vp test run test/desktop-runtime.test.ts && pnpm typecheck && pnpm lint`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add apps/web/src/shared/desktop-bridge.ts apps/web/src/shared/desktop-local-adapter.ts apps/web/src/shared/desktop-provider-config-live.ts apps/web/src/shared/desktop-provider-runtime-live.ts apps/web/src/shared/atom-runtime.ts apps/web/test/desktop-runtime.test.ts
git commit -m "feat(web): wire DesktopLocalTextAdapter and Effect desktop runtime layers with browser fallback"
```

---

### Task 11: Add OpenCode brand icon and desktop CLI provider rows in `TutorProviderSettingsDialog` and `ByokHomeworkSolverDrawer`

**Files:**
- Modify: `packages/ui/src/components/ai-provider-icon.tsx`
- Modify: `packages/domain/src/ai/local-tutor-skills.ts`
- Modify: `apps/web/src/domains/curriculum/TutorProviderSettingsDialog.tsx`
- Modify: `apps/web/src/ByokHomeworkSolverDrawer.tsx`
- Test: `packages/ui/test/ui.test.tsx`, `apps/web/test/CommunityAndByok.test.tsx`

**Interfaces:**
- Consumes: `RuntimeProviderSnapshot`, `ProviderRuntimeService`, `AiProviderIconKind`
- Produces:
  - `AiProviderIcon` supporting `"opencode"`
  - `TutorProviderSettingsDialog` showing OpenCode (version badge, CLI status, discovered free models) when `isDesktopRuntime` is true, and hiding `byok-ollama-cors-hint` on desktop

- [ ] **Step 1: Write the failing tests**

1. In `packages/ui/test/ui.test.tsx`, add `"opencode"` to the `AiProviderIcon` provider array and assert `renderedPaths.size === 7`.
2. In `apps/web/test/CommunityAndByok.test.tsx`, assert that rendering `TutorProviderSettingsDialog` with `isDesktopRuntime={true}` and an `opencode` `RuntimeProviderSnapshot` renders `data-provider="opencode"`, version `v2.1.0`, free model `opencode/big-pickle`, and hides `data-slot="byok-ollama-cors-hint"`, while `isDesktopRuntime={false}` keeps browser mode unchanged.

- [ ] **Step 2: Run tests to verify they fail**

Run: `pnpm --filter @ahademy/ui exec vp test run test/ui.test.tsx && pnpm --filter @ahademy/web exec vp test run test/CommunityAndByok.test.tsx`
Expected: FAIL.

- [ ] **Step 3: Implement OpenCode SVG icon, bilingual copy, and desktop provider display**

1. Add `"opencode"` case to `packages/ui/src/components/ai-provider-icon.tsx` using a clean monochrome `currentColor` geometric mark (`viewBox="0 0 24 24"`, `aria-hidden="true"`).
2. Add bilingual desktop copy keys (`providerCliBadge`, `providerOpenCodeNotInstalledHint`, `updateAvailableBannerFormat`, `updateInstallNowAction`) to `TUTOR_WORKSPACE_COPY` in `packages/domain/src/ai/local-tutor-skills.ts`.
3. Update `TutorProviderSettingsDialog.tsx` (keeping `0` React state hooks and `rounded` / `rounded-sm` / `border-2` / `elevate` tokens) to accept optional `desktopSnapshots?: ReadonlyArray<RuntimeProviderSnapshot>` and `isDesktopRuntime?: boolean`, rendering detected CLI providers cleanly in the master list with version pill and discovered models, and hiding `byok-ollama-cors-hint` when `isDesktopRuntime === true`.
4. Update `ByokHomeworkSolverDrawer.tsx` (staying at `<= 20` hooks) to resolve `ProviderRuntimeService` for probing and adapter creation so desktop chats seamlessly route `opencode` (and local Ollama/LM Studio) through `apps/local-daemon`.

- [ ] **Step 4: Run full workspace verification**

Run: `pnpm typecheck && pnpm lint && pnpm test && pnpm --filter @ahademy/web build`
Expected: PASS (`0` lint warnings/errors, all suites green).

- [ ] **Step 5: Commit**

```bash
git add packages/ui/src/components/ai-provider-icon.tsx packages/domain/src/ai/local-tutor-skills.ts apps/web/src/domains/curriculum/TutorProviderSettingsDialog.tsx apps/web/src/ByokHomeworkSolverDrawer.tsx packages/ui/test/ui.test.tsx apps/web/test/CommunityAndByok.test.tsx
git commit -m "feat(ui,web): display desktop CLI providers and OpenCode icon in TutorProviderSettingsDialog"
```

---

## Phase 5: Packaging, Code Signing, and Auto-Update (macOS and Windows)

### Task 12: Add unsigned local packaging for macOS (`.dmg` + `.zip`) and Windows (NSIS)

**Files:**
- Create: `apps/desktop/resources/entitlements.mac.plist`
- Create: `apps/desktop/scripts/build-desktop-artifact.ts`
- Modify: `package.json`

**Interfaces:**
- Consumes: `apps/web/dist/`, `apps/local-daemon/dist/bin.mjs`, `apps/desktop/dist-electron/`
- Produces:
  - `apps/desktop/release/Ahademy-<version>-arm64.dmg` and `.zip` (macOS Apple Silicon)
  - `apps/desktop/release/Ahademy-<version>-x64.dmg` and `.zip` (macOS Intel)
  - `apps/desktop/release/Ahademy-Setup-<version>-x64.exe` (Windows NSIS installer)

- [ ] **Step 1: Create macOS entitlements file**

Create `apps/desktop/resources/entitlements.mac.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>com.apple.security.cs.allow-jit</key>
	<true/>
	<key>com.apple.security.cs.allow-unsigned-executable-memory</key>
	<true/>
	<key>com.apple.security.cs.disable-library-validation</key>
	<true/>
	<key>com.apple.security.network.client</key>
	<true/>
	<key>com.apple.security.network.server</key>
	<true/>
</dict>
</plist>
```

- [ ] **Step 2: Create `apps/desktop/scripts/build-desktop-artifact.ts`**

Configure `electron-builder` programmatically with:
- `appId: "vn.edu.ahademy.desktop"`, `productName: "Ahademy"`
- `files: ["dist-electron/**/*", "package.json"]`
- `extraResources`: copies `../web/dist` -> `web/` and `../local-daemon/dist/bin.mjs` -> `daemon/bin.mjs`
- `mac`: `target: ["dmg", "zip"]`, `arch: ["arm64", "x64"]`, `hardenedRuntime: true`, `entitlements: "resources/entitlements.mac.plist"`, `identity: process.env.CSC_LINK ? undefined : null` (skips signing cleanly for local unsigned builds!)
- `win`: `target: [{ target: "nsis", arch: ["x64"] }]`, `nsis: { oneClick: false, allowToChangeInstallationDirectory: true, differentialPackage: true }`
- `publish: { provider: "github", releaseType: "release" }` (built with `--publish never` locally; CI publishes on version tags).

- [ ] **Step 3: Add root scripts and run an unsigned local macOS build**

Add `"package:desktop:mac": "pnpm --filter @ahademy/desktop run package:mac"` and `"package:desktop:win": "pnpm --filter @ahademy/desktop run package:win"` to root `package.json`.

Run: `pnpm package:desktop:mac`
Expected: `apps/desktop/release/` contains `.dmg` and `.zip`; launching the `.app` bundle opens Ahademy under `ahademy://app/`, spawns `apps/local-daemon` via `ELECTRON_RUN_AS_NODE=1`, detects `opencode` / Ollama / LM Studio, and cleanly terminates the daemon on `Cmd+Q` (verified via `ps aux | grep local-daemon` returning 0 lingering processes).

- [ ] **Step 4: Commit**

```bash
git add apps/desktop/resources/entitlements.mac.plist apps/desktop/scripts/build-desktop-artifact.ts package.json
git commit -m "chore(desktop): add unsigned local macOS and Windows electron-builder packaging"
```

---

### Task 13: Add production GitHub Actions signing, Apple notarization, and auto-update release workflow

**Files:**
- Create: `.github/workflows/desktop-release.yml`
- Modify: `apps/web/src/AhademyAppShell.tsx` (optional subtle update-ready banner when `window.ahademyDesktop.updates` emits `Ready`)

**Interfaces:**
- Consumes: GitHub repository secrets (`CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`, and Azure Trusted Signing credentials for Windows)
- Produces: Signed, notarized macOS (`.dmg` + `.zip` + `latest-mac.yml`) and Windows (`.exe` + `latest.yml`) artifacts uploaded to GitHub Releases for `electron-updater`.

- [ ] **Step 1: Create `.github/workflows/desktop-release.yml`**

Trigger on `push: tags: ["desktop-v*"]` and `workflow_dispatch`:
- Matrix job 1 (`macos-latest`): installs pnpm + dependencies, runs `pnpm typecheck && pnpm lint && pnpm test`, builds `@ahademy/web`, `@ahademy/local-daemon`, and `@ahademy/desktop`, signs with Developer ID certificate (`CSC_LINK` / `CSC_KEY_PASSWORD`), notarizes via `APPLE_ID` + `APPLE_APP_SPECIFIC_PASSWORD` + `APPLE_TEAM_ID`, and uploads `.dmg`, `.zip`, `.blockmap`, `latest-mac.yml` to the draft GitHub Release.
- Matrix job 2 (`windows-latest`): installs pnpm + dependencies, builds and signs the NSIS installer, and uploads `.exe`, `.blockmap`, and `latest.yml` to the same draft GitHub Release.

- [ ] **Step 2: Verify YAML syntax and local workspace checks**

Run: `pnpm typecheck && pnpm lint && pnpm test`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/desktop-release.yml apps/web/src/AhademyAppShell.tsx
git commit -m "ci(desktop): add macOS notarized and Windows signed GitHub Releases workflow"
```

---

## Phase 6: Future Driver Extension Blueprint (Claude Code and Codex)

When you are ready to add Claude Code CLI or Codex CLI after v1 ships, no Electron IPC, HTTP gateway, or React UI plumbing needs to change:

1. Add `"claude-code"` and `"codex"` to `LocalCliProviderIdSchema` in `packages/domain/src/desktop/contracts.ts` and add icons in `packages/ui/src/components/ai-provider-icon.tsx`.
2. Add `apps/local-daemon/src/drivers/claude-code/driver.ts` (probes `claude --version`, runs Anthropic Agent SDK / CLI subprocess inside an Effect `Scope` with detached process-group cleanup) and `apps/local-daemon/src/drivers/codex/driver.ts` (spawns `codex app-server` over stdio JSON-RPC, probes `initialize` + `account/read` + `model/list`).
3. Register both drivers in `apps/local-daemon/src/bin.ts`'s driver array. `ProviderRegistryService`, `GET /v1/providers`, `POST /v1/chat/stream`, `DesktopProviderRuntimeLive`, and `TutorProviderSettingsDialog` pick them up automatically.

---

## End-to-End Verification Checklist (Run Before Cutting First Release)

- [ ] `pnpm typecheck` exits `0` across all packages including `@ahademy/local-daemon` and `@ahademy/desktop`.
- [ ] `pnpm lint` exits `0` with `0` warnings and `0` errors across all files.
- [ ] `pnpm test` exits `0` including `desktop-contracts.test.ts`, `bootstrap-and-ownership.test.ts`, `http-server.test.ts`, `opencode-driver.test.ts`, `desktop-shell.test.ts`, and `desktop-runtime.test.ts`.
- [ ] `node apps/desktop/scripts/verify-preload-bundle.mjs` exits `0`.
- [ ] Packaged `.app` launches from Finder (not Terminal) on macOS, detects `opencode` installed via Homebrew/pnpm, lists free OpenCode models in `TutorProviderSettingsDialog`, streams a live reply in `/tutor`, and leaves `0` orphaned `local-daemon` or `opencode serve` processes after `Cmd+Q` and after `kill -9` of the Electron PID.
- [ ] Plain browser `pnpm dev` (`http://localhost:5173/tutor`) continues working identically with zero console errors when `window.ahademyDesktop` is undefined.
