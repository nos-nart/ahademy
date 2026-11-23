import {
	AhademyBrandMark,
	Badge,
	Button,
	Field,
	Input,
	PasswordInput
} from "@ahademy/ui"
import { useForm } from "@tanstack/react-form"
import { Moon, Sun } from "lucide-react"
import { useState } from "react"
import { type AhademyLocale, useI18n } from "../../i18n"
import type { AhademyTheme } from "./UserSettingsScreen"

export type AuthLoginMode = "signin" | "signup" | "magic_link"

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
	return (
		<svg
			aria-hidden="true"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			className="size-4 shrink-0 text-current"
		>
			<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2Z" />
			<polyline points="22,6 12,13 2,6" />
		</svg>
	)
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

export function AuthLoginScreen({
	locale,
	redirectTarget,
	initialMode = "signin",
	theme,
	isDark = false,
	onSelectTheme,
	onSignInSuccess,
	onCancelToGuest
}: {
	readonly locale: AhademyLocale
	readonly redirectTarget?: string | undefined
	readonly initialMode?: AuthLoginMode | undefined
	readonly theme?: AhademyTheme | undefined
	readonly isDark?: boolean | undefined
	readonly onSelectTheme?: ((nextTheme: AhademyTheme) => void) | undefined
	readonly onSignInSuccess: (input: {
		readonly email: string
		readonly displayName: string
		readonly isNewUser: boolean
	}) => void
	readonly onCancelToGuest?: (() => void) | undefined
}) {
	const { t } = useI18n()
	const [mode, setMode] = useState<AuthLoginMode>(initialMode)
	const [formErrorMessage, setFormErrorMessage] = useState<string | null>(null)
	const [magicLinkSentMessage, setMagicLinkSentMessage] = useState<
		string | null
	>(null)

	const form = useForm({
		defaultValues: {
			displayName: "",
			email: "",
			password: ""
		},
		onSubmit: ({ value }) => {
			const cleanEmail = value.email.trim().toLowerCase()
			const emailErr = validateEmailAddress(cleanEmail, locale)
			if (emailErr !== undefined) {
				setFormErrorMessage(emailErr)
				return
			}

			const nameErr = validateDisplayNameField(value.displayName, mode, locale)
			if (nameErr !== undefined) {
				setFormErrorMessage(nameErr)
				return
			}

			const passwordErr = validatePasswordField(value.password, mode, locale)
			if (passwordErr !== undefined) {
				setFormErrorMessage(passwordErr)
				return
			}

			setFormErrorMessage(null)

			if (mode === "magic_link") {
				setMagicLinkSentMessage(
					locale === "en"
						? `Magic sign-in link sent to ${cleanEmail}.`
						: `Đã gửi liên kết đăng nhập nhanh (Magic Link) tới ${cleanEmail}.`
				)
			}

			const derivedName =
				value.displayName.trim() ||
				cleanEmail.split("@")[0]?.replace(/[._-]+/g, " ") ||
				(locale === "en" ? "Ahademy Learner" : "Học viên Ahademy")

			onSignInSuccess({
				email: cleanEmail,
				displayName: derivedName,
				isNewUser: mode === "signup"
			})
		}
	})

	const handleInstantMagicLink = () => {
		const currentEmail = form.getFieldValue("email").trim().toLowerCase()
		setFormErrorMessage(null)
		if (mode !== "magic_link") {
			setMode("magic_link")
			if (!currentEmail.includes("@") || currentEmail.length < 5) {
				return
			}
		}
		if (!currentEmail.includes("@") || currentEmail.length < 5) {
			setFormErrorMessage(
				locale === "en"
					? "Enter your email address above to receive an instant Magic Link."
					: "Vui lòng nhập địa chỉ Email ở ô bên trên để nhận liên kết đăng nhập Magic Link."
			)
			return
		}
		setMagicLinkSentMessage(
			locale === "en"
				? `Magic sign-in link sent to ${currentEmail}.`
				: `Đã gửi liên kết đăng nhập nhanh (Magic Link) tới ${currentEmail}.`
		)
		const derivedName =
			form.getFieldValue("displayName").trim() ||
			currentEmail.split("@")[0]?.replace(/[._-]+/g, " ") ||
			(locale === "en" ? "Ahademy Learner" : "Học viên Ahademy")
		onSignInSuccess({
			email: currentEmail,
			displayName: derivedName,
			isNewUser: false
		})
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
								: "Rèn luyện Toán, Vật lí, Hóa học, Sinh học, Khoa học tự nhiên và Tin học từ Tiểu học, THCS đến kỳ thi Tốt nghiệp THPT."}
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

			<div
				data-slot="auth-login-form-panel"
				className="order-1 flex min-h-dvh flex-col justify-between bg-background px-5 py-6 sm:px-12 sm:py-8 lg:order-2 lg:px-14"
			>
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
						{redirectTarget !== undefined && redirectTarget.length > 0 ? (
							<Badge variant="outline" data-slot="auth-redirect-badge">
								{locale === "en"
									? `Continue to ${redirectTarget}`
									: `Tiếp tục tới ${redirectTarget}`}
							</Badge>
						) : null}
						{onSelectTheme !== undefined ? (
							<Button
								type="button"
								size="xs"
								variant="outline"
								data-slot="auth-theme-toggle-btn"
								aria-label={t.nav.themeLabel}
								onClick={() =>
									onSelectTheme(
										isDark || theme === "dark" ? "light" : "dark"
									)
								}
								className="gap-1.5"
							>
								{isDark || theme === "dark" ? (
									<Sun className="size-3.5" aria-hidden="true" />
								) : (
									<Moon className="size-3.5" aria-hidden="true" />
								)}
								<span>
									{isDark || theme === "dark"
										? t.nav.lightLabel
										: t.nav.darkLabel}
								</span>
							</Button>
						) : null}
					</div>
				</div>

				<div className="mx-auto my-8 w-full max-w-[420px] space-y-6">
					<div className="flex items-center gap-2 lg:hidden">
						<AhademyBrandMark size="md" />
						<span className="font-serif text-lg font-bold tracking-tight text-foreground">
							Ahademy
						</span>
					</div>
					<header className="space-y-2">
						<h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
							{mode === "signup"
								? locale === "en"
									? "Create your Student or Teacher Account"
									: "Tạo tài khoản Học sinh hoặc Giáo viên"
								: mode === "magic_link"
									? locale === "en"
										? "Sign in with Magic Link"
										: "Đăng nhập nhanh bằng Magic Link"
									: locale === "en"
										? "Sign in to Ahademy"
										: "Đăng nhập vào Ahademy"}
						</h1>
						<p className="text-sm leading-relaxed text-muted-foreground">
							{locale === "en"
								? "Sign in to take timed THPT Mock Exams, save your K-12 school and grade track, join Community Q&A, or verify Educator credentials."
								: "Đăng nhập để tham gia phòng Thi thử Tốt nghiệp THPT, lưu hồ sơ trường/lớp (Tiểu học, THCS, THPT), thảo luận Cộng đồng hoặc xác thực tài khoản Giáo viên."}
						</p>
					</header>

					{/* Fast Passwordless & Social Providers (Google + Magic Link) */}
					<div className="grid gap-2.5 sm:grid-cols-2">
						<Button
							type="button"
							size="md"
							variant="secondary"
							data-slot="auth-oauth-google-btn"
							className="h-10 w-full justify-center gap-2 text-xs font-semibold"
							onClick={() => {
								const emailVal =
									form.getFieldValue("email").trim() || "hoc.sinh@gmail.com"
								const nameVal =
									form.getFieldValue("displayName").trim() ||
									(locale === "en" ? "Google Learner" : "Học sinh Google")
								onSignInSuccess({
									email: emailVal,
									displayName: nameVal,
									isNewUser: true
								})
							}}
						>
							<GoogleMarkIcon />
							<span>
								{locale === "en"
									? "Continue with Google"
									: "Tiếp tục với Google"}
							</span>
						</Button>

						<Button
							type="button"
							size="md"
							variant={mode === "magic_link" ? "default" : "secondary"}
							data-slot="auth-magic-link-quick-btn"
							className="h-10 w-full justify-center gap-2 text-xs font-semibold"
							onClick={() => {
								if (mode === "magic_link") {
									setMode("signin")
									setFormErrorMessage(null)
								} else {
									handleInstantMagicLink()
								}
							}}
						>
							<MagicWandLinkIcon />
							<span>
								{mode === "magic_link"
									? locale === "en"
										? "Use Password Instead"
										: "Đăng nhập bằng Mật khẩu"
									: locale === "en"
										? "Sign in with Magic Link"
										: "Đăng nhập bằng Magic Link"}
							</span>
						</Button>
					</div>

					<div className="relative flex items-center py-1">
						<div className="grow border-t border-border" />
						<span className="mx-3 shrink-0 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
							{mode === "magic_link"
								? locale === "en"
									? "Passwordless Email Link"
									: "Liên kết Email không cần mật khẩu"
								: locale === "en"
									? "Or with Email & Password"
									: "Hoặc dùng Email & Mật khẩu"}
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
						{mode === "signup" ? (
							<form.Field
								name="displayName"
								validators={{
									onChange: ({ value }) =>
										validateDisplayNameField(value, mode, locale),
									onBlur: ({ value }) =>
										validateDisplayNameField(value, mode, locale)
								}}
							>
								{(field) => {
									const fieldError =
										field.state.meta.isTouched &&
										field.state.meta.errors.length > 0
											? String(field.state.meta.errors[0])
											: undefined
									return (
										<Field
											label={locale === "en" ? "Full Name" : "Họ và tên"}
											required
											error={fieldError}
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
												onChange={(e) =>
													field.handleChange(e.currentTarget.value)
												}
												placeholder={
													locale === "en"
														? "e.g., Nguyễn Minh Anh…"
														: "Ví dụ: Nguyễn Minh Anh…"
												}
											/>
										</Field>
									)
								}}
							</form.Field>
						) : null}

						<form.Field
							name="email"
							validators={{
								onChange: ({ value }) => validateEmailAddress(value, locale),
								onBlur: ({ value }) => validateEmailAddress(value, locale)
							}}
						>
							{(field) => {
								const fieldError =
									field.state.meta.isTouched &&
									field.state.meta.errors.length > 0
										? String(field.state.meta.errors[0])
										: undefined
								return (
									<Field
										label={
											locale === "en"
												? "Email Address (Personal or School .edu.vn)"
												: "Địa chỉ Email (Cá nhân hoặc Email trường .edu.vn)"
										}
										required
										error={fieldError}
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
											onChange={(e) =>
												field.handleChange(e.currentTarget.value)
											}
											placeholder="minh.anh@gmail.com / giao.vien@thpt.edu.vn"
										/>
									</Field>
								)
							}}
						</form.Field>

						{mode !== "magic_link" ? (
							<form.Field
								name="password"
								validators={{
									onChange: ({ value }) =>
										validatePasswordField(value, mode, locale),
									onBlur: ({ value }) =>
										validatePasswordField(value, mode, locale)
								}}
							>
								{(field) => {
									const fieldError =
										field.state.meta.isTouched &&
										field.state.meta.errors.length > 0
											? String(field.state.meta.errors[0])
											: undefined
									return (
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
											error={fieldError}
											value={field.state.value}
											onBlur={field.handleBlur}
											onValueChange={(nextValue) =>
												field.handleChange(nextValue)
											}
											placeholder="••••••••"
										/>
									)
								}}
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

						{formErrorMessage !== null ? (
							<div
								role="alert"
								aria-live="polite"
								data-slot="auth-error-alert"
								className="rounded border border-destructive-border/60 bg-destructive/10 px-3 py-2 text-xs font-semibold text-destructive"
							>
								{formErrorMessage}
							</div>
						) : null}

						{magicLinkSentMessage !== null ? (
							<div
								role="status"
								aria-live="polite"
								data-slot="auth-magic-link-status"
								className="rounded border border-primary-border/40 bg-primary/10 px-3 py-2 text-xs font-semibold text-foreground"
							>
								{magicLinkSentMessage}
							</div>
						) : null}

						<form.Subscribe
							selector={(state) => ({
								isSubmitting: state.isSubmitting
							})}
						>
							{({ isSubmitting }) => (
								<Button
									type="submit"
									size="md"
									variant="default"
									disabled={isSubmitting}
									data-slot="auth-submit-btn"
									className="h-10 w-full justify-center font-semibold"
								>
									{mode === "signup"
										? locale === "en"
											? "Create Account & Choose Role →"
											: "Tạo tài khoản & Chọn vai trò →"
										: mode === "magic_link"
											? locale === "en"
												? "Send Magic Sign-In Link →"
												: "Gửi liên kết đăng nhập (Magic Link) →"
											: locale === "en"
												? "Sign In to Ahademy →"
												: "Đăng nhập vào Ahademy →"}
								</Button>
							)}
						</form.Subscribe>

						<div
							data-slot="auth-bottom-mode-switch"
							className="pt-2 text-center text-xs text-muted-foreground"
						>
							{mode === "signup" ? (
								<>
									<span>
										{locale === "en"
											? "Already have an account? "
											: "Đã có tài khoản? "}
									</span>
									<button
										type="button"
										data-slot="auth-mode-signin-btn"
										onClick={() => {
											setMode("signin")
											setFormErrorMessage(null)
										}}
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
										onClick={() => {
											setMode("signup")
											setFormErrorMessage(null)
										}}
										className="font-semibold text-accent-ink underline-offset-4 hover:underline"
									>
										{locale === "en"
											? "Create an account"
											: "Tạo tài khoản mới"}
									</button>
								</>
							)}
						</div>
					</form>
				</div>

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
