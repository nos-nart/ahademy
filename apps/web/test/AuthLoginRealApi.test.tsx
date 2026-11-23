// @vitest-environment jsdom
import { fireEvent, render, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vite-plus/test"
import { AuthLoginScreen } from "../src/domains/identity/AuthLoginScreen"
import { AhademyI18nProvider } from "../src/i18n"
import { createAhademyMemoryRouter } from "../src/router"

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
					message: "Invalid email"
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
})
