import {
	AhademyBrandMark,
	Badge,
	Button,
	Field,
	Input,
	PasswordInput
} from "@ahademy/ui"
import { useAtom } from "@effect/atom-react"
import { useForm } from "@tanstack/react-form"
import { Effect, Option } from "effect"
import { Atom } from "effect/reactivity"
import { ExternalLink, Mail, Moon, Sun } from "lucide-react"
import { useEffect, useMemo, useRef } from "react"
import { type AhademyLocale, type I18nMessages, useI18n } from "../../i18n"
import {
	AuthApiClient,
	type AuthApiClientOptions,
	AuthApiError,
	type AuthCapabilities,
	type AuthSessionUser
} from "../../shared/auth-client"
import type { AhademyTheme } from "./UserSettingsScreen"

export type AuthLoginMode = "signin" | "signup" | "magic_link"

import {
	buildOnboardingRedirectPath,
	sanitizeInternalRedirectPath,
	sanitizePostAuthRedirectPath
} from "./redirect"

export { sanitizeInternalRedirectPath }

interface AuthUiState {
	readonly mode: AuthLoginMode
	readonly urlErrorCode: string | null
	readonly formErrorMessage: string | null
	readonly magicLinkSentMessage: string | null
	readonly capabilities: AuthCapabilities | null
	readonly sentMagicLinkEmail: string | null
	readonly devPreviewUrl: string | null
	readonly googleNotice: string | null
	readonly isMagicLinkSending: boolean
	readonly isGoogleSigningIn: boolean
}

const createInitialAuthUiState = (
	initialMode: AuthLoginMode
): AuthUiState => {
	let initialErrorCode: string | null = null
	if (globalThis.window !== undefined) {
		const searchParams = new URLSearchParams(globalThis.window.location.search)
		const urlError = searchParams.get("error")
		if (urlError !== null && urlError.trim().length > 0) {
			initialErrorCode = urlError.trim()
		}
	}
	return {
		mode: initialMode,
		urlErrorCode: initialErrorCode,
		formErrorMessage: null,
		magicLinkSentMessage: null,
		capabilities: null,
		sentMagicLinkEmail: null,
		devPreviewUrl: null,
		googleNotice: null,
		isMagicLinkSending: false,
		isGoogleSigningIn: false
	}
}

const isSafeHttpUrl = (rawUrl: string): boolean => {
	const parsed = URL.parse(rawUrl)
	return (
		parsed !== null &&
		(parsed.protocol === "http:" || parsed.protocol === "https:") &&
		parsed.origin !== "null"
	)
}

function formatAuthApiErrorMessage(
	error: AuthApiError,
	messages: I18nMessages["auth"]
): string {
	const codeUpper = error.code.toUpperCase()
	const msgLower = error.message.toLowerCase()
	if (
		codeUpper.includes("DISPOSABLE") ||
		msgLower.includes("disposable") ||
		msgLower.includes("temporary") ||
		msgLower.includes("burner")
	) {
		return messages.errorDisposableEmail
	}
	if (
		codeUpper === "INVALID_EMAIL_OR_PASSWORD" ||
		codeUpper === "INVALID_CREDENTIALS" ||
		error.status === 401
	) {
		return messages.errorInvalidCredentials
	}
	if (codeUpper.includes("USER_ALREADY_EXISTS")) {
		return messages.errorUserExists
	}
	if (
		codeUpper.includes("INVALID_TOKEN") ||
		codeUpper.includes("EXPIRED_TOKEN") ||
		codeUpper.includes("TOKEN_EXPIRED")
	) {
		return messages.errorInvalidToken
	}
	if (codeUpper === "NETWORK_ERROR" || error.status === 0) {
		return messages.errorNetwork
	}
	const trimmedMessage = error.message.trim()
	if (
		trimmedMessage.length === 0 ||
		trimmedMessage.startsWith("{") ||
		trimmedMessage.startsWith("<")
	) {
		return messages.errorGeneric
	}
	return trimmedMessage
}

function validateEmailAddress(
	rawEmail: string,
	locale: AhademyLocale
): string | undefined {
	const trimmed = rawEmail.trim().toLowerCase()
	if (trimmed.length === 0) {
		return locale === "en"
			? "Email address is required."
			: "Vui lòng nhập địa chỉ email."
	}
	if (!trimmed.includes("@") || trimmed.length < 5) {
		return locale === "en"
			? "Please enter a valid email address."
			: "Vui lòng nhập địa chỉ email hợp lệ."
	}
	return undefined
}

function validatePasswordField(
	rawPassword: string,
	mode: AuthLoginMode,
	locale: AhademyLocale
): string | undefined {
	if (mode === "magic_link") {
		return undefined
	}
	if (rawPassword.trim().length === 0) {
		return locale === "en"
			? "Password is required."
			: "Vui lòng nhập mật khẩu."
	}
	if (rawPassword.trim().length < 8) {
		return locale === "en"
			? "Password must be at least 8 characters."
			: "Mật khẩu cần tối thiểu 8 ký tự."
	}
	return undefined
}

function validateDisplayNameField(
	rawName: string,
	mode: AuthLoginMode,
	locale: AhademyLocale
): string | undefined {
	if (mode !== "signup") {
		return undefined
	}
	if (rawName.trim().length < 2) {
		return locale === "en"
			? "Please enter your full name."
			: "Vui lòng nhập họ và tên của bạn."
	}
	return undefined
}

function GoogleMarkIcon() {
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			className="size-4 shrink-0"
		>
			<path
				fill="#4285F4"
				d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
			/>
			<path
				fill="#34A853"
				d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
			/>
			<path
				fill="#FBBC05"
				d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.62H1.29a11.99 11.99 0 0 0 0 10.76l3.98-3.09Z"
			/>
			<path
				fill="#EA4335"
				d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
			/>
		</svg>
	)
}

function MagicWandLinkIcon() {
	return <Mail aria-hidden="true" className="size-4 shrink-0 text-current" />
}

function extractFailureError(
	reasons: ReadonlyArray<{ readonly _tag: string; readonly error?: AuthApiError }>
): AuthApiError | undefined {
	const failureOpt = reasons.find((reason) => reason._tag === "Fail")
	return failureOpt !== undefined && failureOpt._tag === "Fail"
		? failureOpt.error
		: undefined
}

function resolveDisplayedFormError(
	formErrorMessage: string | null,
	urlErrorCode: string | null,
	messages: I18nMessages["auth"]
): string | null {
	if (formErrorMessage !== null) {
		return formErrorMessage
	}
	if (urlErrorCode === null) {
		return null
	}
	return formatAuthApiErrorMessage(
		new AuthApiError({ code: urlErrorCode, message: "", status: 400 }),
		messages
	)
}

function validateAuthFormValues(
	value: {
		readonly displayName: string
		readonly email: string
		readonly password: string
	},
	mode: AuthLoginMode,
	locale: AhademyLocale
): string | undefined {
	const cleanEmail = value.email.trim().toLowerCase()
	return (
		validateEmailAddress(cleanEmail, locale) ??
		validateDisplayNameField(value.displayName, mode, locale) ??
		validatePasswordField(value.password, mode, locale)
	)
}

function isEmailReadyForMagicLink(email: string): boolean {
	return email.includes("@") && email.length >= 5
}

function resolveSignInDisplayName(
	sessionUser: AuthSessionUser,
	rawDisplayName: string,
	cleanEmail: string,
	locale: AhademyLocale
): string {
	const existingName = sessionUser.name
	if (
		existingName !== undefined &&
		existingName !== null &&
		existingName.trim().length > 0
	) {
		return existingName.trim()
	}
	return (
		rawDisplayName.trim() ||
		cleanEmail.split("@")[0]?.replace(/[._-]+/g, " ") ||
		(locale === "en" ? "Ahademy Learner" : "Học viên Ahademy")
	)
}

function resolveFieldError(field: {
	readonly state: {
		readonly meta: {
			readonly isTouched: boolean
			readonly errors: ReadonlyArray<unknown>
		}
	}
}): string | undefined {
	return field.state.meta.isTouched && field.state.meta.errors.length > 0
		? String(field.state.meta.errors[0])
		: undefined
}

function getAuthHeaderTitle(
	mode: AuthLoginMode,
	locale: AhademyLocale
): string {
	if (mode === "signup") {
		return locale === "en"
			? "Create your Student or Teacher Account"
			: "Tạo tài khoản Học sinh hoặc Giáo viên"
	}
	if (mode === "magic_link") {
		return locale === "en"
			? "Sign in with Magic Link"
			: "Đăng nhập nhanh bằng Magic Link"
	}
	return locale === "en" ? "Sign in to Ahademy" : "Đăng nhập vào Ahademy"
}

function getAuthDividerText(
	mode: AuthLoginMode,
	locale: AhademyLocale
): string {
	if (mode === "magic_link") {
		return locale === "en"
			? "Passwordless Email Link"
			: "Liên kết Email không cần mật khẩu"
	}
	return locale === "en" ? "Or with Email & Password" : "Hoặc dùng Email & Mật khẩu"
}

function getAuthSubmitButtonLabel(
	isSubmitting: boolean,
	isMagicLinkSending: boolean,
	mode: AuthLoginMode,
	submittingLabel: string,
	locale: AhademyLocale
): string {
	if (isSubmitting || isMagicLinkSending) {
		return submittingLabel
	}
	if (mode === "signup") {
		return locale === "en"
			? "Create Account & Choose Role →"
			: "Tạo tài khoản & Chọn vai trò →"
	}
	if (mode === "magic_link") {
		return locale === "en"
			? "Send Magic Sign-In Link →"
			: "Gửi liên kết đăng nhập (Magic Link) →"
	}
	return locale === "en" ? "Sign In to Ahademy →" : "Đăng nhập vào Ahademy →"
}

function resolveGoogleRedirectTarget(targetUrl: string): string | null {
	const trimmed = targetUrl.trim()
	const isSafeRelativeRedirect =
		trimmed.startsWith("/") && sanitizeInternalRedirectPath(trimmed) === trimmed
	return isSafeHttpUrl(trimmed) || isSafeRelativeRedirect ? trimmed : null
}

function isUnconfiguredGoogleAuthError(
	authError: AuthApiError | undefined
): boolean {
	if (authError === undefined) {
		return false
	}
	return (
		(authError.status === 400 || authError.status === 404) &&
		/provider|google|config|not found|not supported/i.test(
			`${authError.code ?? ""} ${authError.message}`
		)
	)
}

async function requestMagicLinkWithPreview(input: {
	readonly cleanEmail: string
	readonly displayNameRaw: string
	readonly redirectTarget: string | undefined
	readonly capabilities: AuthCapabilities | null
	readonly authClientOptions: AuthApiClientOptions | undefined
	readonly authMessages: I18nMessages["auth"]
}): Promise<
	| {
			readonly ok: true
			readonly magicLinkSentMessage: string
			readonly sentMagicLinkEmail: string
			readonly devPreviewUrl: string | null
	  }
	| { readonly ok: false; readonly errorMessage: string }
> {
	const derivedName =
		input.displayNameRaw.trim().length > 0
			? input.displayNameRaw.trim()
			: undefined
	const webOrigin =
		globalThis.window !== undefined ? globalThis.window.location.origin : ""
	const callbackURL = `${webOrigin}${sanitizePostAuthRedirectPath(input.redirectTarget)}`
	const newUserCallbackURL = `${webOrigin}${buildOnboardingRedirectPath(input.redirectTarget)}`
	const sendExit = await Effect.runPromiseExit(
		AuthApiClient.requestMagicLink(
			{
				email: input.cleanEmail,
				name: derivedName,
				callbackURL,
				newUserCallbackURL
			},
			input.authClientOptions
		)
	)
	if (sendExit._tag === "Failure") {
		const authError = extractFailureError(sendExit.cause.reasons)
		return {
			ok: false,
			errorMessage:
				authError !== undefined
					? formatAuthApiErrorMessage(authError, input.authMessages)
					: input.authMessages.errorGeneric
		}
	}

	let nextDevPreviewUrl: string | null = null
	if (input.capabilities?.devMailPreview !== false) {
		const previewOpt = await Effect.runPromise(
			AuthApiClient.getDevMagicLinkPreview(
				input.cleanEmail,
				input.authClientOptions
			).pipe(Effect.option)
		)
		if (Option.isSome(previewOpt) && Option.isSome(previewOpt.value)) {
			const candidateUrl = previewOpt.value.value.previewUrl
			if (candidateUrl !== null && isSafeHttpUrl(candidateUrl.trim())) {
				nextDevPreviewUrl = candidateUrl.trim()
			}
		}
	}

	return {
		ok: true,
		magicLinkSentMessage: input.authMessages.magicLinkCheckInboxBodyFormat(
			input.cleanEmail
		),
		sentMagicLinkEmail: input.cleanEmail,
		devPreviewUrl: nextDevPreviewUrl
	}
}

async function performEmailAuthRequest(input: {
	readonly mode: "signin" | "signup"
	readonly displayName: string
	readonly cleanEmail: string
	readonly password: string
	readonly locale: AhademyLocale
	readonly authClientOptions: AuthApiClientOptions | undefined
	readonly authMessages: I18nMessages["auth"]
}): Promise<
	| {
			readonly ok: true
			readonly email: string
			readonly displayName: string
			readonly isNewUser: boolean
			readonly sessionUser: AuthSessionUser
	  }
	| { readonly ok: false; readonly errorMessage: string }
> {
	const authEffect =
		input.mode === "signup"
			? AuthApiClient.signUpWithEmail(
					{
						name: input.displayName.trim(),
						email: input.cleanEmail,
						password: input.password,
						onboardingCompleted: false
					},
					input.authClientOptions
				)
			: AuthApiClient.signInWithEmail(
					{
						email: input.cleanEmail,
						password: input.password,
						rememberMe: true
					},
					input.authClientOptions
				)
	const exit = await Effect.runPromiseExit(authEffect)
	if (exit._tag === "Failure") {
		const authError = extractFailureError(exit.cause.reasons)
		return {
			ok: false,
			errorMessage:
				authError !== undefined
					? formatAuthApiErrorMessage(authError, input.authMessages)
					: input.authMessages.errorGeneric
		}
	}
	const sessionUser = exit.value
	return {
		ok: true,
		email: sessionUser.email,
		displayName: resolveSignInDisplayName(
			sessionUser,
			input.displayName,
			input.cleanEmail,
			input.locale
		),
		isNewUser:
			input.mode === "signup" || sessionUser.onboardingCompleted !== true,
		sessionUser
	}
}

async function requestGoogleAuthRedirect(input: {
	readonly redirectTarget: string | undefined
	readonly authClientOptions: AuthApiClientOptions | undefined
	readonly authMessages: I18nMessages["auth"]
}): Promise<
	| { readonly kind: "redirect"; readonly url: string | null }
	| { readonly kind: "unconfigured" }
	| { readonly kind: "error"; readonly message: string }
> {
	const exit = await Effect.runPromiseExit(
		AuthApiClient.signInWithGoogle(
			{
				callbackURL: sanitizePostAuthRedirectPath(input.redirectTarget),
				newUserCallbackURL: buildOnboardingRedirectPath(input.redirectTarget)
			},
			input.authClientOptions
		)
	)
	if (exit._tag === "Failure") {
		const authError = extractFailureError(exit.cause.reasons)
		if (isUnconfiguredGoogleAuthError(authError)) {
			return { kind: "unconfigured" }
		}
		return {
			kind: "error",
			message:
				authError !== undefined
					? formatAuthApiErrorMessage(authError, input.authMessages)
					: input.authMessages.errorGeneric
		}
	}
	return {
		kind: "redirect",
		url: resolveGoogleRedirectTarget(exit.value.url)
	}
}

function StemAtelierIllustration({ locale }: { readonly locale: AhademyLocale }) {
	return (
		<div
			data-slot="auth-login-illustration-canvas"
			className="relative mx-auto aspect-[4/3] w-full max-w-md overflow-hidden lg:max-w-[30rem] xl:max-w-[34rem]"
		>
			<img
				src="/illustrations/auth-stem-atelier.webp"
				alt={
					locale === "en"
						? "Hand-painted study desk with open geometry notebook, brass drafting compass, books, and glass prism"
						: "Bàn học STEM vẽ màu bột với vở hình học mở, compa đồng, sách giáo khoa và lăng kính tán sắc"
				}
				data-slot="auth-login-illustration-img"
				className="size-full object-cover opacity-100 transition-opacity duration-300 dark:opacity-0"
			/>
			<img
				src="/illustrations/auth-stem-atelier-dark.webp"
				alt=""
				aria-hidden="true"
				data-slot="auth-login-illustration-dark-img"
				className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-300 dark:opacity-100"
			/>
			<div
				aria-hidden="true"
				data-slot="auth-login-illustration-edge-feather"
				className="pointer-events-none absolute inset-0"
			>
				<div className="absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-paper-warm via-paper-warm/45 to-transparent" />
				<div className="absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-paper-warm via-paper-warm/45 to-transparent" />
				<div className="absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-paper-warm via-paper-warm/45 to-transparent" />
				<div className="absolute inset-y-0 right-0 w-7 bg-gradient-to-l from-paper-warm via-paper-warm/45 to-transparent" />
			</div>
		</div>
	)
}

function AuthIllustrationPanel({ locale }: { readonly locale: AhademyLocale }) {
	return (
		<aside
			aria-label={
				locale === "en"
					? "Ahademy STEM methodology overview"
					: "Giới thiệu phương pháp tư duy ngược Ahademy"
			}
			data-slot="auth-login-illustration-panel"
			className="order-2 hidden flex-col justify-between border-t border-border/80 bg-paper-warm p-6 sm:p-10 lg:order-1 lg:flex lg:min-h-dvh lg:border-t-0 lg:border-r lg:p-12"
		>
			<div className="flex items-center gap-2.5">
				<AhademyBrandMark size="lg" />
				<div>
					<p className="font-serif text-xl font-bold tracking-tight text-foreground">
						Ahademy
					</p>
					<p className="text-[11px] font-medium text-muted-foreground">
						{locale === "en"
							? "Backward-Chaining K-12 STEM Platform"
							: "Nền tảng Rèn tư duy ngược STEM K-12"}
					</p>
				</div>
			</div>

			<div className="my-8 space-y-6 lg:my-auto">
				<div className="max-w-lg space-y-2.5">
					<h2 className="font-serif text-2xl font-bold leading-snug tracking-tight text-foreground sm:text-3xl">
						{locale === "en"
							? "Start from the question to find the right formula."
							: "Bắt đầu từ câu hỏi để tìm ra công thức cần dùng."}
					</h2>
					<p className="text-sm leading-relaxed text-muted-foreground">
						{locale === "en"
							? "Master Math, Physics, Chemistry, Biology, and Informatics from Grade 4 through the National High School Graduation Exam."
							: "Rèn luyện Toán, Vật lí, Hóa học, Sinh học và Tin học từ Tiểu học, THCS đến kỳ thi Tốt nghiệp THPT."}
					</p>
				</div>

				<StemAtelierIllustration locale={locale} />
			</div>

			<div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4 text-xs text-muted-foreground">
				<span>
					{locale === "en"
						? "10 K-12 Tracks • Primary, Middle & High School"
						: "10 Lộ trình K-12 • Tiểu học, THCS & THPT"}
				</span>
				<span className="font-medium text-muted-foreground">
					{locale === "en"
						? "Zero-ID-Card Educator Verification"
						: "Xác thực Giáo viên không cần CCCD"}
				</span>
			</div>
		</aside>
	)
}

function AuthThemeToggleButton({
	theme,
	isDark,
	navMessages,
	onSelectTheme
}: {
	readonly theme: AhademyTheme | undefined
	readonly isDark: boolean
	readonly navMessages: I18nMessages["nav"]
	readonly onSelectTheme: (nextTheme: AhademyTheme) => void
}) {
	const darkActive = isDark || theme === "dark"
	return (
		<Button
			type="button"
			size="xs"
			variant="outline"
			data-slot="auth-theme-toggle-btn"
			aria-label={navMessages.themeLabel}
			onClick={() => onSelectTheme(darkActive ? "light" : "dark")}
			className="gap-1.5"
		>
			{darkActive ? (
				<Sun className="size-3.5" aria-hidden="true" />
			) : (
				<Moon className="size-3.5" aria-hidden="true" />
			)}
			<span>{darkActive ? navMessages.lightLabel : navMessages.darkLabel}</span>
		</Button>
	)
}

function AuthFormPanelTopBar({
	locale,
	redirectTarget,
	theme,
	isDark,
	navMessages,
	onSelectTheme,
	onCancelToGuest
}: {
	readonly locale: AhademyLocale
	readonly redirectTarget: string | undefined
	readonly theme: AhademyTheme | undefined
	readonly isDark: boolean
	readonly navMessages: I18nMessages["nav"]
	readonly onSelectTheme: ((nextTheme: AhademyTheme) => void) | undefined
	readonly onCancelToGuest: (() => void) | undefined
}) {
	const safeRedirect =
		redirectTarget !== undefined && redirectTarget.length > 0
			? sanitizeInternalRedirectPath(redirectTarget)
			: null
	return (
		<div className="flex flex-wrap items-center justify-between gap-2">
			{onCancelToGuest !== undefined ? (
				<Button
					type="button"
					size="xs"
					variant="secondary"
					data-slot="auth-continue-guest-btn"
					onClick={onCancelToGuest}
				>
					{locale === "en"
						? "← Browse Lessons as Guest"
						: "← Tiếp tục xem Bài học (Khách)"}
				</Button>
			) : (
				<span />
			)}

			<div className="flex items-center gap-2">
				{safeRedirect !== null ? (
					<Badge variant="outline" data-slot="auth-redirect-badge">
						{locale === "en"
							? `Continue to ${safeRedirect}`
							: `Tiếp tục tới ${safeRedirect}`}
					</Badge>
				) : null}
				{onSelectTheme !== undefined ? (
					<AuthThemeToggleButton
						theme={theme}
						isDark={isDark}
						navMessages={navMessages}
						onSelectTheme={onSelectTheme}
					/>
				) : null}
			</div>
		</div>
	)
}

function AuthProviderActions({
	locale,
	mode,
	googleNotice,
	isGoogleSigningIn,
	onGoogleSignIn,
	onToggleMagicLink
}: {
	readonly locale: AhademyLocale
	readonly mode: AuthLoginMode
	readonly googleNotice: string | null
	readonly isGoogleSigningIn: boolean
	readonly onGoogleSignIn: () => void
	readonly onToggleMagicLink: () => void
}) {
	const isMagicLink = mode === "magic_link"
	const magicLinkLabel = isMagicLink
		? locale === "en"
			? "Use Password Instead"
			: "Đăng nhập bằng Mật khẩu"
		: locale === "en"
			? "Sign in with Magic Link"
			: "Đăng nhập bằng Magic Link"
	return (
		<>
			{/* Fast Passwordless & Social Providers (Google + Magic Link) */}
			<div className="grid gap-2.5 sm:grid-cols-2">
				<Button
					type="button"
					size="md"
					variant="secondary"
					disabled={isGoogleSigningIn}
					data-slot="auth-oauth-google-btn"
					className="h-10 w-full justify-center gap-2 text-xs font-semibold"
					onClick={onGoogleSignIn}
				>
					<GoogleMarkIcon />
					<span>
						{locale === "en" ? "Continue with Google" : "Tiếp tục với Google"}
					</span>
				</Button>

				<Button
					type="button"
					size="md"
					variant={isMagicLink ? "default" : "secondary"}
					data-slot="auth-magic-link-quick-btn"
					className="h-10 w-full justify-center gap-2 text-xs font-semibold"
					onClick={onToggleMagicLink}
				>
					<MagicWandLinkIcon />
					<span>{magicLinkLabel}</span>
				</Button>
			</div>

			{googleNotice !== null ? (
				<div
					role="status"
					aria-live="polite"
					data-slot="auth-google-notice"
					className="rounded border border-border bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground"
				>
					{googleNotice}
				</div>
			) : null}
		</>
	)
}

function AuthMagicLinkStatusBox({
	authMessages,
	magicLinkSentMessage,
	devPreviewUrl,
	sentMagicLinkEmail,
	isMagicLinkSending,
	onResend
}: {
	readonly authMessages: I18nMessages["auth"]
	readonly magicLinkSentMessage: string
	readonly devPreviewUrl: string | null
	readonly sentMagicLinkEmail: string | null
	readonly isMagicLinkSending: boolean
	readonly onResend: (email: string) => void
}) {
	return (
		<div
			role="status"
			aria-live="polite"
			data-slot="auth-magic-link-status"
			className="space-y-2.5 rounded border border-primary-border/40 bg-primary/10 px-3.5 py-3 text-xs text-foreground"
		>
			<p className="font-semibold">{authMessages.magicLinkCheckInboxTitle}</p>
			<p className="leading-relaxed text-muted-foreground">
				{magicLinkSentMessage}
			</p>
			{devPreviewUrl !== null ? (
				<div className="space-y-1.5 pt-0.5">
					<a
						href={devPreviewUrl}
						target="_blank"
						rel="noopener noreferrer"
						data-slot="auth-ethereal-preview-link"
						className="inline-flex items-center gap-1.5 rounded border border-primary-border bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-colors hover:opacity-90"
					>
						<span>{authMessages.magicLinkDevPreviewBtn}</span>
						<ExternalLink className="size-3.5" aria-hidden="true" />
					</a>
					<p className="text-[11px] text-muted-foreground">
						{authMessages.magicLinkDevPreviewHint}
					</p>
				</div>
			) : null}
			{sentMagicLinkEmail !== null ? (
				<div className="pt-0.5">
					<Button
						type="button"
						size="xs"
						variant="secondary"
						disabled={isMagicLinkSending}
						data-slot="auth-magic-link-resend-btn"
						onClick={() => onResend(sentMagicLinkEmail)}
					>
						{authMessages.magicLinkResendBtn}
					</Button>
				</div>
			) : null}
		</div>
	)
}

function AuthBottomModeSwitch({
	mode,
	locale,
	onSwitchMode
}: {
	readonly mode: AuthLoginMode
	readonly locale: AhademyLocale
	readonly onSwitchMode: (nextMode: AuthLoginMode) => void
}) {
	const isSignup = mode === "signup"
	return (
		<div
			data-slot="auth-bottom-mode-switch"
			className="pt-2 text-center text-xs text-muted-foreground"
		>
			{isSignup ? (
				<>
					<span>
						{locale === "en"
							? "Already have an account? "
							: "Đã có tài khoản? "}
					</span>
					<button
						type="button"
						data-slot="auth-mode-signin-btn"
						onClick={() => onSwitchMode("signin")}
						className="font-semibold text-accent-ink underline-offset-4 hover:underline"
					>
						{locale === "en" ? "Sign in" : "Đăng nhập ngay"}
					</button>
				</>
			) : (
				<>
					<span>
						{locale === "en"
							? "Don't have an account yet? "
							: "Chưa có tài khoản? "}
					</span>
					<button
						type="button"
						data-slot="auth-mode-signup-btn"
						onClick={() => onSwitchMode("signup")}
						className="font-semibold text-accent-ink underline-offset-4 hover:underline"
					>
						{locale === "en" ? "Create an account" : "Tạo tài khoản mới"}
					</button>
				</>
			)}
		</div>
	)
}

function useAuthLoginForm({
	locale,
	mode,
	authMessages,
	authClientOptions,
	setFormErrorMessage,
	clearAuthNotices,
	dispatchRealMagicLink,
	onSignInSuccess
}: {
	readonly locale: AhademyLocale
	readonly mode: AuthLoginMode
	readonly authMessages: I18nMessages["auth"]
	readonly authClientOptions: AuthApiClientOptions | undefined
	readonly setFormErrorMessage: (nextError: string | null) => void
	readonly clearAuthNotices: () => void
	readonly dispatchRealMagicLink: (
		cleanEmail: string,
		displayNameRaw: string
	) => Promise<void>
	readonly onSignInSuccess: (input: {
		readonly email: string
		readonly displayName: string
		readonly isNewUser: boolean
		readonly sessionUser?: AuthSessionUser | undefined
	}) => void
}) {
	return useForm({
		defaultValues: {
			displayName: "",
			email: "",
			password: ""
		},
		onSubmit: async ({ value }) => {
			const validationErr = validateAuthFormValues(value, mode, locale)
			if (validationErr !== undefined) {
				setFormErrorMessage(validationErr)
				return
			}
			clearAuthNotices()
			const cleanEmail = value.email.trim().toLowerCase()
			if (mode === "magic_link") {
				await dispatchRealMagicLink(cleanEmail, value.displayName)
				return
			}
			const result = await performEmailAuthRequest({
				mode,
				displayName: value.displayName,
				cleanEmail,
				password: value.password,
				locale,
				authClientOptions,
				authMessages
			})
			if (!result.ok) {
				setFormErrorMessage(result.errorMessage)
				return
			}
			onSignInSuccess({
				email: result.email,
				displayName: result.displayName,
				isNewUser: result.isNewUser,
				sessionUser: result.sessionUser
			})
		}
	})
}

type AuthLoginFormApi = ReturnType<typeof useAuthLoginForm>

function AuthFormFields({
	form,
	mode,
	locale
}: {
	readonly form: AuthLoginFormApi
	readonly mode: AuthLoginMode
	readonly locale: AhademyLocale
}) {
	return (
		<>
			{mode === "signup" ? (
				<form.Field
					name="displayName"
					validators={{
						onChange: ({ value }) =>
							validateDisplayNameField(value, mode, locale),
						onBlur: ({ value }) => validateDisplayNameField(value, mode, locale)
					}}
				>
					{(field) => (
						<Field
							label={locale === "en" ? "Full Name" : "Họ và tên"}
							required
							error={resolveFieldError(field)}
						>
							<Input
								id="auth-display-name"
								name={field.name}
								data-slot="auth-display-name-input"
								required
								aria-required="true"
								autoComplete="name"
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.currentTarget.value)}
								placeholder={
									locale === "en"
										? "e.g., Nguyễn Minh Anh…"
										: "Ví dụ: Nguyễn Minh Anh…"
								}
							/>
						</Field>
					)}
				</form.Field>
			) : null}

			<form.Field
				name="email"
				validators={{
					onChange: ({ value }) => validateEmailAddress(value, locale),
					onBlur: ({ value }) => validateEmailAddress(value, locale)
				}}
			>
				{(field) => (
					<Field
						label={
							locale === "en"
								? "Email Address (Personal or School .edu.vn)"
								: "Địa chỉ Email (Cá nhân hoặc Email trường .edu.vn)"
						}
						required
						error={resolveFieldError(field)}
					>
						<Input
							id="auth-email"
							name={field.name}
							type="email"
							data-slot="auth-email-input"
							required
							aria-required="true"
							autoComplete="email"
							spellCheck={false}
							value={field.state.value}
							onBlur={field.handleBlur}
							onChange={(e) => field.handleChange(e.currentTarget.value)}
							placeholder="minh.anh@gmail.com / giao.vien@thpt.edu.vn"
						/>
					</Field>
				)}
			</form.Field>

			{mode !== "magic_link" ? (
				<form.Field
					name="password"
					validators={{
						onChange: ({ value }) => validatePasswordField(value, mode, locale),
						onBlur: ({ value }) => validatePasswordField(value, mode, locale)
					}}
				>
					{(field) => (
						<PasswordInput
							id="auth-password"
							name={field.name}
							data-slot="auth-password-input"
							aria-required="true"
							autoComplete={
								mode === "signup" ? "new-password" : "current-password"
							}
							label={
								locale === "en"
									? "Password (minimum 8 characters)"
									: "Mật khẩu (tối thiểu 8 ký tự)"
							}
							error={resolveFieldError(field)}
							value={field.state.value}
							onBlur={field.handleBlur}
							onValueChange={(nextValue) => field.handleChange(nextValue)}
							placeholder="••••••••"
						/>
					)}
				</form.Field>
			) : (
				<div
					data-slot="auth-magic-link-hint"
					className="rounded border border-border bg-muted/25 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground"
				>
					{locale === "en"
						? "We will email you a sign-in link. No password needed."
						: "Nhập email của bạn, chúng tôi sẽ gửi liên kết để đăng nhập ngay mà không cần mật khẩu."}
				</div>
			)}
		</>
	)
}

function AuthLoginFormCard({
	locale,
	mode,
	authMessages,
	googleNotice,
	isGoogleSigningIn,
	resolvedFormErrorMessage,
	magicLinkSentMessage,
	devPreviewUrl,
	sentMagicLinkEmail,
	isMagicLinkSending,
	form,
	onGoogleSignIn,
	onToggleMagicLink,
	onResendMagicLink,
	onSwitchMode
}: {
	readonly locale: AhademyLocale
	readonly mode: AuthLoginMode
	readonly authMessages: I18nMessages["auth"]
	readonly googleNotice: string | null
	readonly isGoogleSigningIn: boolean
	readonly resolvedFormErrorMessage: string | null
	readonly magicLinkSentMessage: string | null
	readonly devPreviewUrl: string | null
	readonly sentMagicLinkEmail: string | null
	readonly isMagicLinkSending: boolean
	readonly form: AuthLoginFormApi
	readonly onGoogleSignIn: () => void
	readonly onToggleMagicLink: () => void
	readonly onResendMagicLink: (email: string) => void
	readonly onSwitchMode: (nextMode: AuthLoginMode) => void
}) {
	return (
		<div className="mx-auto my-8 w-full max-w-[420px] space-y-6">
			<div className="flex items-center gap-2 lg:hidden">
				<AhademyBrandMark size="md" />
				<span className="font-serif text-lg font-bold tracking-tight text-foreground">
					Ahademy
				</span>
			</div>
			<header className="space-y-2">
				<h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
					{getAuthHeaderTitle(mode, locale)}
				</h1>
				<p className="text-sm leading-relaxed text-muted-foreground">
					{locale === "en"
						? "Sign in to take timed THPT Mock Exams, save your K-12 school and grade track, join Community Q&A, or verify Educator credentials."
						: "Đăng nhập để tham gia phòng Thi thử Tốt nghiệp THPT, lưu hồ sơ trường/lớp (Tiểu học, THCS, THPT), thảo luận Cộng đồng hoặc xác thực tài khoản Giáo viên."}
				</p>
			</header>

			<AuthProviderActions
				locale={locale}
				mode={mode}
				googleNotice={googleNotice}
				isGoogleSigningIn={isGoogleSigningIn}
				onGoogleSignIn={onGoogleSignIn}
				onToggleMagicLink={onToggleMagicLink}
			/>

			<div className="relative flex items-center py-1">
				<div className="grow border-t border-border" />
				<span className="mx-3 shrink-0 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
					{getAuthDividerText(mode, locale)}
				</span>
				<div className="grow border-t border-border" />
			</div>

			<form
				data-slot="auth-tanstack-form"
				noValidate
				onSubmit={(e) => {
					e.preventDefault()
					e.stopPropagation()
					void form.handleSubmit()
				}}
				className="space-y-4"
			>
				<AuthFormFields form={form} mode={mode} locale={locale} />

				{resolvedFormErrorMessage !== null ? (
					<div
						role="alert"
						aria-live="polite"
						data-slot="auth-error-alert"
						className="rounded border border-destructive-border/60 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive"
					>
						{resolvedFormErrorMessage}
					</div>
				) : null}

				{magicLinkSentMessage !== null ? (
					<AuthMagicLinkStatusBox
						authMessages={authMessages}
						magicLinkSentMessage={magicLinkSentMessage}
						devPreviewUrl={devPreviewUrl}
						sentMagicLinkEmail={sentMagicLinkEmail}
						isMagicLinkSending={isMagicLinkSending}
						onResend={onResendMagicLink}
					/>
				) : null}

				<form.Subscribe selector={(state) => ({ isSubmitting: state.isSubmitting })}>
					{({ isSubmitting }) => (
						<Button
							type="submit"
							size="md"
							variant="default"
							disabled={isSubmitting || isMagicLinkSending}
							data-slot="auth-submit-btn"
							className="h-10 w-full justify-center font-semibold"
						>
							{getAuthSubmitButtonLabel(
								isSubmitting,
								isMagicLinkSending,
								mode,
								authMessages.submittingLabel,
								locale
							)}
						</Button>
					)}
				</form.Subscribe>

				<AuthBottomModeSwitch
					mode={mode}
					locale={locale}
					onSwitchMode={onSwitchMode}
				/>
			</form>
		</div>
	)
}

export function AuthLoginScreen({
	locale,
	redirectTarget,
	initialMode = "signin",
	theme,
	isDark = false,
	authClientOptions,
	onSelectTheme,
	onSignInSuccess,
	onCancelToGuest
}: {
	readonly locale: AhademyLocale
	readonly redirectTarget?: string | undefined
	readonly initialMode?: AuthLoginMode | undefined
	readonly theme?: AhademyTheme | undefined
	readonly isDark?: boolean | undefined
	readonly authClientOptions?: AuthApiClientOptions | undefined
	readonly onSelectTheme?: ((nextTheme: AhademyTheme) => void) | undefined
	readonly onSignInSuccess: (input: {
		readonly email: string
		readonly displayName: string
		readonly isNewUser: boolean
		readonly sessionUser?: AuthSessionUser | undefined
	}) => void
	readonly onCancelToGuest?: (() => void) | undefined
}) {
	const { t } = useI18n()
	const authUiStateAtom = useMemo(
		() => Atom.make<AuthUiState>(createInitialAuthUiState(initialMode)),
		[initialMode]
	)
	const [authUiState, setAuthUiState] = useAtom(authUiStateAtom)
	const {
		mode,
		urlErrorCode,
		formErrorMessage,
		magicLinkSentMessage,
		capabilities,
		sentMagicLinkEmail,
		devPreviewUrl,
		googleNotice,
		isMagicLinkSending,
		isGoogleSigningIn
	} = authUiState
	const googleSignInInFlightRef = useRef(false)
	const resolvedFormErrorMessage = resolveDisplayedFormError(
		formErrorMessage,
		urlErrorCode,
		t.auth
	)

	const setMode = (nextMode: AuthLoginMode) =>
		setAuthUiState((prev) => ({ ...prev, mode: nextMode, urlErrorCode: null }))
	const setFormErrorMessage = (nextError: string | null) =>
		setAuthUiState((prev) => ({
			...prev,
			urlErrorCode: null,
			formErrorMessage: nextError
		}))
	const clearAuthNotices = () =>
		setAuthUiState((prev) => ({
			...prev,
			formErrorMessage: null,
			googleNotice: null
		}))

	useEffect(() => {
		let cancelled = false
		void Effect.runPromise(
			AuthApiClient.getAuthCapabilities(authClientOptions).pipe(Effect.option)
		).then((capsOpt) => {
			if (!cancelled && Option.isSome(capsOpt)) {
				setAuthUiState((prev) => ({ ...prev, capabilities: capsOpt.value }))
			}
		})
		return () => {
			cancelled = true
		}
	}, [authClientOptions, setAuthUiState])

	const dispatchRealMagicLink = async (
		cleanEmail: string,
		displayNameRaw: string
	) => {
		setAuthUiState((prev) => ({
			...prev,
			formErrorMessage: null,
			googleNotice: null,
			isMagicLinkSending: true
		}))
		const result = await requestMagicLinkWithPreview({
			cleanEmail,
			displayNameRaw,
			redirectTarget,
			capabilities,
			authClientOptions,
			authMessages: t.auth
		})
		if (!result.ok) {
			setAuthUiState((prev) => ({
				...prev,
				formErrorMessage: result.errorMessage,
				isMagicLinkSending: false
			}))
			return
		}
		setAuthUiState((prev) => ({
			...prev,
			magicLinkSentMessage: result.magicLinkSentMessage,
			sentMagicLinkEmail: result.sentMagicLinkEmail,
			devPreviewUrl: result.devPreviewUrl,
			isMagicLinkSending: false
		}))
	}

	const form = useAuthLoginForm({
		locale,
		mode,
		authMessages: t.auth,
		authClientOptions,
		setFormErrorMessage,
		clearAuthNotices,
		dispatchRealMagicLink,
		onSignInSuccess
	})

	const handleInstantMagicLink = () => {
		const currentEmail = form.getFieldValue("email").trim().toLowerCase()
		clearAuthNotices()
		if (mode !== "magic_link") {
			setMode("magic_link")
			if (!isEmailReadyForMagicLink(currentEmail)) {
				return
			}
		}
		if (!isEmailReadyForMagicLink(currentEmail)) {
			setFormErrorMessage(
				locale === "en"
					? "Enter your email address above to receive an instant Magic Link."
					: "Vui lòng nhập địa chỉ Email ở ô bên trên để nhận liên kết đăng nhập Magic Link."
			)
			return
		}
		void dispatchRealMagicLink(currentEmail, form.getFieldValue("displayName"))
	}

	const handleToggleMagicLink = () => {
		if (mode === "magic_link") {
			setMode("signin")
			setFormErrorMessage(null)
			return
		}
		handleInstantMagicLink()
	}

	const handleGoogleSignIn = async () => {
		if (googleSignInInFlightRef.current || isGoogleSigningIn) {
			return
		}
		setFormErrorMessage(null)
		if (capabilities !== null && !capabilities.google) {
			setAuthUiState((prev) => ({
				...prev,
				googleNotice: t.auth.googleUnconfiguredNotice
			}))
			return
		}
		googleSignInInFlightRef.current = true
		setAuthUiState((prev) => ({
			...prev,
			googleNotice: null,
			isGoogleSigningIn: true
		}))
		const outcome = await requestGoogleAuthRedirect({
			redirectTarget,
			authClientOptions,
			authMessages: t.auth
		})
		googleSignInInFlightRef.current = false
		setAuthUiState((prev) => ({
			...prev,
			isGoogleSigningIn: false
		}))
		if (outcome.kind === "unconfigured") {
			setAuthUiState((prev) => ({
				...prev,
				googleNotice: t.auth.googleUnconfiguredNotice
			}))
			return
		}
		if (outcome.kind === "error") {
			setFormErrorMessage(outcome.message)
			return
		}
		if (globalThis.window !== undefined) {
			if (outcome.url !== null) {
				globalThis.window.location.assign(outcome.url)
			} else {
				setFormErrorMessage(t.auth.errorGeneric)
			}
		}
	}

	return (
		<section
			aria-label={
				locale === "en"
					? "Sign in or create an Ahademy account"
					: "Đăng nhập hoặc tạo tài khoản Ahademy"
			}
			data-slot="auth-login-screen"
			data-layout="split-fullscreen"
			className="grid min-h-dvh w-full bg-background text-foreground lg:grid-cols-[1.06fr_0.94fr]"
		>
			<AuthIllustrationPanel locale={locale} />

			<div
				data-slot="auth-login-form-panel"
				className="order-1 flex min-h-dvh flex-col justify-between bg-background px-5 py-6 sm:px-12 sm:py-8 lg:order-2 lg:px-14"
			>
				<AuthFormPanelTopBar
					locale={locale}
					redirectTarget={redirectTarget}
					theme={theme}
					isDark={isDark}
					navMessages={t.nav}
					onSelectTheme={onSelectTheme}
					onCancelToGuest={onCancelToGuest}
				/>

				<AuthLoginFormCard
					locale={locale}
					mode={mode}
					authMessages={t.auth}
					googleNotice={googleNotice}
					isGoogleSigningIn={isGoogleSigningIn}
					resolvedFormErrorMessage={resolvedFormErrorMessage}
					magicLinkSentMessage={magicLinkSentMessage}
					devPreviewUrl={devPreviewUrl}
					sentMagicLinkEmail={sentMagicLinkEmail}
					isMagicLinkSending={isMagicLinkSending}
					form={form}
					onGoogleSignIn={() => {
						void handleGoogleSignIn()
					}}
					onToggleMagicLink={handleToggleMagicLink}
					onResendMagicLink={(targetEmail) => {
						void dispatchRealMagicLink(
							targetEmail,
							form.getFieldValue("displayName")
						)
					}}
					onSwitchMode={(nextMode) => {
						setMode(nextMode)
						setFormErrorMessage(null)
					}}
				/>

				<footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border/60 pt-4 text-xs text-muted-foreground">
					<span>
						{locale === "en"
							? "Supports .edu.vn & personal emails"
							: "Hỗ trợ email cá nhân & email trường .edu.vn"}
					</span>
				</footer>
			</div>
		</section>
	)
}
