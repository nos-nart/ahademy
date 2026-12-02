import { describe, expect, it } from "@effect/vitest"
import { Effect, Exit, Layer, Option, Scope } from "effect"
import {
	MailService,
	makeMailServiceLayer,
	makeTestMailServiceLayer,
	type NodemailerAdapter
} from "../src/mail-service"

describe("@ahademy/auth MailService", () => {
	it.effect("auto-creates and reuses one Ethereal inbox in development, caps dev previews at 50, and closes transport on scope exit", () =>
		Effect.gen(function*() {
			let createTestAccountCalls = 0
			let closeCalls = 0
			let sendSeq = 0

			const fakeAdapter: NodemailerAdapter = {
				createTestAccount: async () => {
					createTestAccountCalls += 1
					return {
						user: "ethereal-dev@ethereal.email",
						pass: "ethereal-secret",
						smtp: {
							host: "smtp.ethereal.email",
							port: 587,
							secure: false
						}
					}
				},
				createTransport: () => ({
					sendMail: async () => {
						sendSeq += 1
						const messageId = `ethereal-msg-${String(sendSeq)}`
						return {
							messageId,
							previewUrl: `https://ethereal.email/message/${messageId}`
						}
					},
					close: () => {
						closeCalls += 1
					}
				})
			}

			const layer = makeMailServiceLayer(
				{ NODE_ENV: "development" },
				fakeAdapter
			)
			const scope = yield* Scope.make()
			const services = yield* Layer.buildWithScope(layer, scope)
			const mailer = yield* Effect.gen(function*() {
				return yield* MailService
			}).pipe(Effect.provide(services))

			for (let idx = 1; idx <= 52; idx += 1) {
				const receipt = yield* mailer.sendMail({
					to: `Student${String(idx)}@Ahademy.vn`,
					subject: "Sign in to Ahademy",
					html: "<p>Magic link</p>"
				})
				expect(receipt.previewUrl).toBe(
					`https://ethereal.email/message/ethereal-msg-${String(idx)}`
				)
			}

			expect(createTestAccountCalls).toBe(1)

			const oldestEvicted = yield* mailer.getLatestDevPreview(
				"student1@ahademy.vn"
			)
			expect(Option.isNone(oldestEvicted)).toBe(true)

			const newestStored = yield* mailer.getLatestDevPreview(
				"student52@ahademy.vn"
			)
			expect(Option.isSome(newestStored)).toBe(true)
			if (Option.isSome(newestStored)) {
				expect(newestStored.value.previewUrl).toBe(
					"https://ethereal.email/message/ethereal-msg-52"
				)
			}

			yield* Scope.close(scope, Exit.void)
			expect(closeCalls).toBe(1)
		})
	)

	it.effect("uses explicit SMTP credentials when provided without calling createTestAccount", () =>
		Effect.gen(function*() {
			let createTestAccountCalls = 0
			let capturedHost = ""
			let capturedPort = 0

			const fakeAdapter: NodemailerAdapter = {
				createTestAccount: async () => {
					createTestAccountCalls += 1
					throw new Error("should not call createTestAccount")
				},
				createTransport: (options) => {
					capturedHost = options.host
					capturedPort = options.port
					return {
						sendMail: async () => ({ messageId: "smtp-msg-1" }),
						close: () => {}
					}
				}
			}

			const receipt = yield* Effect.gen(function*() {
				const mailer = yield* MailService
				return yield* mailer.sendMail({
					to: "learner@ahademy.vn",
					subject: "Sign in",
					html: "<p>Link</p>"
				})
			}).pipe(
				Effect.provide(
					makeMailServiceLayer(
						{
							NODE_ENV: "production",
							SMTP_HOST: "smtp.example.com",
							SMTP_PORT: 465,
							SMTP_USER: "postmaster",
							SMTP_PASS: "secret-pass",
							SMTP_SECURE: true
						},
						fakeAdapter
					)
				)
			)

			expect(createTestAccountCalls).toBe(0)
			expect(capturedHost).toBe("smtp.example.com")
			expect(capturedPort).toBe(465)
			expect(receipt.messageId).toBe("smtp-msg-1")
			expect(receipt.previewUrl).toBeUndefined()
		})
	)

	it.effect("fails with SMTP_NOT_CONFIGURED outside development when SMTP vars are missing", () =>
		Effect.gen(function*() {
			const error = yield* Effect.flip(
				Effect.gen(function*() {
					const mailer = yield* MailService
					return yield* mailer.sendMail({
						to: "learner@ahademy.vn",
						subject: "Sign in",
						html: "<p>Link</p>"
					})
				}).pipe(
					Effect.provide(makeMailServiceLayer({ NODE_ENV: "production" }))
				)
			)

			expect(error._tag).toBe("MailDeliveryError")
			expect(error.reason).toBe("SMTP_NOT_CONFIGURED")
		})
	)

	it.effect("records messages and synthetic dev previews in makeTestMailServiceLayer", () =>
		Effect.gen(function*() {
			const testMail = makeTestMailServiceLayer()
			const receipt = yield* Effect.gen(function*() {
				const mailer = yield* MailService
				const sent = yield* mailer.sendMail({
					to: "demo@ahademy.vn",
					subject: "Magic Link",
					html: "<p>Verify</p>"
				})
				const preview = yield* mailer.getLatestDevPreview("DEMO@ahademy.vn")
				expect(Option.isSome(preview)).toBe(true)
				return sent
			}).pipe(Effect.provide(testMail.layer))

			expect(receipt.previewUrl).toBe("https://ethereal.email/message/test-1")
			const allSent = yield* testMail.getSentMessages()
			expect(allSent).toHaveLength(1)
			expect(allSent[0]?.to).toBe("demo@ahademy.vn")
		})
	)

	it.effect(
		"does not permanently cache transient ETHEREAL_ACCOUNT_ERROR and recovers on subsequent sendMail",
		() =>
			Effect.gen(function*() {
				let createTestAccountCalls = 0
				let sendCalls = 0

				const flakyAdapter: NodemailerAdapter = {
					createTestAccount: async () => {
						createTestAccountCalls += 1
						if (createTestAccountCalls === 1) {
							throw new Error("Ethereal upstream timeout")
						}
						return {
							user: "recovered@ethereal.email",
							pass: "secret",
							smtp: {
								host: "smtp.ethereal.email",
								port: 587,
								secure: false
							}
						}
					},
					createTransport: () => ({
						sendMail: async () => {
							sendCalls += 1
							return {
								messageId: `recovered-msg-${String(sendCalls)}`,
								previewUrl: `https://ethereal.email/message/recovered-${String(sendCalls)}`
							}
						},
						close: () => {}
					})
				}

				const layer = makeMailServiceLayer(
					{ NODE_ENV: "development" },
					flakyAdapter
				)

				yield* Effect.gen(function*() {
					const mailer = yield* MailService
					const firstError = yield* Effect.flip(
						mailer.sendMail({
							to: "retry@ahademy.vn",
							subject: "Attempt 1",
							html: "<p>Try 1</p>"
						})
					)
					expect(firstError._tag).toBe("MailDeliveryError")
					expect(firstError.reason).toBe("ETHEREAL_ACCOUNT_ERROR")

					const secondReceipt = yield* mailer.sendMail({
						to: "retry@ahademy.vn",
						subject: "Attempt 2",
						html: "<p>Try 2</p>"
					})
					expect(secondReceipt.messageId).toBe("recovered-msg-1")

					const thirdReceipt = yield* mailer.sendMail({
						to: "retry@ahademy.vn",
						subject: "Attempt 3",
						html: "<p>Try 3</p>"
					})
					expect(thirdReceipt.messageId).toBe("recovered-msg-2")
				}).pipe(Effect.provide(layer))

				expect(createTestAccountCalls).toBe(2)
				expect(sendCalls).toBe(2)
			})
	)

	it.effect("falls back to defaultFrom when message.from is empty or whitespace-only", () =>
		Effect.gen(function*() {
			let capturedFrom = ""
			const fakeAdapter: NodemailerAdapter = {
				createTestAccount: async () => {
					throw new Error("should not call createTestAccount")
				},
				createTransport: () => ({
					sendMail: async (options) => {
						capturedFrom = options.from
						return { messageId: "smtp-msg-blank-from" }
					},
					close: () => {}
				})
			}

			yield* Effect.gen(function*() {
				const mailer = yield* MailService
				return yield* mailer.sendMail({
					from: "   ",
					to: "learner@ahademy.vn",
					subject: "Sign in",
					html: "<p>Link</p>"
				})
			}).pipe(
				Effect.provide(
					makeMailServiceLayer(
						{
							NODE_ENV: "production",
							EMAIL_FROM: "Ahademy <auth@ahademy.vn>",
							SMTP_HOST: "smtp.example.com",
							SMTP_PORT: 587,
							SMTP_USER: "postmaster",
							SMTP_PASS: "secret-pass"
						},
						fakeAdapter
					)
				)
			)

			expect(capturedFrom).toBe("Ahademy <auth@ahademy.vn>")
		})
	)
})
