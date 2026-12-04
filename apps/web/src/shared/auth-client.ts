import {
	isBrowserFetchAvailable,
	makeFetchHttpClient,
	normalizeOptionalAvatarUrl
} from "@ahademy/domain"
import { Effect, Option, Schema } from "effect"
import {
	FetchHttpClient,
	HttpBody,
	HttpClientRequest,
	type HttpClientResponse
} from "effect/http"
import { getDefaultRpcServerBaseUrl } from "./rpc-client"

export class AuthApiError extends Schema.TaggedError<AuthApiError>()(
	"AuthApiError",
	{
		status: Schema.Number,
		code: Schema.String,
		message: Schema.String
	}
) {}

export const AuthSessionUserSchema = Schema.Struct({
	id: Schema.String,
	email: Schema.String,
	name: Schema.optional(Schema.NullOr(Schema.String)),
	image: Schema.optional(Schema.NullOr(Schema.String)),
	role: Schema.optional(Schema.NullOr(Schema.String)),
	gradeOrTrack: Schema.optional(Schema.NullOr(Schema.String)),
	schoolName: Schema.optional(Schema.NullOr(Schema.String)),
	targetSchoolName: Schema.optional(Schema.NullOr(Schema.String)),
	onboardingCompleted: Schema.optional(Schema.NullOr(Schema.Boolean)),
	focusSubjectsJson: Schema.optional(
		Schema.NullOr(Schema.Array(Schema.String))
	),
	teacherVerificationStatus: Schema.optional(Schema.NullOr(Schema.String)),
	banned: Schema.optional(Schema.NullOr(Schema.Boolean)),
	banReason: Schema.optional(Schema.NullOr(Schema.String)),
	banExpires: Schema.optional(
		Schema.NullOr(Schema.Union([Schema.String, Schema.Date]))
	)
})
export type AuthSessionUser = typeof AuthSessionUserSchema.Type

export const AuthSessionPayloadSchema = Schema.Struct({
	session: Schema.Struct({
		id: Schema.String,
		userId: Schema.String,
		expiresAt: Schema.String
	}),
	user: AuthSessionUserSchema
})
export type AuthSessionPayload = typeof AuthSessionPayloadSchema.Type

export const AuthCapabilitiesSchema = Schema.Struct({
	google: Schema.Boolean,
	magicLink: Schema.Boolean,
	devMailPreview: Schema.Boolean
})
export type AuthCapabilities = typeof AuthCapabilitiesSchema.Type

export const DevMagicLinkPreviewSchema = Schema.Struct({
	messageId: Schema.String,
	previewUrl: Schema.NullOr(Schema.String),
	sentAtIso: Schema.String
})
export type DevMagicLinkPreview = typeof DevMagicLinkPreviewSchema.Type

const AuthErrorBodySchema = Schema.Struct({
	code: Schema.optional(Schema.String),
	message: Schema.optional(Schema.String),
	error: Schema.optional(Schema.String)
})

const AuthUserEnvelopeSchema = Schema.Struct({
	user: AuthSessionUserSchema
})

const MagicLinkResponseSchema = Schema.Struct({
	status: Schema.optional(Schema.Boolean)
})

const SocialSignInResponseSchema = Schema.Struct({
	url: Schema.optional(Schema.String),
	redirect: Schema.optional(Schema.Boolean)
})

const SignOutResponseSchema = Schema.Struct({
	success: Schema.optional(Schema.Boolean)
})

const UpdateUserResponseSchema = Schema.Struct({
	status: Schema.optional(Schema.Boolean)
})

export const AvatarImageContentTypeSchema = Schema.Literals([
	"image/png",
	"image/jpeg",
	"image/webp"
])
export type AvatarImageContentType = typeof AvatarImageContentTypeSchema.Type

const AvatarUploadResponseSchema = Schema.Struct({
	avatarUrl: Schema.String,
	contentType: AvatarImageContentTypeSchema,
	byteLength: Schema.Number
})

const AvatarDeleteResponseSchema = Schema.Struct({
	avatarUrl: Schema.Null
})

const SignInEmailRequestSchema = Schema.Struct({
	email: Schema.String,
	password: Schema.String,
	rememberMe: Schema.optional(Schema.Boolean)
})

const SignUpEmailRequestSchema = Schema.Struct({
	name: Schema.String,
	email: Schema.String,
	password: Schema.String,
	gradeOrTrack: Schema.optional(Schema.String),
	schoolName: Schema.optional(Schema.String),
	targetSchoolName: Schema.optional(Schema.String),
	onboardingCompleted: Schema.optional(Schema.Boolean)
})

const MagicLinkRequestSchema = Schema.Struct({
	email: Schema.String,
	name: Schema.optional(Schema.String),
	callbackURL: Schema.String,
	newUserCallbackURL: Schema.String
})

const SocialSignInRequestSchema = Schema.Struct({
	provider: Schema.Literal("google"),
	callbackURL: Schema.String,
	newUserCallbackURL: Schema.String,
	disableRedirect: Schema.Boolean
})

const UpdateUserRequestSchema = Schema.Struct({
	name: Schema.optional(Schema.String),
	image: Schema.optional(Schema.NullOr(Schema.String)),
	gradeOrTrack: Schema.optional(Schema.String),
	schoolName: Schema.optional(Schema.String),
	targetSchoolName: Schema.optional(Schema.String),
	focusSubjectsJson: Schema.optional(Schema.Array(Schema.String)),
	onboardingCompleted: Schema.optional(Schema.Boolean)
})

const EmptyObjectSchema = Schema.Struct({})

const encodeSignInEmail = Schema.encodeSync(
	Schema.fromJsonString(SignInEmailRequestSchema)
)
const encodeSignUpEmail = Schema.encodeSync(
	Schema.fromJsonString(SignUpEmailRequestSchema)
)
const encodeMagicLinkRequest = Schema.encodeSync(
	Schema.fromJsonString(MagicLinkRequestSchema)
)
const encodeSocialSignInRequest = Schema.encodeSync(
	Schema.fromJsonString(SocialSignInRequestSchema)
)
const encodeUpdateUserRequest = Schema.encodeSync(
	Schema.fromJsonString(UpdateUserRequestSchema)
)
const encodeEmptyObject = Schema.encodeSync(
	Schema.fromJsonString(EmptyObjectSchema)
)

const decodeAuthErrorBody = Schema.decodeUnknownOption(
	Schema.fromJsonString(AuthErrorBodySchema)
)
const decodeSessionPayload = Schema.decodeUnknownEffect(
	Schema.fromJsonString(Schema.NullOr(AuthSessionPayloadSchema))
)
const decodeAuthCapabilities = Schema.decodeUnknownEffect(
	Schema.fromJsonString(AuthCapabilitiesSchema)
)
const decodeAuthUserEnvelope = Schema.decodeUnknownEffect(
	Schema.fromJsonString(AuthUserEnvelopeSchema)
)
const decodeMagicLinkResponse = Schema.decodeUnknownEffect(
	Schema.fromJsonString(MagicLinkResponseSchema)
)
const decodeDevMagicLinkPreview = Schema.decodeUnknownEffect(
	Schema.fromJsonString(DevMagicLinkPreviewSchema)
)
const decodeSocialSignInResponse = Schema.decodeUnknownEffect(
	Schema.fromJsonString(SocialSignInResponseSchema)
)
const decodeUpdateUserResponse = Schema.decodeUnknownEffect(
	Schema.fromJsonString(UpdateUserResponseSchema)
)
const decodeSignOutResponse = Schema.decodeUnknownEffect(
	Schema.fromJsonString(SignOutResponseSchema)
)
const decodeAvatarUploadResponse = Schema.decodeUnknownEffect(
	Schema.fromJsonString(AvatarUploadResponseSchema)
)
const decodeAvatarDeleteResponse = Schema.decodeUnknownEffect(
	Schema.fromJsonString(AvatarDeleteResponseSchema)
)

export interface AuthApiClientOptions {
	readonly baseUrl?: string | undefined
	readonly fetchImpl?: typeof fetch | undefined
}

export interface EmailSignInInput {
	readonly email: string
	readonly password: string
	readonly rememberMe?: boolean | undefined
}

export interface EmailSignUpInput {
	readonly name: string
	readonly email: string
	readonly password: string
	readonly gradeOrTrack?: string | undefined
	readonly schoolName?: string | undefined
	readonly targetSchoolName?: string | undefined
	readonly onboardingCompleted?: boolean | undefined
}

export interface MagicLinkSignInInput {
	readonly email: string
	readonly name?: string | undefined
	readonly callbackURL?: string | undefined
	readonly newUserCallbackURL?: string | undefined
}

export interface MagicLinkDispatchStatus {
	readonly status: boolean
}

export interface GoogleSignInInput {
	readonly callbackURL?: string | undefined
	readonly newUserCallbackURL?: string | undefined
}

export interface GoogleSignInRedirectResult {
	readonly url: string
	readonly redirect: boolean
}

export interface UpdateUserProfileInput {
	readonly name?: string | undefined
	readonly image?: string | null | undefined
	readonly gradeOrTrack?: string | undefined
	readonly schoolName?: string | undefined
	readonly targetSchoolName?: string | undefined
	readonly focusSubjectsJson?: ReadonlyArray<string> | undefined
	readonly onboardingCompleted?: boolean | undefined
}

export interface UpdateUserProfileResult {
	readonly status: boolean
}

export interface UploadUserAvatarInput {
	readonly bytes: Uint8Array
	readonly contentType: AvatarImageContentType
}

export interface UploadUserAvatarResult {
	readonly avatarUrl: string
	readonly contentType: AvatarImageContentType
	readonly byteLength: number
}

export interface RemoveUserAvatarResult {
	readonly avatarUrl: null
}

export interface SignOutResult {
	readonly success: boolean
}

export const getDefaultAuthServerBaseUrl = getDefaultRpcServerBaseUrl

export const resolveAuthEndpoint = (
	path: string,
	options?: AuthApiClientOptions | undefined,
	envServerUrl?: string | undefined
): string => {
	const base =
		options?.baseUrl !== undefined
			? options.baseUrl.trim().replace(/\/+$/, "")
			: getDefaultAuthServerBaseUrl(envServerUrl)
	if (base.length > 0) {
		return `${base}${path}`
	}
	return path
}

export const resolveAvatarDisplayUrl = (
	rawUrl: string | null | undefined,
	options?: AuthApiClientOptions | undefined,
	envServerUrl?: string | undefined
): string | undefined => {
	const normalized = normalizeOptionalAvatarUrl(rawUrl)
	if (normalized === undefined) {
		return undefined
	}
	if (normalized.startsWith("/api/avatars/")) {
		return resolveAuthEndpoint(normalized, options, envServerUrl)
	}
	return normalized
}

interface AuthRequestInit {
	readonly method?: string | undefined
	readonly headers?: HeadersInit | undefined
	readonly body?: string | Uint8Array | undefined
}

interface AuthHttpResponse {
	readonly status: number
	readonly ok: boolean
	readonly raw: HttpClientResponse.HttpClientResponse
}

const buildAuthHttpRequest = (
	endpoint: string,
	init: AuthRequestInit
): HttpClientRequest.HttpClientRequest => {
	const method = (init.method ?? "GET").toUpperCase()
	const headers: Record<string, string> = {}
	if (init.headers instanceof Headers) {
		init.headers.forEach((value, key) => {
			headers[key] = value
		})
	} else if (Array.isArray(init.headers)) {
		for (const [key, value] of init.headers) {
			headers[key] = value
		}
	} else if (init.headers !== undefined) {
		for (const [key, value] of Object.entries(init.headers)) {
			if (value !== undefined) {
				headers[key] = String(value)
			}
		}
	}
	const body =
		typeof init.body === "string"
			? HttpBody.raw(init.body, {
					contentType:
						headers["content-type"] ??
						headers["Content-Type"] ??
						"application/json"
				})
			: init.body instanceof Uint8Array
				? HttpBody.uint8Array(
						init.body,
						headers["content-type"] ??
							headers["Content-Type"] ??
							"application/octet-stream"
					)
				: undefined
	const baseRequest =
		method === "POST"
			? HttpClientRequest.post(endpoint, { headers })
			: method === "PUT"
				? HttpClientRequest.put(endpoint, { headers })
				: method === "PATCH"
					? HttpClientRequest.patch(endpoint, { headers })
					: method === "DELETE"
						? HttpClientRequest.make("DELETE")(endpoint, { headers })
						: HttpClientRequest.get(endpoint, { headers })
	return body !== undefined
		? HttpClientRequest.setBody(baseRequest, body)
		: baseRequest
}

const executeAuthFetch = (
	path: string,
	init: AuthRequestInit,
	options?: AuthApiClientOptions | undefined
): Effect.Effect<AuthHttpResponse, AuthApiError> =>
	Effect.gen(function* () {
		const customFetch = options?.fetchImpl
		if (customFetch === undefined && !isBrowserFetchAvailable()) {
			return yield* new AuthApiError({
				status: 0,
				code: "FETCH_UNAVAILABLE",
				message: "Browser fetch API is unavailable."
			})
		}
		const endpoint = resolveAuthEndpoint(path, options)
		const httpClient = makeFetchHttpClient(customFetch)
		const request = buildAuthHttpRequest(endpoint, init)
		const raw = yield* httpClient.execute(request).pipe(
			Effect.provideService(FetchHttpClient.RequestInit, {
				credentials: "include"
			}),
			Effect.mapError(
				(cause) =>
					new AuthApiError({
						status: 0,
						code: "NETWORK_ERROR",
						message: `Unable to reach authentication server: ${String(cause)}`
					})
			)
		)
		return {
			status: raw.status,
			ok: raw.status >= 200 && raw.status < 300,
			raw
		}
	})

const readResponseText = (
	response: AuthHttpResponse
): Effect.Effect<string, AuthApiError> =>
	response.raw.text.pipe(
		Effect.mapError(
			(cause) =>
				new AuthApiError({
					status: response.status,
					code: "RESPONSE_READ_ERROR",
					message: `Failed to read authentication response: ${String(cause)}`
				})
		)
	)

const failWithHttpError = (
	status: number,
	rawText: string
): Effect.Effect<never, AuthApiError> => {
	const parsedOpt = decodeAuthErrorBody(rawText)
	if (Option.isSome(parsedOpt)) {
		const body = parsedOpt.value
		const code = body.code ?? `HTTP_${String(status)}`
		const message =
			body.message ??
			body.error ??
			`Authentication request failed with status ${String(status)}`
		return Effect.fail(new AuthApiError({ status, code, message }))
	}
	return Effect.fail(
		new AuthApiError({
			status,
			code: `HTTP_${String(status)}`,
			message:
				rawText.trim().length > 0
					? rawText.trim()
					: `Authentication request failed with status ${String(status)}`
		})
	)
}

const mapDecodeError = (
	status: number,
	endpoint: string,
	cause: unknown
): AuthApiError =>
	new AuthApiError({
		status,
		code: "INVALID_RESPONSE_PAYLOAD",
		message: `Unexpected payload from ${endpoint}: ${String(cause)}`
	})

export const AuthApiClient = {
	getSession: Effect.fn("AuthApiClient.getSession")(function*(
		options?: AuthApiClientOptions | undefined
	) {
		const response = yield* executeAuthFetch(
			"/api/auth/get-session",
			{
				method: "GET",
				headers: { accept: "application/json" }
			},
			options
		)
		const rawText = yield* readResponseText(response)
		if (response.status === 401) {
			return Option.none<AuthSessionPayload>()
		}
		if (!response.ok) {
			return yield* failWithHttpError(response.status, rawText)
		}
		const trimmed = rawText.trim()
		if (trimmed.length === 0 || trimmed === "null") {
			return Option.none<AuthSessionPayload>()
		}
		const decoded = yield* decodeSessionPayload(trimmed).pipe(
			Effect.mapError((cause) =>
				mapDecodeError(response.status, "/api/auth/get-session", cause)
			)
		)
		return Option.fromNullishOr(decoded)
	}),

	getAuthCapabilities: Effect.fn("AuthApiClient.getAuthCapabilities")(function*(
		options?: AuthApiClientOptions | undefined
	) {
		const response = yield* executeAuthFetch(
			"/api/auth/providers",
			{
				method: "GET",
				headers: { accept: "application/json" }
			},
			options
		)
		const rawText = yield* readResponseText(response)
		if (!response.ok) {
			return yield* failWithHttpError(response.status, rawText)
		}
		return yield* decodeAuthCapabilities(rawText).pipe(
			Effect.mapError((cause) =>
				mapDecodeError(response.status, "/api/auth/providers", cause)
			)
		)
	}),

	signInWithEmail: Effect.fn("AuthApiClient.signInWithEmail")(function*(
		input: EmailSignInInput,
		options?: AuthApiClientOptions | undefined
	) {
		const baseBody = {
			email: input.email.trim(),
			password: input.password
		}
		const body = encodeSignInEmail(
			input.rememberMe !== undefined
				? { ...baseBody, rememberMe: input.rememberMe }
				: baseBody
		)
		const response = yield* executeAuthFetch(
			"/api/auth/sign-in/email",
			{
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body
			},
			options
		)
		const rawText = yield* readResponseText(response)
		if (!response.ok) {
			return yield* failWithHttpError(response.status, rawText)
		}
		const envelope = yield* decodeAuthUserEnvelope(rawText).pipe(
			Effect.mapError((cause) =>
				mapDecodeError(response.status, "/api/auth/sign-in/email", cause)
			)
		)
		return envelope.user
	}),

	signUpWithEmail: Effect.fn("AuthApiClient.signUpWithEmail")(function*(
		input: EmailSignUpInput,
		options?: AuthApiClientOptions | undefined
	) {
		const payload: typeof SignUpEmailRequestSchema.Type = {
			name: input.name.trim(),
			email: input.email.trim(),
			password: input.password,
			gradeOrTrack: input.gradeOrTrack,
			schoolName: input.schoolName,
			targetSchoolName: input.targetSchoolName,
			onboardingCompleted: input.onboardingCompleted
		}
		const response = yield* executeAuthFetch(
			"/api/auth/sign-up/email",
			{
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: encodeSignUpEmail(payload)
			},
			options
		)
		const rawText = yield* readResponseText(response)
		if (!response.ok) {
			return yield* failWithHttpError(response.status, rawText)
		}
		const envelope = yield* decodeAuthUserEnvelope(rawText).pipe(
			Effect.mapError((cause) =>
				mapDecodeError(response.status, "/api/auth/sign-up/email", cause)
			)
		)
		return envelope.user
	}),

	requestMagicLink: Effect.fn("AuthApiClient.requestMagicLink")(function*(
		input: MagicLinkSignInInput,
		options?: AuthApiClientOptions | undefined
	): Effect.fn.Return<MagicLinkDispatchStatus, AuthApiError> {
		const payload: typeof MagicLinkRequestSchema.Type = {
			email: input.email.trim(),
			name: input.name?.trim(),
			callbackURL: input.callbackURL ?? "/",
			newUserCallbackURL: input.newUserCallbackURL ?? "/onboarding"
		}
		const response = yield* executeAuthFetch(
			"/api/auth/sign-in/magic-link",
			{
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: encodeMagicLinkRequest(payload)
			},
			options
		)
		const rawText = yield* readResponseText(response)
		if (!response.ok) {
			return yield* failWithHttpError(response.status, rawText)
		}
		const decoded = yield* decodeMagicLinkResponse(rawText).pipe(
			Effect.mapError((cause) =>
				mapDecodeError(response.status, "/api/auth/sign-in/magic-link", cause)
			)
		)
		return { status: decoded.status ?? true }
	}),

	getDevMagicLinkPreview: Effect.fn("AuthApiClient.getDevMagicLinkPreview")(
		function*(email: string, options?: AuthApiClientOptions | undefined) {
			const encodedEmail = encodeURIComponent(email.trim())
			const response = yield* executeAuthFetch(
				`/api/auth/dev/magic-link-preview?email=${encodedEmail}`,
				{
					method: "GET",
					headers: { accept: "application/json" }
				},
				options
			)
			const rawText = yield* readResponseText(response)
			if (response.status === 404) {
				return Option.none<DevMagicLinkPreview>()
			}
			if (!response.ok) {
				return yield* failWithHttpError(response.status, rawText)
			}
			const preview = yield* decodeDevMagicLinkPreview(rawText).pipe(
				Effect.mapError((cause) =>
					mapDecodeError(
						response.status,
						"/api/auth/dev/magic-link-preview",
						cause
					)
				)
			)
			return Option.some(preview)
		}
	),

	signInWithGoogle: Effect.fn("AuthApiClient.signInWithGoogle")(function*(
		input: GoogleSignInInput = {},
		options?: AuthApiClientOptions | undefined
	): Effect.fn.Return<GoogleSignInRedirectResult, AuthApiError> {
		const body = encodeSocialSignInRequest({
			provider: "google",
			callbackURL: input.callbackURL ?? "/",
			newUserCallbackURL: input.newUserCallbackURL ?? "/onboarding",
			disableRedirect: true
		})
		const response = yield* executeAuthFetch(
			"/api/auth/sign-in/social",
			{
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body
			},
			options
		)
		const rawText = yield* readResponseText(response)
		if (!response.ok) {
			return yield* failWithHttpError(response.status, rawText)
		}
		const decoded = yield* decodeSocialSignInResponse(rawText).pipe(
			Effect.mapError((cause) =>
				mapDecodeError(response.status, "/api/auth/sign-in/social", cause)
			)
		)
		if (decoded.url === undefined || decoded.url.length === 0) {
			return yield* new AuthApiError({
				status: response.status,
				code: "GOOGLE_OAUTH_UNAVAILABLE",
				message: "Google sign-in URL was not returned by the server."
			})
		}
		return {
			url: decoded.url,
			redirect: decoded.redirect ?? true
		}
	}),

	updateUserProfile: Effect.fn("AuthApiClient.updateUserProfile")(function*(
		input: UpdateUserProfileInput,
		options?: AuthApiClientOptions | undefined
	): Effect.fn.Return<UpdateUserProfileResult, AuthApiError> {
		const payload: typeof UpdateUserRequestSchema.Type = {
			name: input.name,
			image: input.image,
			gradeOrTrack: input.gradeOrTrack,
			schoolName: input.schoolName,
			targetSchoolName: input.targetSchoolName,
			focusSubjectsJson: input.focusSubjectsJson,
			onboardingCompleted: input.onboardingCompleted
		}
		const response = yield* executeAuthFetch(
			"/api/auth/update-user",
			{
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: encodeUpdateUserRequest(payload)
			},
			options
		)
		const rawText = yield* readResponseText(response)
		if (!response.ok) {
			return yield* failWithHttpError(response.status, rawText)
		}
		const decoded = yield* decodeUpdateUserResponse(rawText).pipe(
			Effect.mapError((cause) =>
				mapDecodeError(response.status, "/api/auth/update-user", cause)
			)
		)
		return { status: decoded.status ?? true }
	}),

	uploadUserAvatar: Effect.fn("AuthApiClient.uploadUserAvatar")(function*(
		input: UploadUserAvatarInput,
		options?: AuthApiClientOptions | undefined
	): Effect.fn.Return<UploadUserAvatarResult, AuthApiError> {
		const response = yield* executeAuthFetch(
			"/api/profile/avatar",
			{
				method: "POST",
				headers: {
					"content-type": input.contentType,
					accept: "application/json"
				},
				body: input.bytes
			},
			options
		)
		const rawText = yield* readResponseText(response)
		if (!response.ok) {
			return yield* failWithHttpError(response.status, rawText)
		}
		const decoded = yield* decodeAvatarUploadResponse(rawText).pipe(
			Effect.mapError((cause) =>
				mapDecodeError(response.status, "/api/profile/avatar", cause)
			)
		)
		const normalizedUrl = normalizeOptionalAvatarUrl(decoded.avatarUrl)
		if (normalizedUrl === undefined) {
			return yield* mapDecodeError(
				response.status,
				"/api/profile/avatar",
				"Invalid avatar URL returned by server."
			)
		}
		return {
			avatarUrl: normalizedUrl,
			contentType: decoded.contentType,
			byteLength: decoded.byteLength
		}
	}),

	removeUserAvatar: Effect.fn("AuthApiClient.removeUserAvatar")(function*(
		options?: AuthApiClientOptions | undefined
	): Effect.fn.Return<RemoveUserAvatarResult, AuthApiError> {
		const response = yield* executeAuthFetch(
			"/api/profile/avatar",
			{
				method: "DELETE",
				headers: {
					accept: "application/json"
				}
			},
			options
		)
		const rawText = yield* readResponseText(response)
		if (!response.ok) {
			return yield* failWithHttpError(response.status, rawText)
		}
		yield* decodeAvatarDeleteResponse(rawText).pipe(
			Effect.mapError((cause) =>
				mapDecodeError(response.status, "/api/profile/avatar", cause)
			)
		)
		return { avatarUrl: null }
	}),

	signOut: Effect.fn("AuthApiClient.signOut")(function*(
		options?: AuthApiClientOptions | undefined
	): Effect.fn.Return<SignOutResult, AuthApiError> {
		const response = yield* executeAuthFetch(
			"/api/auth/sign-out",
			{
				method: "POST",
				headers: {
					"content-type": "application/json",
					accept: "application/json"
				},
				body: encodeEmptyObject({})
			},
			options
		)
		const rawText = yield* readResponseText(response)
		if (!response.ok) {
			return yield* failWithHttpError(response.status, rawText)
		}
		const decoded = yield* decodeSignOutResponse(rawText).pipe(
			Effect.mapError((cause) =>
				mapDecodeError(response.status, "/api/auth/sign-out", cause)
			)
		)
		return { success: decoded.success ?? true }
	})
} as const
