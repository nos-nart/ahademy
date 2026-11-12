# BYOK AI chat thread, provider auth checks, security hardening, and structural guardrails

## Goal and problem

Students use Ahademy's Bring Your Own Key tutor to break down homework questions and ask Socratic follow-ups across cloud providers and local models. Reviewing the initial BYOK tutor architecture surfaced six concrete gaps:

1. **Silent follow-up error swallowing.** `AhademyByokTextAdapter.chatStream` catches HTTP and network failures and yields `EventType.RUN_ERROR`. `askByokFollowUpWithTanStackAi` ignores `RUN_ERROR` chunks and resolves to an empty string, leaving an empty assistant message with no error banner. `streamSseOrJsonResponse` also skips `reader.releaseLock()` when cancelled mid-stream.
2. **Prompt-to-schema drift.** `SocraticHintStage` requires `"orientation" | "bridge" | "verification"`, while `JSON_OUTPUT_INSTRUCTION_SUFFIX` instructs the model to emit `"execution_check"`, causing schema decode failures when a model obeys the prompt.
3. **No provider auth or readiness probe.** Students have no way to check an API key, verify local Ollama or LM Studio reachability, detect CORS failures, or discover locally pulled models before submitting homework.
4. **Shared UI turn state and buffered follow-ups.** `ByokHomeworkSolverDrawer` uses component-wide `isGenerating`, `isSendingFollowUp`, and `errorMessage` flags without per-thread `AbortController` cancellation, generation guards against stale chunks after rewind or stop, live token streaming, draft rollback on early failure, or bounded follow-up history.
5. **Endpoint SSRF, secret persistence, and Markdown XSS gaps.** `resolveByokProviderBaseUrl` accepts arbitrary `http:` hosts, link-local metadata IPs, URL credentials, query strings, and cloud endpoint overrides. Failure formatting scrubs only exact API keys rather than `Bearer` headers, `sk-*` tokens, or URL query secrets. API keys default to persistent `localStorage` with 1-click copy enabled, survive sign-out, and accept unbounded image attachments. `ComarkMarkdownRenderer` and `StemMarkdownRenderer` allow unsanitized raw HTML tags, event attributes, and unsafe `javascript:` or `data:image/svg+xml` URLs during synchronous rendering.
6. **Recurring agent mistake classes.** Blanket `legacyAllowedFiles` exemptions in `automation/no-inline-locale-ternary` and `automation/no-react-state-hooks` allow new violations inside legacy files, `automation/no-direct-fetch` misses uncalled `globalThis.fetch` member references, and hardcoded Vietnamese copy slips into migrated modules.

## Thread & Security Architecture

### 1. Typed provider failure classification and producer-side redaction

`packages/domain/src/ai/byok-tutor.ts` defines `ByokProviderFailureClass` (`"missing_api_key" | "invalid_api_key" | "rate_limited" | "model_not_found" | "endpoint_blocked" | "local_unreachable_or_cors" | "context_overflow" | "aborted" | "provider_error"`) and `ByokProviderFailure` (`class`, `message`, `statusCode`, `retryable`). `redactByokFailureText` scrubs explicit secrets, `Bearer` and `Basic` authorization values, JSON or query `api_key`, `token`, `secret`, and `password` parameters, `sk-*` and `AIza*` keys, URL userinfo and query strings, and control characters, capping failure text at `4,096` characters.

### 2. Strict endpoint boundary validation

`validateByokProviderBaseUrl` validates endpoints at the boundary:

- Cloud providers (`gemini`, `openai`, `anthropic`, `openrouter`) lock to their canonical `https:` `defaultBaseUrl` and reject custom overrides so a pasted base URL cannot exfiltrate cloud API keys.
- Local providers (`ollama`, `lmstudio`) allow `http:` only on loopback hosts (`localhost`, `127.0.0.1`, `[::1]`) and allow `https:` on non-blocked hosts.
- Every endpoint rejects `0.0.0.0`, `169.254.0.0/16`, IPv6 link-local `fe80::`, metadata hostnames, URL `username` or `password`, query strings, and URL fragments, normalizing local root paths to `/v1`.

### 3. Side-effect-free provider auth and model readiness probe

`probeByokProviderConnection` (`Effect.fn("ByokTutor.probeByokProviderConnection")`) executes a bounded `GET` request (`8,000` ms default timeout, cancellable via `AbortSignal`) without generating tokens:

- `gemini`: `GET ${baseUrl}?pageSize=50` with `x-goog-api-key`.
- `anthropic`: `GET ${baseUrl}/models` with `x-api-key`, `anthropic-version`, and `anthropic-dangerous-direct-browser-access`.
- `openai`, `openrouter`, `lmstudio`: `GET ${baseUrl}/models` with optional `Authorization` on keyless local providers.
- `ollama`: `GET ${baseUrl}/models` with fallback to sibling `/api/tags`, returning `discoveredModels` and `selectedModelAvailable` so students see whether their chosen local model is pulled or blocked by CORS.

Never report an unverifiable or timed-out check as authenticated. `ByokProviderProbeResult` reports `status: "ready" | "unauthenticated" | "rate_limited" | "model_missing" | "unreachable" | "invalid_endpoint" | "error"`, `authStatus: "authenticated" | "unauthenticated" | "unknown"`, `discoveredModels`, `selectedModelAvailable`, `latencyMs`, and optional `failure`.

### 4. Streaming follow-ups, per-thread run isolation, stop/interrupt, and bounded history

- `streamByokFollowUpWithTanStackAi` converts `EventType.RUN_ERROR` chunks into `Stream.fail(new AIError({ message }))` so `askByokFollowUpWithTanStackAi` and UI consumers fail explicitly instead of producing empty strings.
- `streamSseOrJsonResponse` releases `ReadableStreamDefaultReader` inside `finally`.
- `splitStreamingStemMarkdown` separates closed Markdown prefixes from trailing unclosed triple-backtick fences so live streaming STEM fences (`math-2d`, `chem-2d`, `bio-diagram`, `cs-graph`, `math-3d`) render cleanly without flashing partial-JSON decode errors mid-stream.
- `buildTutorFollowUpHistoryMessages` enforces `MAX_TUTOR_FOLLOW_UP_HISTORY_CHARS = 32_000`, keeping the anchored problem prompt plus breakdown summary and the newest complete turn pairs while dropping oldest middle turns when long study threads exceed budget.
- `validateByokAttachmentInput` caps per-question attachments at `4` files and `2 MiB` per image across `image/png`, `image/jpeg`, `image/webp`, and `image/gif`.
- `ByokHomeworkSolverDrawer` isolates run state per `queueItemId` (`phase`, `runGeneration`, `failure`), guards concurrent clicks with a synchronous `Map<string, AbortController>` ref, aborts in-flight requests on Stop (`data-slot="byok-stop-turn-button"`), Rewind, or unmount, ignores stale chunks whose `runGeneration` no longer matches, streams assistant deltas live into the thread, and restores the student's follow-up draft if a turn fails or stops before emitting text.

### 5. Secret storage lifecycle and synchronous Markdown sanitization

- `ByokHomeworkSolverDrawer` stores new API keys in tab-scoped `sessionStorage` by default, offers an explicit "Remember key on this device" opt-in for `localStorage`, reads legacy `localStorage` keys seamlessly, provides a 1-click Clear key control (`data-slot="byok-clear-key-button"`), sets `showCopyButton={false}` on `<SensitiveInput>` while keeping `showVisibilityToggle={true}`, and clears BYOK keys and persisted tutor threads via `clearByokBrowserStorage()` on sign-out.
- `@ahademy/ui` exports `sanitizeStemMarkdownUrl` and runs a synchronous Comark AST sanitizer inside `ComarkMarkdownRenderer` alongside image URL sanitization in `StemMarkdownRenderer`, stripping raw `<script>`, `<iframe>`, `<object>`, `<embed>`, `<form>`, `<style>`, `<meta>`, `<link>`, `<base>`, event-handler attributes, `srcdoc`, `javascript:`, `vbscript:`, `data:text/html`, `data:image/svg+xml`, and non-HTTPS loopback or link-local image probes.

### 6. Structural `/correct` guardrails

1. Derive `JSON_OUTPUT_INSTRUCTION_SUFFIX` hint stage literals directly from `SocraticHintStage.literals` and normalize `"execution_check"` at the decode boundary so prompt and schema cannot drift.
2. Replace unlimited `legacyAllowedFiles` exemptions in `automation/no-inline-locale-ternary` and `automation/no-react-state-hooks` with per-file `legacyMaxViolations` ceilings, expand `no-inline-locale-ternary` to cover `/packages/ui/src/` and hardcoded Vietnamese UI literals in migrated modules, and clean up the working-tree violations in `ConceptReader.tsx` and `CommunityForum.tsx`.
3. Extend `automation/no-direct-fetch` to flag uncalled `globalThis.fetch` and `window.fetch` member references outside an explicit adapter `allowedFiles` list.
