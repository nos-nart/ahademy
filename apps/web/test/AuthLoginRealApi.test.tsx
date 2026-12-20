// @vitest-environment jsdom
import { evaluateAdminRouteGuard, UserId } from "@ahademy/domain"
import { fireEvent, render, waitFor } from "@testing-library/react"
import { Schema } from "effect"
import { describe, expect, it, vi } from "vite-plus/test"
import { mapAuthSessionUserToGuardActor } from "../src/domains/identity/atoms"
import {
	AuthLoginScreen,
	sanitizeInternalRedirectPath
} from "../src/domains/identity/AuthLoginScreen"
import {
	createInitialOnboardingDraft,
	validateOnboardingStep
} from "../src/domains/identity/onboarding-model"
import {
	buildOnboardingRedirectPath,
	InternalRedirectPath,
	sanitizePostAuthRedirectPath
} from "../src/domains/identity/redirect"
import { AhademyI18nProvider } from "../src/i18n"
import {
	createAhademyMemoryRouter,
	enforceAdminRouteBeforeLoad
} from "../src/router"

const jsonResp = (jsonText: string, status = 200): Response =>
	new Response(jsonText, {
		status,
		headers: { "content-type": "application/json" }
	})

describe("AuthLoginScreen real AuthApiClient wiring and fail-closed async admin router", () => {
	it("submits real email/password sign-in and forwards returned sessionUser to onSignInSuccess", async () => {
		const onSignInSuccess = vi.fn()
		const fakeFetch: typeof fetch = async (input) => {
			const url = String(input)
			if (url.endsWith("/api/auth/providers")) {
				return jsonResp(
					JSON.stringify({
						google: false,
						magicLink: true,
						devMailPreview: true
					})
				)
			}
			if (url.endsWith("/api/auth/sign-in/email")) {
				return jsonResp(
					JSON.stringify({
						user: {
							id: "pg-user-1",
							email: "anh.minh@ahademy.vn",
							name: "Anh Minh",
							role: "user",
							gradeOrTrack: "grade_12",
							schoolName: "THPT Chu Văn An",
							onboardingCompleted: true,
							teacherVerificationStatus: "none",
							banned: false
						}
					})
				)
			}
			return jsonResp(JSON.stringify({ error: "Not found" }), 404)
		}

		const rendered = render(
			<AhademyI18nProvider initialLocale="vi">
				<AuthLoginScreen
					locale="vi"
					authClientOptions={{ fetchImpl: fakeFetch }}
					onSignInSuccess={onSignInSuccess}
				/>
			</AhademyI18nProvider>
		)

		const emailInput = rendered.container.querySelector(
			'[data-slot="auth-email-input"]'
		)
		const passwordInput = rendered.container.querySelector(
			'[data-slot="auth-password-input"]'
		)
		const form = rendered.container.querySelector(
			'[data-slot="auth-tanstack-form"]'
		)
		expect(emailInput).not.toBeNull()
		expect(passwordInput).not.toBeNull()
		expect(form).not.toBeNull()

		fireEvent.change(emailInput!, {
			target: { value: "anh.minh@ahademy.vn" }
		})
		fireEvent.change(passwordInput!, {
			target: { value: "supersecret123" }
		})
		fireEvent.submit(form!)

		await waitFor(() => {
			expect(onSignInSuccess).toHaveBeenCalledTimes(1)
		})
		expect(onSignInSuccess).toHaveBeenCalledWith(
			expect.objectContaining({
				email: "anh.minh@ahademy.vn",
				displayName: "Anh Minh",
				isNewUser: false
			})
		)
	})

	it("surfaces better-auth-harmony disposable email rejection without calling onSignInSuccess", async () => {
		const onSignInSuccess = vi.fn()
		const fakeFetch: typeof fetch = async (input) => {
			const url = String(input)
			if (url.endsWith("/api/auth/providers")) {
				return jsonResp(
					JSON.stringify({
						google: false,
						magicLink: true,
						devMailPreview: true
					})
				)
			}
			return jsonResp(
				JSON.stringify({
					code: "INVALID_EMAIL",
					message: "Disposable email addresses are not allowed."
				}),
				400
			)
		}

		const rendered = render(
			<AhademyI18nProvider initialLocale="vi">
				<AuthLoginScreen
					locale="vi"
					initialMode="signup"
					authClientOptions={{ fetchImpl: fakeFetch }}
					onSignInSuccess={onSignInSuccess}
				/>
			</AhademyI18nProvider>
		)

		const nameInput = rendered.container.querySelector(
			'[data-slot="auth-display-name-input"]'
		)
		const emailInput = rendered.container.querySelector(
			'[data-slot="auth-email-input"]'
		)
		const passwordInput = rendered.container.querySelector(
			'[data-slot="auth-password-input"]'
		)
		const form = rendered.container.querySelector(
			'[data-slot="auth-tanstack-form"]'
		)

		fireEvent.change(nameInput!, { target: { value: "Minh Test" } })
		fireEvent.change(emailInput!, { target: { value: "test@mailinator.com" } })
		fireEvent.change(passwordInput!, { target: { value: "password1234" } })
		fireEvent.submit(form!)

		await waitFor(() => {
			const alert = rendered.container.querySelector(
				'[data-slot="auth-error-alert"]'
			)
			expect(alert).not.toBeNull()
			expect(alert?.textContent).toContain("email dùng một lần")
		})
		expect(onSignInSuccess).not.toHaveBeenCalled()
	})

	it("sends Magic Link, stays in inbox confirmation, renders Ethereal dev preview link, and shows honest unconfigured Google notice", async () => {
		const onSignInSuccess = vi.fn()
		const fakeFetch: typeof fetch = async (input) => {
			const url = String(input)
			if (url.endsWith("/api/auth/providers")) {
				return jsonResp(
					JSON.stringify({
						google: false,
						magicLink: true,
						devMailPreview: true
					})
				)
			}
			if (url.endsWith("/api/auth/sign-in/magic-link")) {
				return jsonResp(JSON.stringify({ status: true }))
			}
			if (url.includes("/api/auth/dev/magic-link-preview")) {
				return jsonResp(
					JSON.stringify({
						messageId: "eth-msg-77",
						previewUrl: "https://ethereal.email/message/eth-msg-77",
						sentAtIso: "2026-11-23T12:00:00.000Z"
					})
				)
			}
			return jsonResp(JSON.stringify({ error: "Not found" }), 404)
		}

		const rendered = render(
			<AhademyI18nProvider initialLocale="vi">
				<AuthLoginScreen
					locale="vi"
					initialMode="magic_link"
					authClientOptions={{ fetchImpl: fakeFetch }}
					onSignInSuccess={onSignInSuccess}
				/>
			</AhademyI18nProvider>
		)

		const googleBtn = rendered.container.querySelector(
			'[data-slot="auth-oauth-google-btn"]'
		)
		await waitFor(() => {
			expect(googleBtn).not.toBeNull()
		})
		fireEvent.click(googleBtn!)
		await waitFor(() => {
			const notice = rendered.container.querySelector(
				'[data-slot="auth-google-notice"]'
			)
			expect(notice).not.toBeNull()
			expect(notice?.textContent).toContain("Google")
		})
		expect(onSignInSuccess).not.toHaveBeenCalled()

		const emailInput = rendered.container.querySelector(
			'[data-slot="auth-email-input"]'
		)
		const form = rendered.container.querySelector(
			'[data-slot="auth-tanstack-form"]'
		)
		fireEvent.change(emailInput!, { target: { value: "learner@ahademy.vn" } })
		fireEvent.submit(form!)

		await waitFor(() => {
			const previewLink = rendered.container.querySelector(
				'[data-slot="auth-ethereal-preview-link"]'
			)
			expect(previewLink).not.toBeNull()
			expect(previewLink?.getAttribute("href")).toBe(
				"https://ethereal.email/message/eth-msg-77"
			)
		})
		expect(onSignInSuccess).not.toHaveBeenCalled()
	})

	it("resolves async router auth before loading /admin routes and fails closed for guests", async () => {
		const guestRouter = createAhademyMemoryRouter("/admin/moderation", "vi", {
			resolveAuth: async () => undefined
		})
		await guestRouter.load()
		expect(guestRouter.state.location.pathname).toBe("/")
		expect(guestRouter.state.location.search).toEqual({
			adminDenied: "unauthenticated",
			redirect: "/admin/moderation"
		})

		const adminRouter = createAhademyMemoryRouter("/admin/lessons", "vi", {
			resolveAuth: async () => ({ role: "admin" })
		})
		await adminRouter.load()
		expect(adminRouter.state.location.pathname).toBe("/admin/lessons")
	})

	it("blocks external, protocol-relative, backslash, and control-character redirect targets across sanitizeInternalRedirectPath, AuthLoginScreen, and /login router search", async () => {
		expect(sanitizeInternalRedirectPath("https://evil.example/steal")).toBe("/")
		expect(sanitizeInternalRedirectPath("//evil.example/steal")).toBe("/")
		expect(sanitizeInternalRedirectPath("/\\evil.example")).toBe("/")
		expect(sanitizeInternalRedirectPath("javascript:alert(1)")).toBe("/")
		expect(sanitizeInternalRedirectPath("/exam\r\nSet-Cookie:evil=1")).toBe("/")
		expect(sanitizeInternalRedirectPath(null)).toBe("/")
		expect(sanitizeInternalRedirectPath("  /exam?mode=challenge  ")).toBe(
			"/exam?mode=challenge"
		)
		expect(sanitizeInternalRedirectPath("/studio/mindmap")).toBe(
			"/studio/mindmap"
		)

		const hostileLoginRouter = createAhademyMemoryRouter(
			"/login?redirect=https://evil.example/phish"
		)
		await hostileLoginRouter.load()
		expect(hostileLoginRouter.state.location.pathname).toBe("/login")
		expect(hostileLoginRouter.state.location.search).toEqual({
			redirect: "/"
		})

		const protocolRelativeLoginRouter = createAhademyMemoryRouter(
			"/login?redirect=//evil.example/phish"
		)
		await protocolRelativeLoginRouter.load()
		expect(protocolRelativeLoginRouter.state.location.search).toEqual({
			redirect: "/"
		})

		const validLoginRouter = createAhademyMemoryRouter("/login?redirect=/exam")
		await validLoginRouter.load()
		expect(validLoginRouter.state.location.search).toEqual({
			redirect: "/exam"
		})

		const magicLinkBodies: Array<Record<string, unknown>> = []
		const googleSocialBodies: Array<Record<string, unknown>> = []
		const fakeFetch: typeof fetch = async (input, init) => {
			const url = String(input)
			if (url.endsWith("/api/auth/providers")) {
				return jsonResp(
					JSON.stringify({
						google: true,
						magicLink: true,
						devMailPreview: false
					})
				)
			}
			if (url.endsWith("/api/auth/sign-in/magic-link")) {
				magicLinkBodies.push(
					JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>
				)
				return jsonResp(JSON.stringify({ status: true }))
			}
			if (url.endsWith("/api/auth/sign-in/social")) {
				googleSocialBodies.push(
					JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>
				)
				return jsonResp(JSON.stringify({ url: "#google-oauth-redirect" }))
			}
			return jsonResp(JSON.stringify({ error: "Not found" }), 404)
		}

		const rendered = render(
			<AhademyI18nProvider initialLocale="vi">
				<AuthLoginScreen
					locale="vi"
					initialMode="magic_link"
					redirectTarget="https://evil.example/steal"
					authClientOptions={{ fetchImpl: fakeFetch }}
					onSignInSuccess={() => {}}
				/>
			</AhademyI18nProvider>
		)

		const emailInput = rendered.container.querySelector(
			'[data-slot="auth-email-input"]'
		)
		const form = rendered.container.querySelector(
			'[data-slot="auth-tanstack-form"]'
		)
		fireEvent.change(emailInput!, { target: { value: "safe@ahademy.vn" } })
		fireEvent.submit(form!)

		await waitFor(() => {
			expect(magicLinkBodies).toHaveLength(1)
		})
		expect(String(magicLinkBodies[0]?.["callbackURL"] ?? "")).not.toContain(
			"evil.example"
		)
		expect(String(magicLinkBodies[0]?.["callbackURL"] ?? "")).toBe(
			`${window.location.origin}/`
		)

		const googleBtn = rendered.container.querySelector(
			'[data-slot="auth-oauth-google-btn"]'
		)
		fireEvent.click(googleBtn!)
		await waitFor(() => {
			expect(googleSocialBodies).toHaveLength(1)
		})
		expect(googleSocialBodies[0]?.["callbackURL"]).toBe("/")
		rendered.unmount()

		const renderedProtocolRelative = render(
			<AhademyI18nProvider initialLocale="vi">
				<AuthLoginScreen
					locale="vi"
					redirectTarget="//evil.example/steal"
					authClientOptions={{ fetchImpl: fakeFetch }}
					onSignInSuccess={() => {}}
				/>
			</AhademyI18nProvider>
		)
		const googleBtnSecond = renderedProtocolRelative.container.querySelector(
			'[data-slot="auth-oauth-google-btn"]'
		)
		fireEvent.click(googleBtnSecond!)
		await waitFor(() => {
			expect(googleSocialBodies).toHaveLength(2)
		})
		expect(googleSocialBodies[1]?.["callbackURL"]).toBe("/")
		renderedProtocolRelative.unmount()

		expect(buildOnboardingRedirectPath("/onboarding")).toBe("/onboarding")
		expect(buildOnboardingRedirectPath("/login")).toBe("/onboarding")
		expect(buildOnboardingRedirectPath("/onboarding?redirect=%2Fexam")).toBe(
			"/onboarding?redirect=%2Fexam"
		)
		expect(sanitizePostAuthRedirectPath("/onboarding?redirect=%2Fexam")).toBe(
			"/exam"
		)
		expect(sanitizePostAuthRedirectPath("/onboarding")).toBe("/")

		const expiredBanActor = mapAuthSessionUserToGuardActor({
			id: "admin-1",
			email: "admin@ahademy.vn",
			role: "admin",
			banned: true,
			banExpires: "2020-01-01T00:00:00.000Z"
		})
		expect(evaluateAdminRouteGuard(expiredBanActor, "en")).toEqual({
			allowed: true
		})

		const authedOnboardingRouter = createAhademyMemoryRouter(
			"/onboarding?redirect=%2Fexam",
			"en",
			{
				resolveAuth: async () =>
					mapAuthSessionUserToGuardActor({
						id: "student-1",
						email: "student@ahademy.vn",
						role: "student"
					})
			}
		)
		await authedOnboardingRouter.load()
		expect(authedOnboardingRouter.state.location.pathname).toBe("/onboarding")

		expect(sanitizePostAuthRedirectPath("/en/login")).toBe("/")
		expect(sanitizePostAuthRedirectPath("/en/login/")).toBe("/")
		expect(sanitizePostAuthRedirectPath("/LOGIN")).toBe("/")
		expect(sanitizePostAuthRedirectPath("/EN/login")).toBe("/")
		expect(sanitizePostAuthRedirectPath("/en/vi/login")).toBe("/")
		expect(
			sanitizePostAuthRedirectPath("/onboarding#?redirect=/dashboard")
		).toBe("/")
		expect(sanitizePostAuthRedirectPath("/en/onboarding?redirect=%2Fen%2Fexam#sec")).toBe(
			"/en/exam"
		)
		expect(sanitizePostAuthRedirectPath("/en/onboarding?redirect=%2Fen%2Fexam")).toBe(
			"/en/exam"
		)
		expect(sanitizePostAuthRedirectPath("/api/auth/callback/google")).toBe("/")
		expect(buildOnboardingRedirectPath("/en/onboarding/")).toBe("/onboarding")

		const deniedAdminEnRouter = createAhademyMemoryRouter("/en/admin", "en", {
			resolveAuth: async () => undefined
		})
		await deniedAdminEnRouter.load()
		expect(deniedAdminEnRouter.state.location.pathname).toBe("/")
		expect(
			(deniedAdminEnRouter.state.location.search as { readonly adminDenied?: string })
				.adminDenied
		).toBe("unauthenticated")
	})

	it("preserves AuthLoginScreen magic-link state across locale toggles and maps non-token ?error codes cleanly", async () => {
		const originalHref = window.location.href
		window.history.replaceState({}, "", "/login?error=access_denied")
		const fakeFetch: typeof fetch = async () =>
			jsonResp(
				JSON.stringify({
					google: true,
					magicLink: true,
					devMailPreview: false
				})
			)
		try {
			const rendered = render(
				<AhademyI18nProvider initialLocale="en">
					<AuthLoginScreen
						locale="en"
						initialMode="magic_link"
						authClientOptions={{ fetchImpl: fakeFetch }}
						onSignInSuccess={() => {}}
					/>
				</AhademyI18nProvider>
			)
			const alertBefore = rendered.container.querySelector(
				'[data-slot="auth-error-alert"]'
			)
			expect(alertBefore?.textContent ?? "").not.toMatch(/expired|hết hạn/i)

			rendered.rerender(
				<AhademyI18nProvider initialLocale="vi">
					<AuthLoginScreen
						locale="vi"
						initialMode="magic_link"
						authClientOptions={{ fetchImpl: fakeFetch }}
						onSignInSuccess={() => {}}
					/>
				</AhademyI18nProvider>
			)
			expect(
				rendered.container.querySelector('[data-slot="auth-magic-link-hint"]')
			).not.toBeNull()
			rendered.unmount()
		} finally {
			window.history.replaceState({}, "", originalHref)
		}
	})

	it("enforces branded InternalRedirectPath, sanitizes enforceAdminRouteBeforeLoad redirects, blocks javascript: devPreviewUrl, and rejects double-@ edu emails", async () => {
		const decodeInternalRedirect = Schema.decodeUnknownSync(InternalRedirectPath)
		expect(decodeInternalRedirect("/exam?tab=1")).toBe("/exam?tab=1")
		expect(() => decodeInternalRedirect("//evil.example")).toThrow()
		expect(() => decodeInternalRedirect("/\\evil.example")).toThrow()
		expect(() => decodeInternalRedirect("/exam\r\n")).toThrow()

		await expect(
			enforceAdminRouteBeforeLoad({
				context: { locale: "en", auth: undefined },
				location: { href: "https://evil.example/admin" }
			})
		).rejects.toMatchObject({
			options: {
				to: "/",
				search: {
					adminDenied: "unauthenticated",
					redirect: "/"
				}
			}
		})

		const doubleAtDraft = {
			...createInitialOnboardingDraft({
				userId: UserId.makeUnsafe("teacher-1"),
				displayName: "Teacher",
				email: "a@@school.edu.vn",
				accountRole: "teacher",
				gradeOrTrack: "grade_12",
				schoolName: "THPT Chu Văn An",
				focusSubjects: ["math"],
				teacherVerificationStatus: "none",
				authStatus: "authenticated",
				onboardingCompleted: false
			}),
			verificationTrack: "institutional_email" as const
		}
		expect(validateOnboardingStep(doubleAtDraft, 2)).toBe(
			"teacher_edu_email_required"
		)

		const fakeFetch: typeof fetch = async (input) => {
			const url = String(input)
			if (url.endsWith("/api/auth/providers")) {
				return jsonResp(
					JSON.stringify({
						google: false,
						magicLink: true,
						devMailPreview: true
					})
				)
			}
			if (url.endsWith("/api/auth/sign-in/magic-link")) {
				return jsonResp(JSON.stringify({ status: true }))
			}
			if (url.includes("/api/auth/dev/magic-link-preview")) {
				return jsonResp(
					JSON.stringify({
						messageId: "unsafe-msg",
						previewUrl: "javascript:alert(1)",
						sentAtIso: "2026-11-23T12:00:00.000Z"
					})
				)
			}
			return jsonResp(JSON.stringify({ error: "Not found" }), 404)
		}

		const rendered = render(
			<AhademyI18nProvider initialLocale="en">
				<AuthLoginScreen
					locale="en"
					initialMode="magic_link"
					authClientOptions={{ fetchImpl: fakeFetch }}
					onSignInSuccess={() => {}}
				/>
			</AhademyI18nProvider>
		)

		const emailInput = rendered.container.querySelector(
			'[data-slot="auth-email-input"]'
		)
		const form = rendered.container.querySelector(
			'[data-slot="auth-tanstack-form"]'
		)
		fireEvent.change(emailInput!, { target: { value: "learner@ahademy.vn" } })
		fireEvent.submit(form!)

		await waitFor(() => {
			expect(
				rendered.container.querySelector('[data-slot="auth-magic-link-status"]')
			).not.toBeNull()
		})
		expect(
			rendered.container.querySelector('[data-slot="auth-ethereal-preview-link"]')
		).toBeNull()
		rendered.unmount()
	})

	it("preserves ?error= during /login redirect normalization, avoids labeling generic INVALID_EMAIL as disposable, and guards Google sign-in against double-clicks", async () => {
		const errorPreservedRouter = createAhademyMemoryRouter(
			"/login?redirect=https://evil.example/phish&error=access_denied"
		)
		await errorPreservedRouter.load()
		expect(errorPreservedRouter.state.location.pathname).toBe("/login")
		expect(errorPreservedRouter.state.location.search).toEqual({
			redirect: "/",
			error: "access_denied"
		})

		let socialCalls = 0
		let resolveSocial!: (response: Response) => void
		const fakeFetch: typeof fetch = async (input) => {
			const url = String(input)
			if (url.endsWith("/api/auth/providers")) {
				return jsonResp(
					JSON.stringify({
						google: true,
						magicLink: true,
						devMailPreview: false
					})
				)
			}
			if (url.endsWith("/api/auth/sign-in/social")) {
				socialCalls += 1
				return await new Promise<Response>((resolve) => {
					resolveSocial = resolve
				})
			}
			if (url.endsWith("/api/auth/sign-in/email")) {
				return jsonResp(
					JSON.stringify({
						code: "INVALID_EMAIL",
						message: "Invalid email format"
					}),
					400
				)
			}
			return jsonResp(JSON.stringify({ error: "Not found" }), 404)
		}

		const rendered = render(
			<AhademyI18nProvider initialLocale="vi">
				<AuthLoginScreen
					locale="vi"
					authClientOptions={{ fetchImpl: fakeFetch }}
					onSignInSuccess={() => {}}
				/>
			</AhademyI18nProvider>
		)

		const emailInput = rendered.container.querySelector(
			'[data-slot="auth-email-input"]'
		)
		const passwordInput = rendered.container.querySelector(
			'[data-slot="auth-password-input"]'
		)
		const form = rendered.container.querySelector(
			'[data-slot="auth-tanstack-form"]'
		)
		fireEvent.change(emailInput!, { target: { value: "valid@ahademy.vn" } })
		fireEvent.change(passwordInput!, { target: { value: "password1234" } })
		fireEvent.submit(form!)

		await waitFor(() => {
			const alert = rendered.container.querySelector(
				'[data-slot="auth-error-alert"]'
			)
			expect(alert).not.toBeNull()
			expect(alert?.textContent).toBe("Invalid email format")
			expect(alert?.textContent).not.toContain("email dùng một lần")
		})

		const googleBtn = rendered.container.querySelector<HTMLButtonElement>(
			'[data-slot="auth-oauth-google-btn"]'
		)!
		await waitFor(() => {
			expect(googleBtn.disabled).toBe(false)
		})
		fireEvent.click(googleBtn)
		fireEvent.click(googleBtn)

		await waitFor(() => {
			expect(socialCalls).toBe(1)
		})
		expect(googleBtn.disabled).toBe(true)

		resolveSocial(
			jsonResp(
				JSON.stringify({ code: "GOOGLE_OAUTH_UNAVAILABLE", message: "Google not configured" }),
				400
			)
		)
		await waitFor(() => {
			expect(googleBtn.disabled).toBe(false)
		})
		rendered.unmount()
	})
})
