# Ahademy Desktop App and Local Provider Daemon Design

**Date:** 2026-11-21
**Status:** Approved design specification (deferred implementation)
**Target Platforms (v1):** macOS (Apple Silicon and Intel) and Windows (x64 NSIS)
**Target Local Providers (v1):** OpenCode CLI, Ollama, and LM Studio (extensible driver contract for Claude Code and Codex in Phase 2)

## 1. Goal and Problem Statement

Ahademy's web app (`apps/web`) lets students study with a Bring-Your-Own-Key (BYOK) AI Tutor directly from the browser. Two technical boundaries limit what a browser-only app can do:

1. **No local CLI detection or process management.** A web browser cannot inspect a student's machine for installed AI tools (such as `opencode`), launch background local servers (`opencode serve`), or read local CLI authentication state.
2. **Browser CORS and remote Worker isolation.** Several free model gateways reject browser `OPTIONS` preflight requests or restrict free tiers to local CLI clients. Ahademy's existing backend (`apps/server`) runs on Cloudflare Workers (`apps/server/wrangler.jsonc`), which is a remote V8 isolate and cannot spawn local processes or reach `127.0.0.1` on the student's laptop.

Building a desktop app solves both problems without rewriting Ahademy. The desktop app wraps the existing `apps/web` single-page application in an Electron window and runs a bundled local Node.js helper process (`apps/local-daemon`) on the student's computer.

## 2. Plain-English DevOps Glossary

Because desktop packaging and background processes introduce concepts that web apps do not use, this glossary defines every term used in this design.

- **Electron shell (`apps/desktop`).** A desktop wrapper that packages Chromium (the browser engine behind Chrome) and Node.js inside one installer. Students install one app and never need to install Node.js, Homebrew, or terminal tools to run Ahademy.
- **Sidecar daemon (`apps/local-daemon`).** A small Node.js background server launched by the Electron shell. It listens only on `127.0.0.1` (the student's own computer, unreachable from the internet). Electron launches it by running its own binary with the environment flag `ELECTRON_RUN_AS_NODE=1`, so we do not ship a second copy of Node.js.
- **Preload script (`preload.cjs`) and `contextBridge`.** A tiny security bridge between the web page (renderer) and the OS-level Electron main process. The web page has zero direct access to the filesystem or shell. It can only call a typed allowlist of methods exposed on `window.ahademyDesktop`.
- **Custom protocol (`ahademy://app/`).** Instead of opening `file:///Applications/Ahademy.app/.../index.html` (which breaks browser routing, `localStorage` origins, and CORS rules), Electron registers a private URL scheme `ahademy://app/` that serves the built `apps/web/dist` files with a stable origin and strict Content-Security-Policy (CSP).
- **FD 3 bootstrap pipe (`--bootstrap-fd 3`).** When Electron starts the local daemon, it passes a random per-launch secret through an extra operating-system pipe (file descriptor 3) instead of command-line flags or environment variables. Other programs inspecting the process list cannot read the secret.
- **macOS GUI `PATH` hydration.** When you open an app from Finder or Dock on macOS, the operating system does not run your `.zshrc` or `.bash_profile`. Without hydration, the app cannot find CLI tools installed via Homebrew, nvm, pnpm, or Bun. On startup, the desktop shell runs the user's login shell once to capture the real `PATH`.
- **Code signing and notarization.** Cryptographic stamps from Apple (Developer ID + notarization) and Microsoft (Trusted Signing or code-signing certificate) that tell macOS Gatekeeper and Windows SmartScreen the installer was genuinely built by Ahademy and has not been tampered with.

## 3. High-Level System Architecture

```mermaid
flowchart TD
    User["Student on macOS or Windows"] --> Shell["apps/desktop (Electron Main Process)"]
    Shell -->|"Serves ahademy://app/ (prod) or proxies Vite HMR (dev)"| Renderer["BrowserWindow (apps/web + @ahademy/ui + @tanstack/redact)"]
    Shell -->|"Exposes typed window.ahademyDesktop"| Preload["Sandboxed preload.cjs (contextBridge)"]
    Preload <--> Renderer
    Shell -->|"Spawns via ELECTRON_RUN_AS_NODE=1 + FD 3 secret"| Daemon["apps/local-daemon (Effect v4 + @effect/platform-node on 127.0.0.1)"]
    Renderer -->|"HTTP + SSE with rotating Bearer token"| Daemon
    Daemon -->|"Spawns and manages 30s idle-TTL pool"| OpenCode["OpenCode CLI (opencode serve)"]
    Daemon -->|"Direct localhost HTTP (zero CORS)"| LocalModels["Ollama (11434) and LM Studio (1234)"]
    Daemon -.->|"Phase 2 LocalProviderDriver plug-ins"| FutureClis["Claude Code CLI and Codex CLI"]
    Renderer -->|"HTTPS RPC + Better Auth (curriculum, community, sync)"| CloudWorker["apps/server (Cloudflare Workers + PG + R2)"]
```

### Core Architectural Rules

1. **One frontend codebase.** `apps/web` runs unchanged in plain browsers and inside Electron. Desktop-only features detect `window.ahademyDesktop` and degrade cleanly to existing browser behavior when absent.
2. **Reuse the compiled `apps/web/dist` output.** Because `packages/config/redact.ts` aliases `react` and `react-dom` to `@tanstack/redact` through `ahademyRedactPlugins()`, `apps/desktop` serves the exact assets produced by `pnpm --filter @ahademy/web build` instead of configuring a second React bundler.
3. **Pure domain contracts in `packages/domain`.** All desktop bridge types, daemon HTTP/SSE payloads, and provider snapshots live in `packages/domain` as pure Effect `Schema` definitions. Zero Node built-ins (`node:fs`, `node:child_process`) or Electron APIs ever enter `packages/domain` (`automation/no-api-backend-imports`).
4. **Effect v4 everywhere in the daemon and desktop shell.** Both `apps/local-daemon` and `apps/desktop` use Effect `4.1.2` (`Layer`, `Scope`, `Effect.fn`, `Schema.TaggedError`, `@effect/platform-node@4.1.2`), matching the rest of the monorepo.

## 4. Shared Contracts and Effect Layers (`packages/domain` and `apps/web`)

### 4.1 Closing Existing Web Storage Leaks First

Today, `ProviderConfigMachine` (`packages/domain/src/machines/provider-config.ts`) depends only on `ProviderConfigService` (`packages/domain/src/ai/provider-config-service.ts`), and `apps/web/src/shared/atom-runtime.ts` already exports `createProviderConfigMachineAtom(layer)`. Two small leaks bypass `ProviderConfigService` today:

- `readEnabledByokProviders` and `writeEnabledByokProviders` in `apps/web/src/shared/byok-storage.ts` are called directly from `apps/web/src/ByokHomeworkSolverDrawer.tsx`.
- `clearByokBrowserStorage()` in `apps/web/src/domains/identity/atoms.ts` wipes browser keys directly instead of calling a service operation.

Phase 1 moves `getEnabledProviders`, `setEnabledProviders`, and `clearAllSecrets` into `ProviderConfigService` so the desktop shell can swap in a single `DesktopProviderConfigServiceLive` layer backed by OS-encrypted storage (`Electron.safeStorage`) and cover 100% of config reads, writes, and sign-out wipes.

### 4.2 Pluggable `ProviderRuntimeService`

Today, `ByokHomeworkSolverDrawer.tsx` calls `probeByokProviderConnection` and `makeByokTanStackAdapter` directly, while `streamByokFollowUpWithTanStackAi` and `generateByokHomeworkBreakdownWithTanStackAi` already accept any `@tanstack/ai` `BaseTextAdapter` (`AnyTextAdapter`).

We introduce an Effect service `ProviderRuntimeService` in `packages/domain/src/ai/provider-runtime-service.ts`:

- `listProviders(): Effect.Effect<ReadonlyArray<RuntimeProviderDescriptor>>`
- `probeProvider(input): Effect.Effect<ByokProviderProbeResult>`
- `refreshAllProviders(): Effect.Effect<ReadonlyArray<RuntimeProviderSnapshot>>`
- `createTextAdapter(input): Effect.Effect<AnyTextAdapter, ProviderRuntimeError>`

Two layers implement this single contract:

- **Browser layer (`BrowserProviderRuntimeLive`).** Uses the existing `AhademyByokTextAdapter` and `probeByokProviderConnection` for the 6 browser-safe BYOK providers (`gemini`, `openai`, `anthropic`, `openrouter`, `ollama`, `lmstudio`).
- **Desktop layer (`DesktopProviderRuntimeLive`).** Connects to `apps/local-daemon` over `127.0.0.1` with the rotating bearer token from `window.ahademyDesktop`. It exposes local CLI providers (`opencode` in v1; `claude-code` and `codex` in Phase 2), routes Ollama and LM Studio probes through Node without browser CORS prompts, and returns a `DesktopLocalTextAdapter` (`BaseTextAdapter` subclass) for streaming follow-ups and 4-step structured breakdowns. Cloud BYOK providers keep working seamlessly in both modes.

### 4.3 Typed `DesktopBridge` Contract

`packages/domain/src/desktop/contracts.ts` defines the exact Effect `Schema` types shared by `apps/desktop/src/preload.ts`, `apps/desktop/src/ipc/`, `apps/local-daemon`, and `apps/web`:

- `DesktopDaemonBootstrap`: `{ httpBaseUrl, token, daemonVersion, platform }`
- `DesktopSecretVaultOp`: `getSecret`, `setSecret`, `deleteSecret`, `clearAllSecrets`
- `DesktopUpdateStatus`: discriminated union (`"idle" | "checking" | "available" | "downloading" | "ready" | "error" | "disabled"`)
- `DesktopBridge` (attached to `window.ahademyDesktop`):
  - `getDaemonBootstrap(): Promise<DesktopDaemonBootstrap>`
  - `getDaemonAuthToken(): Promise<string>`
  - `secrets: { get, set, delete, clearAll }`
  - `shell: { openExternal(url: string): Promise<void> }`
  - `updates: { getStatus, checkForUpdates, downloadAndInstall, onStatusChange }`
  - `onDeepLink(handler): () => void`
  - `appVersion: string`, `platform: "darwin" | "win32" | "linux"`

## 5. Local Provider Daemon (`apps/local-daemon`)

### 5.1 Lifecycle, Locking, and Security

```mermaid
sequenceDiagram
    participant Main as Electron Main
    participant Daemon as apps/local-daemon (127.0.0.1)
    participant Renderer as apps/web (ahademy://app)
    participant CLI as opencode serve (ephemeral port)

    Main->>Main: Hydrate login-shell PATH and generate 32-byte launch secret
    Main->>Daemon: Spawn via ELECTRON_RUN_AS_NODE=1 --bootstrap-fd 3
    Main->>Daemon: Write JSON bootstrap payload (port, secret, stateDir) to FD 3
    Daemon->>Daemon: Acquire SQLite EXCLUSIVE lock (daemon-owner.sqlite)
    Main->>Daemon: Poll GET /health (100ms interval, 15s cap)
    Daemon-->>Main: 200 OK { status: "ready", version }
    Renderer->>Main: window.ahademyDesktop.getDaemonAuthToken()
    Main-->>Renderer: Rotating 12h HMAC-SHA256 Bearer token
    Renderer->>Daemon: GET /v1/providers (Authorization: Bearer <token>)
    Daemon->>CLI: Probe opencode --version and borrow managed server (30s idle TTL)
    CLI-->>Daemon: Connected providers and free model catalog
    Daemon-->>Renderer: Typed RuntimeProviderSnapshot[]
```

1. **Loopback-only binding.** The HTTP server binds strictly to `127.0.0.1` on an available port (scanning from `17410` upward in production, or a deterministic offset in dev). It never binds `0.0.0.0`.
2. **Rotating HMAC-SHA256 auth.** Every endpoint except `GET /health` requires `Authorization: Bearer <token>`. The token is derived from the 32-byte FD 3 launch secret and the current 12-hour time bucket. The daemon accepts `[current - 1, current, current + 1]` using `crypto.timingSafeEqual`. No long-lived secret ever appears in CLI args, environment variables, URLs, or renderer `localStorage`.
3. **Origin validation.** Requests carrying an `Origin` header are accepted only from `ahademy://app`, `ahademy-dev://app`, or the active local Vite dev origin.
4. **Single-owner lock (`daemon-owner.sqlite`).** Before starting HTTP listeners or probing CLIs, the daemon opens `<stateDir>/daemon-owner.sqlite` and executes `PRAGMA busy_timeout = 0; BEGIN EXCLUSIVE;`. If another instance owns the lock, the daemon exits with code `78`. The Electron supervisor recognizes exit code `78`, disables restart loops, and surfaces a clear error instead of thrashing.
5. **Orphan prevention (three layers).**
   - **Scoped shutdown.** Every spawned CLI runs inside an Effect `Scope` with detached process groups (`detached: process.platform !== "win32"`). Closing the scope sends `SIGTERM` to the entire process group (`process.kill(-pid)`), waits 1 second, and escalates to `SIGKILL`.
   - **Launcher watchdog.** On macOS and Linux, the daemon polls `process.ppid` every 2 seconds. If Electron is force-killed (`SIGKILL`), `ppid` changes and the daemon shuts itself down cleanly, terminating all child CLIs and releasing `daemon-owner.sqlite`.
   - **PID ledger (`<stateDir>/opencode-servers/*.json`).** Each managed `opencode serve` process records `{ pid, pgid, startTime, command }`. On startup, the daemon verifies process identity before reaping leftover processes from a previous hard crash (preventing accidental kills after OS PID reuse).

### 5.2 Pluggable `LocalProviderDriver` Architecture

Every local provider implements one Effect interface in `apps/local-daemon/src/drivers/types.ts`:

- `readonly id: RuntimeProviderId`
- `probe(): Effect.Effect<RuntimeProviderSnapshot>` (install status, version, auth status, discovered models, actionable setup hint)
- `streamChat(request): Stream.Stream<DaemonChatChunk, DaemonProviderError>`
- `generateStructured(request): Effect.Effect<unknown, DaemonProviderError>`

#### v1 Driver 1: OpenCode (`apps/local-daemon/src/drivers/opencode/`)

- **Version probe (`versionProbe.ts`).** Runs `opencode --version` (10s timeout) using the hydrated `PATH`. Classifies major version `< 2` as `"v1"` and `>= 2` as `"v2"`. If a user manually configures an external `serverUrl`, probes `GET /api/info` (v2) then `GET /global/health` (v1) with strict `application/json` validation (guarding against HTML fallback responses).
- **Managed server pool (`OpenCodeServerOwner.ts`).** Allocates a free ephemeral port on `127.0.0.1` and spawns `opencode serve --hostname=127.0.0.1 --port=<port>`. For v2, generates a 32-byte `Redacted` `OPENCODE_PASSWORD` in memory and authenticates with UTF-8 Basic auth (`opencode:<password>`). Parses stdout for `"server listening on <url>"` with a bounded 64 KiB diagnostic buffer.
- **30-second idle TTL.** Borrowers increment a ref-count guarded by `Semaphore.make(1)`. When the last borrower finishes, a 30-second countdown fiber starts. A new chat request cancels the timer and reuses the warm server; 30 seconds of idle time closes the child scope cleanly so memory drops back to zero.
- **Model discovery and free models.** Reads `/api/model` and `/api/provider` (v2) or `/provider` (v1) over loopback HTTP, marking zero-cost models (`cost.input === 0 && cost.output === 0`, such as OpenCode Zen free chat models) with `isFree: true`. Streams responses back to the daemon's `/v1/chat/stream` SSE endpoint while handling silent-stream timeouts (`45s`).

#### v1 Driver 2: Ollama and LM Studio (`apps/local-daemon/src/drivers/local-openai-driver.ts`)

- Directly probes `http://127.0.0.1:11434/v1/models` (with `/api/tags` fallback for Ollama) and `http://127.0.0.1:1234/v1/models` from Node.js.
- Eliminates the `OLLAMA_ORIGINS=*` CORS setup friction students hit in web browsers.
- Auto-discovers installed local models and streams completions directly through `@tanstack/ai` / OpenAI-compatible SSE.

#### Phase 2 Drivers (Extension Points, Not Built in v1)

Because `ProviderRegistryService` only talks to `LocalProviderDriver`, adding `ClaudeCodeDriver` (`claude --version` + Agent SDK) or `CodexDriver` (`codex app-server` JSON-RPC over stdio) later requires adding one folder under `apps/local-daemon/src/drivers/` and registering it in the driver table, with zero changes to Electron IPC, the HTTP gateway, or `apps/web`.

## 6. Electron Desktop Shell (`apps/desktop`)

### 6.1 Build and Bundling

`apps/desktop` uses `vite-plus` (`vp pack`) in `apps/desktop/vite.config.ts` to emit four CommonJS bundles into `dist-electron/`:

- `boot.cjs` (loads `compileCache.cjs` to enable V8 bytecode caching, then loads `main.cjs`)
- `compileCache.cjs`
- `main.cjs` (all Effect v4 desktop services bundled with `electron` externalized)
- `preload.cjs` (self-contained single-file bundle with zero shared chunks, because sandboxed preloads cannot resolve relative `require()` inside Electron ASAR archives)

A dedicated verification script (`apps/desktop/scripts/verify-preload-bundle.mjs`) parses `dist-electron/preload.cjs` with `acorn`, rejects any dynamic `require()` or non-sandbox Node module, and runs it in `node:vm` against mock Electron APIs during CI and tests.

### 6.2 Security Hardening

- `BrowserWindow` webPreferences: `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webSecurity: true`.
- `webContents.setWindowOpenHandler` always returns `{ action: "deny" }`.
- `will-navigate` blocks cross-origin navigation and opens allowlisted external URLs (`https:` and `http:` only) in the user's system browser via `shell.openExternal`.
- IPC handlers validate sender identity (`event.sender.id === mainWindow.webContents.id`) and decode every payload with Effect `Schema`.
- Secrets stored through `DesktopSecretVault` encrypt values via Electron `safeStorage.encryptString` (macOS Keychain / Windows DPAPI) before writing to `<userData>/secrets.bin` with `0o600` permissions.

### 6.3 Dev Mode vs Packaged Production Mode

- **Dev mode (`pnpm dev:desktop`).** A coordinator script (`apps/desktop/scripts/dev-desktop.mjs`) starts `apps/web` Vite dev server on `127.0.0.1:<webPort>`, runs `vp pack --watch` on `apps/local-daemon` and `apps/desktop`, and launches Electron. `ElectronProtocol` registers `ahademy-dev://app/` and proxies requests to `http://127.0.0.1:<webPort>` while Vite HMR connects over `ws://127.0.0.1:<webPort>`.
- **Production packaged mode.** `ElectronProtocol` registers `ahademy://app/` with `codeCache: true` and serves files directly from `resources/web/` (copied from `apps/web/dist`) with path-traversal protection and SPA `index.html` fallback.
- **Router and Remote RPC compatibility.** Because `ahademy://app/` has a real hierarchical pathname (`ahademy://app/tutor`, `ahademy://app/en/studio`), `createAhademyBrowserRouter()` in `apps/web/src/router.tsx` works without `file://` breakage. `apps/web/src/shared/rpc-client.ts` resolves the remote Cloudflare Worker endpoint from `VITE_SERVER_URL` when running under `ahademy://app/`. For future Better Auth desktop sign-in, the shell registers the `ahademy://` deep-link protocol (`app.setAsDefaultProtocolClient("ahademy")`) so OAuth callbacks in the system browser return to the desktop app cleanly.

### 6.4 Window Lifecycle and Graceful Quit

- Window opens hidden (`show: false`), waits for `ready-to-show`, restores validated display bounds (debounced `500ms`), and recovers from `render-process-gone` up to 3 times within 60 seconds.
- Single-instance lock (`app.requestSingleInstanceLock()`) prevents two desktop shells from competing for the same state directory.
- On `before-quit`, Electron calls `event.preventDefault()`, flushes bounds, stops the local daemon (5s timeout so child CLIs clean up), and then quits. A 10-second stall escape hatch lets a repeated quit force-exit if a child process hangs.

## 7. Packaging, Code Signing, and Auto-Update (macOS and Windows)

### 7.1 Phase A: Unsigned Local Builds First

`apps/desktop/scripts/build-desktop-artifact.ts` runs `electron-builder` (`--publish never`) to package:

- `dist-electron/` (compiled main, boot, preload)
- `resources/web/` (copied from `apps/web/dist`)
- `resources/daemon/bin.mjs` (bundled `apps/local-daemon` single entry)
- **macOS outputs:** `Ahademy-<version>-arm64.dmg`, `Ahademy-<version>-x64.dmg`, plus `.zip` archives (required by macOS Squirrel auto-updater).
- **Windows output:** `Ahademy-Setup-<version>-x64.exe` (NSIS installer with differential blockmap).

Students or developers can test unsigned local builds immediately with `pnpm --filter @ahademy/desktop package:mac` or `package:win` before purchasing Apple or Windows signing certificates.

### 7.2 Phase B: Production CI Signing and Auto-Update

When ready to publish public releases on GitHub Releases:

1. **macOS signing and notarization.** Set GitHub Actions secrets (`APPLE_CERT_BASE64`, `APPLE_CERT_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`). `electron-builder` signs the `.app` bundle with `apps/desktop/resources/entitlements.mac.plist` (`com.apple.security.cs.allow-jit`, `com.apple.security.cs.allow-unsigned-executable-memory` required by Chromium V8) and submits it to Apple's notarization service.
2. **Windows code signing.** Configure Azure Trusted Signing (recommended for indie teams, lower friction than hardware USB EV tokens) via GitHub Actions OIDC secrets so Windows SmartScreen trusts the NSIS installer.
3. **Auto-updater (`electron-updater`).** Checks GitHub Releases (`latest` channel) 15 seconds after launch and every 4 hours thereafter. Disabled automatically in unpackaged dev runs or when `AHADEMY_DISABLE_AUTO_UPDATE=1`. Before `autoUpdater.quitAndInstall()`, the main process stops `apps/local-daemon` cleanly (5s timeout) and restarts the daemon if installation fails.

## 8. Monorepo Guardrails and Lint Rules

1. **Oxlint updates (`packages/config/oxlint/index.ts`).**
   - Add `apps/local-daemon/src/**/*.ts` and `apps/desktop/src/**/*.ts` to strict Effect overrides (`no-try-catch`, `no-global-json`, `no-direct-browser-storage`, `no-ambient-nondeterminism`).
   - Add `apps/web/src/shared/desktop-local-adapter.ts` to `automation/no-direct-fetch` `allowedFiles` (or use Effect `HttpClient` throughout `apps/local-daemon` and `apps/desktop` so zero raw `fetch` calls are needed outside the single web adapter).
   - Keep `automation/no-react-state-hooks` enforced at `0` violations in any new TSX files.
2. **Import rules.** Omit `.js` extensions on all relative TypeScript imports and import Vite/Vitest APIs from `vite-plus` and `vite-plus/test`.
3. **UI consistency.** Desktop updates to `TutorProviderSettingsDialog.tsx` and the update banner use `@ahademy/ui` primitives (`rounded`, `rounded-sm`, `border-2`, `elevate`, `Badge`, `Button`, `Switch`, `StatusDot`, `AiProviderIcon`) with full Vietnamese diacritics in `packages/domain/src/ai/local-tutor-skills.ts`.

## 9. Alternatives Considered and Rejected

| Alternative | Why rejected |
| --- | --- |
| Tauri v2 (Rust shell + system WebView) | Adds Rust toolchain maintenance for a TypeScript team, introduces Safari WebKit vs Windows WebView2 rendering quirks (KaTeX, SVG plots, Vietnamese IME), and still requires bundling a ~70 MB Node runtime for `@effect/platform-node` and CLI SDKs. |
| Standalone CLI bridge (`npx ahademy-bridge`) with no desktop app | Requires K-12 students to install Node.js and run terminal commands every session, failing the usability bar. |
| Hosting an OpenCode Zen proxy on `apps/server` (Cloudflare Workers) | Violates BYOK isolation, triggers shared-IP `429 FreeUsageLimitError` rate limits across all students, and still cannot detect local CLI tools or local Ollama/LM Studio models. |
| Running the daemon inside Electron's main process directly | Blocks Electron UI event loops during heavy CLI probes or streaming and prevents reusing the same daemon binary in standalone tests. |

## 10. Risks and Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Orphaned `opencode serve` processes after app crash | Memory leaks and locked ports on student machines | Three-layer defense: Effect `Scope` process-group teardown, `process.ppid` watchdog, and `<stateDir>/opencode-servers/` PID/startTime ledger reaped on next boot. |
| macOS Gatekeeper / Windows SmartScreen warnings before signing | Students see "Unidentified Developer" warning on unsigned builds | Split packaging into Phase A (unsigned dev/internal testing) and Phase B (CI Apple notarization + Windows Trusted Signing before public release). |
| OpenCode CLI version drift (v1 vs v2 protocol differences) | Model catalog or streaming breaks after student upgrades OpenCode | `versionProbe.ts` probes `opencode --version`, `/api/info` (v2), and `/global/health` (v1) explicitly and rejects HTML fallback responses by checking `content-type: application/json`. |
| Electron preload bundle accidentally pulls Node modules or split chunks | Runtime crash inside `sandbox: true` packaged ASAR | Enforce `codeSplitting: false` on `preload.ts` and run AST + `node:vm` `verify-preload-bundle.mjs` in CI. |
| Cross-origin Better Auth cookies fail from `ahademy://app/` to remote `apps/server` | Cloud login fails inside desktop until updated | Support configurable `VITE_SERVER_URL`, register `ahademy://` deep link in Phase 3, and track Better Auth bearer/device-token handoff cleanly as a dedicated follow-up if cloud login is needed inside desktop. |
