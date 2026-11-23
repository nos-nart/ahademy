import {
	AhademyBrandMark,
	Badge,
	Button,
	ButtonGroup,
	Popover,
	StatusDot
} from "@ahademy/ui"
import { useAtomSet, useAtomValue } from "@effect/atom-react"
import { Atom } from "effect/reactivity"
import { ChevronDown, RefreshCw } from "lucide-react"
import { useMemo } from "react"
import { type I18nMessages, useI18n } from "../../i18n"
import {
	type AhademySystemHealthOptions,
	type AhademySystemHealthSnapshot,
	type AhademySystemStatusKind,
	checkAhademySystemHealth
} from "../../shared/rpc-client"
import type { AhademyTheme } from "../identity/UserSettingsScreen"

export type FooterNavTab =
	| "learn"
	| "applications"
	| "exam"
	| "progress"
	| "community"
	| "studio"
	| "schedule"
	| "tutor"
	| "admin"

export type FooterActiveTab =
	| FooterNavTab
	| "settings"
	| "login"
	| "onboarding"

const FOOTER_NAV_TABS: ReadonlyArray<FooterNavTab> = [
	"learn",
	"applications",
	"exam",
	"progress",
	"community",
	"studio",
	"schedule",
	"tutor",
	"admin"
]

const INITIAL_SYSTEM_HEALTH_SNAPSHOT: AhademySystemHealthSnapshot = {
	status: "checking",
	apiReachable: false,
	browserOnline: true,
	serviceName: null,
	latencyMs: null,
	checkedAtIso: null
}

const STATUS_DOT_BY_KIND = {
	checking: "away",
	operational: "online",
	local_only: "away",
	offline: "offline"
} as const satisfies Readonly<
	Record<AhademySystemStatusKind, "online" | "offline" | "away" | "busy">
>

const resolveFooterStatusLabel = (
	status: AhademySystemStatusKind,
	footerMessages: I18nMessages["footer"]
): string => {
	switch (status) {
		case "checking":
			return footerMessages.statusChecking
		case "operational":
			return footerMessages.statusOperational
		case "local_only":
			return footerMessages.statusLocalOnly
		case "offline":
			return footerMessages.statusOffline
	}
}

export interface AhademyFooterProps {
	readonly activeTab: FooterActiveTab
	readonly theme: AhademyTheme
	readonly showAdminNav?: boolean | undefined
	readonly containerClassName?: string | undefined
	readonly healthCheckOptions?: AhademySystemHealthOptions | undefined
	readonly initialHealthSnapshot?: AhademySystemHealthSnapshot | undefined
	readonly onSelectTab: (tab: FooterActiveTab) => void
	readonly onSelectTheme: (theme: AhademyTheme) => void
}

export function AhademyFooter({
	activeTab,
	theme,
	showAdminNav = false,
	containerClassName = "mx-auto w-full max-w-6xl px-4 sm:px-6",
	healthCheckOptions,
	initialHealthSnapshot,
	onSelectTab,
	onSelectTheme
}: AhademyFooterProps) {
	const { locale, setLocale, t } = useI18n()
	const footerTabs = FOOTER_NAV_TABS.filter(
		(tab) => tab !== "admin" || showAdminNav
	)

	const refreshTickAtom = useMemo(() => Atom.make(0), [])
	const healthAtom = useMemo(
		() =>
			Atom.make<AhademySystemHealthSnapshot>(
				initialHealthSnapshot ?? INITIAL_SYSTEM_HEALTH_SNAPSHOT
			),
		[initialHealthSnapshot]
	)
	const healthSyncAtom = useMemo(
		() =>
			Atom.make((get) => {
				const tick = get(refreshTickAtom)
				if (
					initialHealthSnapshot !== undefined ||
					globalThis.window === undefined
				) {
					return tick
				}
				let disposed = false
				const runProbe = async () => {
					const next = await checkAhademySystemHealth(healthCheckOptions)
					if (!disposed) {
						get.set(healthAtom, next)
					}
				}
				void runProbe()

				const handleConnectivityChange = () => {
					void runProbe()
				}
				globalThis.window.addEventListener("online", handleConnectivityChange)
				globalThis.window.addEventListener("offline", handleConnectivityChange)
				get.addFinalizer(() => {
					disposed = true
					globalThis.window.removeEventListener(
						"online",
						handleConnectivityChange
					)
					globalThis.window.removeEventListener(
						"offline",
						handleConnectivityChange
					)
				})
				return tick
			}),
		[healthAtom, healthCheckOptions, initialHealthSnapshot, refreshTickAtom]
	)
	useAtomValue(healthSyncAtom)
	const health = useAtomValue(healthAtom)
	const setHealth = useAtomSet(healthAtom)
	const setRefreshTick = useAtomSet(refreshTickAtom)

	const handleRecheck = () => {
		setHealth((prev) => ({
			...prev,
			status: "checking"
		}))
		setRefreshTick((prev) => prev + 1)
	}

	const statusDot = STATUS_DOT_BY_KIND[health.status]
	const statusLabel = resolveFooterStatusLabel(health.status, t.footer)
	const isChecking = health.status === "checking"

	return (
		<footer
			aria-label={t.footer.ariaLabel}
			data-slot="app-footer"
			className="relative mt-auto overflow-hidden border-t border-border/80 bg-[linear-gradient(180deg,var(--color-background)_0%,var(--color-paper-warm)_36%,#e8f4f6_72%,#dff0f5_100%)] dark:bg-[linear-gradient(180deg,var(--color-background)_0%,#131822_38%,#18212f_74%,#151d2b_100%)]"
		>
			<div
				data-slot="app-container"
				className={`${containerClassName} relative z-10 pt-10 pb-4 sm:pt-12`}
			>
				<div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
					<div className="space-y-4 lg:col-span-4">
						<div className="flex flex-wrap items-center gap-2.5">
							<AhademyBrandMark size="md" />
							<span className="font-serif text-xl font-bold tracking-tight text-foreground">
								{t.brand.name}
							</span>
							<Badge variant="secondary">{t.brand.badge}</Badge>
						</div>
						<p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
							{t.brand.tagline}
						</p>

						<div className="pt-0.5">
							<Popover.Root>
								<Popover.Trigger
									type="button"
									aria-label={t.footer.statusAria}
									data-slot="footer-system-status"
									data-status={health.status}
									className="group inline-flex max-w-full items-center gap-2 rounded-full border border-border/90 bg-card/85 px-3 py-1.5 text-xs font-medium text-foreground backdrop-blur-xs transition-[color,border-color,background-color] duration-150 hover:border-primary-border hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
								>
									<StatusDot size="sm" status={statusDot} />
									<span className="truncate">{statusLabel}</span>
									{health.latencyMs !== null && (
										<span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
											{health.latencyMs}ms
										</span>
									)}
									<ChevronDown
										className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-data-popup-open:rotate-180"
										aria-hidden="true"
									/>
								</Popover.Trigger>
								<Popover.Content
									align="start"
									side="bottom"
									sideOffset={8}
									data-slot="footer-system-status-popover"
									className="w-[min(19rem,calc(100vw-2rem))] p-3.5"
								>
									<div className="flex items-center justify-between gap-2 border-b border-border/70 pb-2.5">
										<p className="text-xs font-bold text-foreground">
											{t.footer.statusPanelTitle}
										</p>
										<Button
											type="button"
											size="xs"
											variant="ghost"
											data-slot="footer-system-status-recheck"
											disabled={isChecking}
											onClick={handleRecheck}
											className="gap-1 px-2 text-[11px]"
										>
											<RefreshCw
												className={
													isChecking ? "size-3 animate-spin" : "size-3"
												}
												aria-hidden="true"
											/>
											<span>{t.footer.statusRecheck}</span>
										</Button>
									</div>

									<ul className="mt-2.5 divide-y divide-border/60 text-xs">
										<li className="flex items-center justify-between gap-3 py-2">
											<span className="text-muted-foreground">
												{t.footer.statusWebLabel}
											</span>
											<span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-foreground">
												<StatusDot
													size="sm"
													status={health.browserOnline ? "online" : "offline"}
												/>
												<span>
													{health.browserOnline
														? t.footer.statusStateOnline
														: t.footer.statusStateOffline}
												</span>
											</span>
										</li>
										<li className="flex items-center justify-between gap-3 py-2">
											<span className="text-muted-foreground">
												{t.footer.statusApiLabel}
											</span>
											<span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-foreground">
												<StatusDot
													size="sm"
													status={
														health.apiReachable
															? "online"
															: health.browserOnline
																? "away"
																: "offline"
													}
												/>
												<span className="tabular-nums">
													{health.apiReachable && health.latencyMs !== null
														? `${t.footer.statusStateOnline} · ${health.latencyMs}ms`
														: health.browserOnline
															? t.footer.statusStateLocal
															: t.footer.statusStateOffline}
												</span>
											</span>
										</li>
										<li className="flex items-center justify-between gap-3 pt-2 pb-0.5">
											<span className="text-muted-foreground">
												{t.footer.statusAiLabel}
											</span>
											<span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-foreground">
												<StatusDot size="sm" status="online" />
												<span>{t.footer.statusStateByok}</span>
											</span>
										</li>
									</ul>
								</Popover.Content>
							</Popover.Root>
						</div>
					</div>

					<div className="space-y-3 lg:col-span-3">
						<h3 className="text-xs font-bold tracking-wide text-foreground">
							{t.footer.methodologyTitle}
						</h3>
						<ul className="space-y-2 text-xs leading-relaxed text-muted-foreground">
							<li>{t.footer.step1}</li>
							<li>{t.footer.step2}</li>
							<li>{t.footer.step3}</li>
							<li>{t.footer.step4}</li>
						</ul>
					</div>

					<div className="space-y-3 lg:col-span-2">
						<h3 className="text-xs font-bold tracking-wide text-foreground">
							{t.footer.navigationTitle}
						</h3>
						<ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-1">
							{footerTabs.map((tab) => (
								<li key={tab}>
									<button
										type="button"
										onClick={() => onSelectTab(tab)}
										className={
											activeTab === tab
												? "font-semibold text-accent-ink underline underline-offset-4"
												: "text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground"
										}
									>
										{t.nav[tab]}
									</button>
								</li>
							))}
						</ul>
					</div>

					<div className="space-y-3 lg:col-span-3">
						<h3 className="text-xs font-bold tracking-wide text-foreground">
							{t.footer.stackTitle}
						</h3>
						<ul className="space-y-2 text-xs leading-relaxed text-muted-foreground">
							<li>{t.footer.stackR2}</li>
							<li>{t.footer.stackDb}</li>
							<li>{t.footer.stackByok}</li>
						</ul>
					</div>
				</div>

				<div className="mt-8 flex flex-col gap-4 border-t border-border/70 pt-5 text-xs text-muted-foreground md:flex-row md:flex-wrap md:items-center md:justify-between">
					<p>{t.footer.copyright}</p>

					<div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
						<div className="flex items-center gap-2">
							<span>{t.nav.languageLabel}</span>
							<ButtonGroup aria-label={t.nav.languageLabel}>
								<Button
									type="button"
									size="xs"
									variant={locale === "vi" ? "default" : "secondary"}
									onClick={() => setLocale("vi")}
								>
									VI · {t.nav.viLabel}
								</Button>
								<Button
									type="button"
									size="xs"
									variant={locale === "en" ? "default" : "secondary"}
									onClick={() => setLocale("en")}
								>
									EN · {t.nav.enLabel}
								</Button>
							</ButtonGroup>
						</div>

						<div className="flex items-center gap-2">
							<span>{t.nav.themeLabel}</span>
							<ButtonGroup aria-label={t.nav.themeLabel}>
								<Button
									type="button"
									size="xs"
									variant={theme === "light" ? "default" : "secondary"}
									onClick={() => onSelectTheme("light")}
								>
									{t.nav.lightLabel}
								</Button>
								<Button
									type="button"
									size="xs"
									variant={theme === "dark" ? "default" : "secondary"}
									onClick={() => onSelectTheme("dark")}
								>
									{t.nav.darkLabel}
								</Button>
								<Button
									type="button"
									size="xs"
									variant={theme === "system" ? "default" : "secondary"}
									onClick={() => onSelectTheme("system")}
								>
									{t.nav.systemLabel}
								</Button>
							</ButtonGroup>
						</div>
					</div>
				</div>
			</div>

			<div
				data-slot="footer-illustration-band"
				className="relative mx-auto w-full max-w-5xl px-2 pt-3 sm:px-6 lg:px-8"
			>
				<p
					data-slot="footer-illustration-caption"
					className="mb-1 text-center text-[11px] font-medium italic text-muted-foreground"
				>
					{t.footer.illustrationCaption}
				</p>
				<div className="relative overflow-hidden">
					<img
						src="/illustrations/footer-stem-funny.webp"
						alt={t.footer.illustrationAlt}
						width={1440}
						height={660}
						loading="lazy"
						decoding="async"
						data-slot="footer-illustration-day"
						className="pointer-events-none mx-auto block h-auto w-full max-w-4xl select-none object-contain object-bottom [mask-image:linear-gradient(to_bottom,transparent_0%,black_20%,black_100%),linear-gradient(to_right,transparent_0%,black_5%,black_95%,transparent_100%)] [mask-composite:intersect] dark:hidden"
					/>
					<img
						src="/illustrations/footer-stem-funny-dark.webp"
						alt={t.footer.illustrationAlt}
						width={1440}
						height={660}
						loading="lazy"
						decoding="async"
						data-slot="footer-illustration-night"
						className="pointer-events-none mx-auto hidden h-auto w-full max-w-4xl select-none object-contain object-bottom [mask-image:linear-gradient(to_bottom,transparent_0%,black_20%,black_100%),linear-gradient(to_right,transparent_0%,black_5%,black_95%,transparent_100%)] [mask-composite:intersect] dark:block"
					/>
				</div>
			</div>
		</footer>
	)
}
