import { ServerEnv } from "@ahademy/env/server"
import { Context, Effect, Layer, Option, Ref, Schema, Semaphore } from "effect"
import nodemailer from "nodemailer"

export const DEFAULT_EMAIL_FROM = "Ahademy <no-reply@ahademy.local>"
const MAX_DEV_PREVIEW_ENTRIES = 50

export const MailMessage = Schema.Struct({
	to: Schema.NonEmptyString,
	subject: Schema.NonEmptyString,
	html: Schema.NonEmptyString,
	text: Schema.optional(Schema.String),
	from: Schema.optional(Schema.String)
})
export type MailMessage = typeof MailMessage.Type

export const MailReceipt = Schema.Struct({
	messageId: Schema.String,
	previewUrl: Schema.optional(Schema.String),
	sentAtIso: Schema.String
})
export type MailReceipt = typeof MailReceipt.Type

export const MailDeliveryFailureReason = Schema.Literals([
	"SMTP_NOT_CONFIGURED",
	"ETHEREAL_ACCOUNT_ERROR",
	"TRANSPORT_SEND_ERROR"
])
export type MailDeliveryFailureReason = typeof MailDeliveryFailureReason.Type

export class MailDeliveryError extends Schema.TaggedError<MailDeliveryError>()(
	"MailDeliveryError",
	{
		reason: MailDeliveryFailureReason,
		message: Schema.String
	}
) {}

export interface Mailer {
	readonly sendMail: (
		message: MailMessage
	) => Effect.Effect<MailReceipt, MailDeliveryError>
	readonly getLatestDevPreview: (
		email: string
	) => Effect.Effect<Option.Option<MailReceipt>>
}

export class MailService extends Context.Service<MailService, Mailer>()(
	"@ahademy/auth/MailService"
) {}

export interface MailTransportConfig {
	readonly NODE_ENV: "development" | "production" | "test"
	readonly EMAIL_FROM?: string | undefined
	readonly SMTP_HOST?: string | undefined
	readonly SMTP_PORT?: number | undefined
	readonly SMTP_USER?: string | undefined
	readonly SMTP_PASS?: string | undefined
	readonly SMTP_SECURE?: boolean | undefined
}

export interface MailDispatchOptions {
	readonly from: string
	readonly to: string
	readonly subject: string
	readonly html: string
	readonly text?: string | undefined
}

export interface MailDispatchResult {
	readonly messageId?: string | undefined
	readonly previewUrl?: string | undefined
}

export interface MailTransporterHandle {
	readonly sendMail: (
		options: MailDispatchOptions
	) => Promise<MailDispatchResult>
	readonly close: () => void
}

export interface EtherealAccountCredentials {
	readonly user: string
	readonly pass: string
	readonly smtp: {
		readonly host: string
		readonly port: number
		readonly secure: boolean
	}
}

export interface NodemailerAdapter {
	readonly createTestAccount: () => Promise<EtherealAccountCredentials>
	readonly createTransport: (options: {
		readonly host: string
		readonly port: number
		readonly secure: boolean
		readonly auth: {
			readonly user: string
			readonly pass: string
		}
	}) => MailTransporterHandle
}

const DEFAULT_NODEMAILER_ADAPTER: NodemailerAdapter = {
	createTestAccount: async () => {
		const account = await nodemailer.createTestAccount()
		return {
			user: account.user,
			pass: account.pass,
			smtp: {
				host: account.smtp.host,
				port: account.smtp.port,
				secure: account.smtp.secure
			}
		}
	},
	createTransport: (options) => {
		const transport = nodemailer.createTransport({
			host: options.host,
			port: options.port,
			secure: options.secure,
			auth: options.auth
		})
		return {
			sendMail: async (mailOptions) => {
				const info = await transport.sendMail(mailOptions)
				const rawPreview = nodemailer.getTestMessageUrl(info)
				const messageId =
					info.messageId !== undefined && info.messageId.length > 0
						? info.messageId
						: undefined
				const previewUrl =
					rawPreview !== false && rawPreview.length > 0
						? rawPreview
						: undefined
				return { messageId, previewUrl }
			},
			close: () => {
				transport.close()
			}
		}
	}
}

const normalizeEmailKey = (email: string): string => email.trim().toLowerCase()

const isExplicitSmtpConfigured = (
	config: MailTransportConfig
): config is MailTransportConfig & {
	readonly SMTP_HOST: string
	readonly SMTP_USER: string
	readonly SMTP_PASS: string
} =>
	config.SMTP_HOST !== undefined &&
	config.SMTP_HOST.trim().length > 0 &&
	config.SMTP_USER !== undefined &&
	config.SMTP_USER.trim().length > 0 &&
	config.SMTP_PASS !== undefined &&
	config.SMTP_PASS.trim().length > 0

const recordBoundedDevPreview = (
	entries: ReadonlyArray<readonly [string, MailReceipt]>,
	emailKey: string,
	receipt: MailReceipt
): ReadonlyArray<readonly [string, MailReceipt]> => {
	const filtered = entries.filter(([key]) => key !== emailKey)
	const next: Array<readonly [string, MailReceipt]> = [
		...filtered,
		[emailKey, receipt]
	]
	if (next.length > MAX_DEV_PREVIEW_ENTRIES) {
		return next.slice(next.length - MAX_DEV_PREVIEW_ENTRIES)
	}
	return next
}

const buildReceipt = (
	messageId: string,
	previewUrl: string | undefined,
	sentAtIso: string
): MailReceipt => {
	if (previewUrl !== undefined && previewUrl.length > 0) {
		return { messageId, previewUrl, sentAtIso }
	}
	return { messageId, sentAtIso }
}

export const makeMailServiceLayer = (
	config: MailTransportConfig,
	adapter: NodemailerAdapter = DEFAULT_NODEMAILER_ADAPTER
): Layer.Layer<MailService> =>
	Layer.effect(
		MailService,
		Effect.gen(function*() {
			const devPreviewsRef = yield* Ref.make<
				ReadonlyArray<readonly [string, MailReceipt]>
			>([])
			const activeTransporterRef = yield* Ref.make<
				Option.Option<MailTransporterHandle>
			>(Option.none())

			yield* Effect.addFinalizer(() =>
				Ref.get(activeTransporterRef).pipe(
					Effect.flatMap(
						Option.match({
							onNone: () => Effect.void,
							onSome: (handle) => Effect.sync(() => handle.close())
						})
					)
				)
			)

			const transporterSemaphore = yield* Semaphore.make(1)

			const createFreshTransporter = Effect.gen(function*() {
				if (isExplicitSmtpConfigured(config)) {
					const port = config.SMTP_PORT ?? 587
					const secure = config.SMTP_SECURE ?? port === 465
					const handle = adapter.createTransport({
						host: config.SMTP_HOST.trim(),
						port,
						secure,
						auth: {
							user: config.SMTP_USER.trim(),
							pass: config.SMTP_PASS
						}
					})
					yield* Ref.set(activeTransporterRef, Option.some(handle))
					return handle
				}

				if (config.NODE_ENV !== "development") {
					return yield* new MailDeliveryError({
						reason: "SMTP_NOT_CONFIGURED",
						message:
							"SMTP_HOST, SMTP_USER, and SMTP_PASS must be configured outside development."
					})
				}

				const etherealAccount = yield* Effect.tryPromise({
					try: () => adapter.createTestAccount(),
					catch: (cause) =>
						new MailDeliveryError({
							reason: "ETHEREAL_ACCOUNT_ERROR",
							message: `Failed to create Ethereal Mail test account: ${String(cause)}`
						})
				})

				yield* Effect.logInfo(
					`[Ahademy Mail] Auto-created Ethereal Mail dev inbox: ${etherealAccount.user}`
				)

				const handle = adapter.createTransport({
					host: etherealAccount.smtp.host,
					port: etherealAccount.smtp.port,
					secure: etherealAccount.smtp.secure,
					auth: {
						user: etherealAccount.user,
						pass: etherealAccount.pass
					}
				})
				yield* Ref.set(activeTransporterRef, Option.some(handle))
				return handle
			})

			const resolveTransporter = transporterSemaphore.withPermits(1)(
				Effect.gen(function*() {
					const cached = yield* Ref.get(activeTransporterRef)
					if (Option.isSome(cached)) {
						return cached.value
					}
					return yield* createFreshTransporter
				})
			)

			const rawEmailFrom = config.EMAIL_FROM?.trim()
			const defaultFrom =
				rawEmailFrom !== undefined && rawEmailFrom.length > 0
					? rawEmailFrom
					: DEFAULT_EMAIL_FROM

			return MailService.of({
				sendMail: Effect.fn("MailService.sendMail")(function*(message) {
					const transporter = yield* resolveTransporter
					const explicitFrom = message.from?.trim()
					const dispatchOptions: MailDispatchOptions = {
						from:
							explicitFrom !== undefined && explicitFrom.length > 0
								? explicitFrom
								: defaultFrom,
						to: message.to,
						subject: message.subject,
						html: message.html,
						text: message.text
					}

					const info = yield* Effect.tryPromise({
						try: () => transporter.sendMail(dispatchOptions),
						catch: (cause) =>
							new MailDeliveryError({
								reason: "TRANSPORT_SEND_ERROR",
								message: `Failed to deliver email: ${String(cause)}`
							})
					})

					const previewUrl =
						info.previewUrl !== undefined && info.previewUrl.length > 0
							? info.previewUrl
							: undefined
					const receipt = buildReceipt(
						info.messageId ?? `msg-${String(Date.now())}`,
						previewUrl,
						new Date().toISOString()
					)

					if (previewUrl !== undefined) {
						yield* Effect.logInfo(
							`[Ahademy Mail] Ethereal preview for ${message.to}: ${previewUrl}`
						)
						if (config.NODE_ENV === "development") {
							yield* Ref.update(devPreviewsRef, (entries) =>
								recordBoundedDevPreview(
									entries,
									normalizeEmailKey(message.to),
									receipt
								)
							)
						}
					}

					return receipt
				}),
				getLatestDevPreview: Effect.fn("MailService.getLatestDevPreview")(
					function*(email) {
						if (config.NODE_ENV !== "development") {
							return Option.none()
						}
						const targetKey = normalizeEmailKey(email)
						const entries = yield* Ref.get(devPreviewsRef)
						const found = entries.find(([key]) => key === targetKey)
						return found !== undefined ? Option.some(found[1]) : Option.none()
					}
				)
			})
		})
	)

export const MailServiceLive: Layer.Layer<MailService, never, ServerEnv> =
	Layer.unwrap(
		Effect.gen(function*() {
			const env = yield* ServerEnv
			return makeMailServiceLayer({
				NODE_ENV: env.NODE_ENV,
				EMAIL_FROM: env.EMAIL_FROM,
				SMTP_HOST: env.SMTP_HOST,
				SMTP_PORT: env.SMTP_PORT,
				SMTP_USER: env.SMTP_USER,
				SMTP_PASS: env.SMTP_PASS,
				SMTP_SECURE: env.SMTP_SECURE
			})
		})
	)

export interface TestMailServiceHandle {
	readonly layer: Layer.Layer<MailService>
	readonly getSentMessages: () => Effect.Effect<ReadonlyArray<MailMessage>>
}

export const makeTestMailServiceLayer = (options?: {
	readonly enableDevPreview?: boolean | undefined
}): TestMailServiceHandle => {
	const sentMessages: Array<MailMessage> = []
	const previews = new Map<string, MailReceipt>()
	const enableDevPreview = options?.enableDevPreview ?? true

	const layer = Layer.sync(MailService, () =>
		MailService.of({
			sendMail: Effect.fn("TestMailService.sendMail")(function*(message) {
				return yield* Effect.sync(() => {
					const seq = sentMessages.length + 1
					sentMessages.push(message)
					const previewUrl = enableDevPreview
						? `https://ethereal.email/message/test-${String(seq)}`
						: undefined
					const receipt = buildReceipt(
						`test-msg-${String(seq)}`,
						previewUrl,
						new Date().toISOString()
					)
					if (enableDevPreview) {
						previews.set(normalizeEmailKey(message.to), receipt)
					}
					return receipt
				})
			}),
			getLatestDevPreview: Effect.fn("TestMailService.getLatestDevPreview")(
				function*(email) {
					return yield* Effect.sync(() => {
						if (!enableDevPreview) {
							return Option.none<MailReceipt>()
						}
						const found = previews.get(normalizeEmailKey(email))
						return found !== undefined
							? Option.some(found)
							: Option.none<MailReceipt>()
					})
				}
			)
		})
	)

	return {
		layer,
		getSentMessages: () => Effect.sync(() => [...sentMessages])
	}
}
