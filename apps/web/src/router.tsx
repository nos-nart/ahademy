import {
	type AdminGuardActor,
	evaluateAdminRouteGuard,
	StudyStudioTabSchema
} from "@ahademy/domain"
import {
	createMemoryHistory,
	createRootRouteWithContext,
	createRoute,
	createRouter,
	Outlet,
	redirect,
	type ToOptions,
	useLocation,
	useMatch,
	useRouter
} from "@tanstack/react-router"
import { useAtomSet, useAtomValue } from "@effect/atom-react"
import { Schema } from "effect"
import { Atom } from "effect/reactivity"
import {
	type ReactElement,
	useCallback,
	useLayoutEffect,
	useMemo,
	useRef
} from "react"
import type {
	AdminWorkspaceSection,
	AhademyNavTab
} from "./AhademyAppShellCore"
import type { StudyStudioTab } from "./domains/curriculum/study-studio/ConceptStudyStudioSection"
import {
	buildOnboardingRedirectPath,
	type InternalRedirectPath,
	sanitizeInternalRedirectPath
} from "./domains/identity/redirect"
import {
	AhademyI18nProvider,
	type AhademyLocale,
	DEFAULT_LOCALE,
	extractLocaleFromPathname
} from "./i18n"
import { LazyAhademyAppShell } from "./LazyAhademyAppShell"
import { deLocalizeUrl, localizeUrl } from "./paraglide/runtime"

export { sanitizeInternalRedirectPath }

export interface AhademyRouterContext {
	readonly auth?: AdminGuardActor | undefined
	readonly resolveAuth?:
		| (() => Promise<AdminGuardActor | undefined>)
		| undefined
	readonly locale: AhademyLocale
	readonly getActiveLocale?: (() => AhademyLocale) | undefined
	readonly onLocaleChange?: ((next: AhademyLocale) => void) | undefined
}

export interface AhademyRouterOptions {
	readonly auth?: AdminGuardActor | undefined
	readonly adminGuardActor?: AdminGuardActor | undefined
	readonly resolveAuth?:
		| (() => Promise<AdminGuardActor | undefined>)
		| undefined
}

export interface LearnRouteSearch {
	readonly adminDenied?:
		| "unauthenticated"
		| "forbidden_role"
		| "banned"
		| undefined
	readonly redirect?: InternalRedirectPath | undefined
}

export interface LoginRouteSearch {
	readonly redirect?: InternalRedirectPath | undefined
	readonly error?: string | undefined
}

export function validateLoginRouteSearch(
	search: Record<string, unknown>
): LoginRouteSearch {
	const rawRedirect = search["redirect"]
	const redirectTarget =
		rawRedirect !== undefined &&
		!(typeof rawRedirect === "string" && rawRedirect.trim().length === 0)
			? sanitizeInternalRedirectPath(rawRedirect)
			: undefined
	const rawError = search["error"]
	const errorCode =
		typeof rawError === "string" && rawError.trim().length > 0
			? rawError.trim()
			: undefined
	return {
		...(redirectTarget !== undefined ? { redirect: redirectTarget } : {}),
		...(errorCode !== undefined ? { error: errorCode } : {})
	}
}

export function validateLearnRouteSearch(
	search: Record<string, unknown>
): LearnRouteSearch {
	const rawDenied = search["adminDenied"]
	const adminDenied =
		rawDenied === "unauthenticated" ||
		rawDenied === "forbidden_role" ||
		rawDenied === "banned"
			? rawDenied
			: undefined
	const rawRedirect = search["redirect"]
	const redirectTarget =
		typeof rawRedirect === "string" && rawRedirect.trim().length > 0
			? sanitizeInternalRedirectPath(rawRedirect)
			: undefined
	return {
		...(adminDenied !== undefined ? { adminDenied } : {}),
		...(redirectTarget !== undefined ? { redirect: redirectTarget } : {})
	}
}

export async function enforceAdminRouteBeforeLoad({
	context,
	location
}: {
	readonly context: AhademyRouterContext
	readonly location: { readonly href: string }
}): Promise<{
	readonly adminGuardDecision: { readonly allowed: true }
	readonly resolvedAuth: AdminGuardActor | undefined
}> {
	const effectiveActor =
		context.auth !== undefined
			? context.auth
			: context.resolveAuth !== undefined
				? await context.resolveAuth()
				: undefined
	const urlLocale = extractLocaleFromPathname(location.href)
	const effectiveLocale =
		urlLocale ?? context.getActiveLocale?.() ?? context.locale
	const decision = evaluateAdminRouteGuard(effectiveActor, effectiveLocale)
	if (!decision.allowed) {
		throw redirect({
			to: "/",
			search: {
				adminDenied: decision.reason,
				redirect: sanitizeInternalRedirectPath(location.href)
			}
		})
	}
	return {
		adminGuardDecision: decision,
		resolvedAuth: effectiveActor
	}
}

const TAB_TO_PATH: Record<
	AhademyNavTab,
	| "/"
	| "/applications"
	| "/exam"
	| "/progress"
	| "/community"
	| "/studio"
	| "/schedule"
	| "/tutor"
	| "/admin"
	| "/settings"
	| "/login"
	| "/onboarding"
> = {
	learn: "/",
	applications: "/applications",
	exam: "/exam",
	progress: "/progress",
	community: "/community",
	studio: "/studio",
	schedule: "/schedule",
	tutor: "/tutor",
	admin: "/admin",
	settings: "/settings",
	login: "/login",
	onboarding: "/onboarding"
}

const decodeStudioToolOption = Schema.decodeUnknownOption(StudyStudioTabSchema)

export function normalizeStudioToolRouteParam(
	rawTool: string | undefined
): StudyStudioTab {
	const decoded = decodeStudioToolOption(rawTool)
	return decoded._tag === "Some" ? decoded.value : "flashcards"
}

export const ADMIN_SECTION_TO_PATH: Record<
	AdminWorkspaceSection,
	"/admin/lessons" | "/admin/exams" | "/admin/storage" | "/admin/moderation"
> = {
	lessons: "/admin/lessons",
	exams: "/admin/exams",
	storage: "/admin/storage",
	moderation: "/admin/moderation"
}

function trimTrailingSlashes(pathname: string): string {
	if (pathname.length <= 1) {
		return pathname
	}
	const trimmed = pathname.replace(/\/+$/, "")
	return trimmed.length === 0 ? "/" : trimmed
}

function normalizeComparableHref(href: string): string {
	const queryIndex = href.indexOf("?")
	const hashIndex = href.indexOf("#")
	const splitIndex =
		queryIndex === -1
			? hashIndex
			: hashIndex === -1
				? queryIndex
				: Math.min(queryIndex, hashIndex)
	if (splitIndex === -1) {
		return trimTrailingSlashes(href)
	}
	const pathname = trimTrailingSlashes(href.slice(0, splitIndex))
	return `${pathname}${href.slice(splitIndex)}`
}

function isSameRouterHref(currentHref: string, nextHref: string): boolean {
	return (
		normalizeComparableHref(currentHref) === normalizeComparableHref(nextHref)
	)
}

function navigateIfLocationChanged<const TTo extends string>(
	router: AhademyRouter,
	target: ToOptions<AhademyRouter, string, TTo>,
	viewTransition: boolean
): void {
	const nextLocation = router.buildLocation<
		AhademyRouter,
		TTo,
		string,
		string,
		"."
	>(Object.assign({}, target, { _includeValidateSearch: true }))
	if (isSameRouterHref(router.latestLocation.href, nextLocation.href)) {
		return
	}
	void router.navigate<AhademyRouter, TTo, string, string, ".">(
		Object.assign({}, target, { viewTransition })
	)
}

function navigateInternalPathIfChanged(
	router: AhademyRouter,
	targetPath: string
): void {
	const safePath = sanitizeInternalRedirectPath(targetPath)
	const parsedUrl = new URL(safePath, router.origin || "http://localhost")
	const nextLocation = router.parseLocation({
		href: safePath,
		pathname: parsedUrl.pathname,
		search: parsedUrl.search,
		hash: parsedUrl.hash,
		state: router.latestLocation.state
	})
	if (isSameRouterHref(router.latestLocation.href, nextLocation.href)) {
		return
	}
	void router.navigate({
		href: safePath,
		viewTransition: true
	})
}

function RootRouteComponent(): ReactElement {
	const router = useRouter()
	const publicHref = useLocation({
		select: (location) => location.publicHref
	})
	const contextLocale = rootRoute.useRouteContext({
		select: (context) => context.locale
	})
	const onLocaleChange = rootRoute.useRouteContext({
		select: (context) => context.onLocaleChange
	})
	const localeManuallyChangedAtom = useMemo(() => Atom.make(false), [])
	const localeManuallyChanged = useAtomValue(localeManuallyChangedAtom)
	const setLocaleManuallyChanged = useAtomSet(localeManuallyChangedAtom)
	const initialPublicHrefRef = useRef<string>(publicHref)
	const prevPublicHrefRef = useRef<string>(publicHref)

	const hasUrlOrLocaleChanged = localeManuallyChanged
	const explicitUrlLocale = extractLocaleFromPathname(publicHref)
	const resolvedUrlLocale = hasUrlOrLocaleChanged
		? (explicitUrlLocale ?? DEFAULT_LOCALE)
		: (explicitUrlLocale ?? contextLocale)

	useLayoutEffect(() => {
		const urlChangedFromInitial = publicHref !== initialPublicHrefRef.current
		if (urlChangedFromInitial && !localeManuallyChanged) {
			setLocaleManuallyChanged(true)
			return
		}
		if (prevPublicHrefRef.current !== publicHref) {
			prevPublicHrefRef.current = publicHref
			onLocaleChange?.(resolvedUrlLocale)
		}
	}, [
		localeManuallyChanged,
		onLocaleChange,
		publicHref,
		resolvedUrlLocale,
		setLocaleManuallyChanged
	])

	const handleLocaleChange = useCallback(
		(nextLocale: AhademyLocale) => {
			setLocaleManuallyChanged(true)
			onLocaleChange?.(nextLocale)
			const localized = localizeUrl(
				new URL(router.latestLocation.href, "http://localhost"),
				{ locale: nextLocale }
			)
			const nextPublicHref = `${localized.pathname}${localized.search}${localized.hash}`
			if (nextPublicHref !== router.latestLocation.publicHref) {
				router.history.replace(nextPublicHref)
			}
		},
		[onLocaleChange, router, setLocaleManuallyChanged]
	)

	return (
		<AhademyI18nProvider
			initialLocale={resolvedUrlLocale}
			onLocaleChange={handleLocaleChange}
		>
			<Outlet />
		</AhademyI18nProvider>
	)
}

const rootRoute = createRootRouteWithContext<AhademyRouterContext>()({
	component: RootRouteComponent
})

function RoutedAhademyShell({
	initialTab,
	initialAdminSection = "exams",
	initialStudioTool = "flashcards",
	initialSelectedConceptId,
	loginRedirectTarget,
	adminDeniedReason
}: {
	readonly initialTab: AhademyNavTab
	readonly initialAdminSection?: AdminWorkspaceSection | undefined
	readonly initialStudioTool?: StudyStudioTab | undefined
	readonly initialSelectedConceptId?: string | undefined
	readonly loginRedirectTarget?: InternalRedirectPath | undefined
	readonly adminDeniedReason?:
		| "unauthenticated"
		| "forbidden_role"
		| "banned"
		| undefined
}): ReactElement {
	const router = useRouter()
	const auth = rootRoute.useRouteContext({
		select: (context) => context.auth
	})
	const adminResolvedAuth = useMatch({
		from: adminRoute.id,
		shouldThrow: false,
		select: (match) => match.context.resolvedAuth
	})
	const onboardingResolvedAuth = useMatch({
		from: onboardingRoute.id,
		shouldThrow: false,
		select: (match) => match.context.resolvedOnboardingAuth
	})
	const effectiveAdminGuardActor =
		adminResolvedAuth ?? onboardingResolvedAuth ?? auth
	const verifiedOnboardingAuth = onboardingResolvedAuth !== undefined

	const handleNavigateTab = useCallback(
		(tab: AhademyNavTab) => {
			navigateIfLocationChanged(router, { to: TAB_TO_PATH[tab] }, true)
		},
		[router]
	)
	const handleNavigateInternalPath = useCallback(
		(targetPath: string) => {
			navigateInternalPathIfChanged(router, targetPath)
		},
		[router]
	)
	const handleNavigateStudioTool = useCallback(
		(tool: StudyStudioTab) => {
			navigateIfLocationChanged(
				router,
				{
					to: "/studio/$tool",
					params: { tool }
				},
				false
			)
		},
		[router]
	)
	const handleNavigateConcept = useCallback(
		(conceptId: string) => {
			navigateIfLocationChanged(
				router,
				{
					to: "/learn/$conceptId",
					params: { conceptId }
				},
				true
			)
		},
		[router]
	)
	const handleNavigateArticle = useCallback(
		(articleId: string | undefined) => {
			if (articleId !== undefined) {
				navigateIfLocationChanged(
					router,
					{
						to: "/applications/$articleId",
						params: { articleId }
					},
					true
				)
			} else {
				navigateIfLocationChanged(router, { to: "/applications" }, true)
			}
		},
		[router]
	)
	const handleNavigateAdminSection = useCallback(
		(section: AdminWorkspaceSection) => {
			navigateIfLocationChanged(
				router,
				{ to: ADMIN_SECTION_TO_PATH[section] },
				true
			)
		},
		[router]
	)

	return (
		<LazyAhademyAppShell
			initialTab={initialTab}
			initialAdminSection={initialAdminSection}
			initialStudioTool={initialStudioTool}
			initialSelectedConceptId={initialSelectedConceptId}
			loginRedirectTarget={loginRedirectTarget}
			adminDeniedReason={adminDeniedReason}
			adminGuardActor={effectiveAdminGuardActor}
			verifiedOnboardingAuth={verifiedOnboardingAuth}
			onNavigateTab={handleNavigateTab}
			onNavigateInternalPath={handleNavigateInternalPath}
			onNavigateStudioTool={handleNavigateStudioTool}
			onNavigateConcept={handleNavigateConcept}
			onNavigateArticle={handleNavigateArticle}
			onNavigateAdminSection={handleNavigateAdminSection}
		/>
	)
}

const learnRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/",
	validateSearch: validateLearnRouteSearch,
	component: (): ReactElement => {
		const adminDenied = learnRoute.useSearch({
			select: (search) => search.adminDenied
		})
		return (
			<RoutedAhademyShell
				initialTab="learn"
				adminDeniedReason={adminDenied}
			/>
		)
	}
})

const learnConceptRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/learn/$conceptId",
	component: (): ReactElement => {
		const conceptId = learnConceptRoute.useParams({
			select: (params) => params.conceptId
		})
		return (
			<RoutedAhademyShell
				initialTab="learn"
				initialSelectedConceptId={conceptId}
			/>
		)
	}
})

const applicationsRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/applications",
	component: () => <RoutedAhademyShell initialTab="applications" />
})

const applicationArticleRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/applications/$articleId",
	component: (): ReactElement => {
		const articleId = applicationArticleRoute.useParams({
			select: (params) => params.articleId
		})
		return (
			<RoutedAhademyShell
				initialTab="applications"
				initialSelectedConceptId={articleId}
			/>
		)
	}
})

const examRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/exam",
	component: () => <RoutedAhademyShell initialTab="exam" />
})

const progressRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/progress",
	component: () => <RoutedAhademyShell initialTab="progress" />
})

const communityRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/community",
	component: () => <RoutedAhademyShell initialTab="community" />
})

function StudioLayoutRouteComponent(): ReactElement {
	const rawStudioTool = useMatch({
		from: studioToolRoute.id,
		shouldThrow: false,
		select: (match) => match.params.tool
	})
	const activeStudioTool = normalizeStudioToolRouteParam(rawStudioTool)
	return (
		<>
			<RoutedAhademyShell
				initialTab="studio"
				initialStudioTool={activeStudioTool}
			/>
			<Outlet />
		</>
	)
}

const studioRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/studio",
	component: StudioLayoutRouteComponent
})

const studioIndexRoute = createRoute({
	getParentRoute: () => studioRoute,
	path: "/",
	component: () => null
})

const studioToolRoute = createRoute({
	getParentRoute: () => studioRoute,
	path: "/$tool",
	component: () => null
})

const scheduleRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/schedule",
	component: () => <RoutedAhademyShell initialTab="schedule" />
})

const tutorRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/tutor",
	component: () => <RoutedAhademyShell initialTab="tutor" />
})

const adminRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/admin",
	beforeLoad: enforceAdminRouteBeforeLoad,
	component: () => <Outlet />
})

const adminIndexRoute = createRoute({
	getParentRoute: () => adminRoute,
	path: "/",
	component: () => (
		<RoutedAhademyShell initialTab="admin" initialAdminSection="exams" />
	)
})

const adminLessonsRoute = createRoute({
	getParentRoute: () => adminRoute,
	path: "/lessons",
	component: () => (
		<RoutedAhademyShell initialTab="admin" initialAdminSection="lessons" />
	)
})

const adminExamsRoute = createRoute({
	getParentRoute: () => adminRoute,
	path: "/exams",
	component: () => (
		<RoutedAhademyShell initialTab="admin" initialAdminSection="exams" />
	)
})

const adminStorageRoute = createRoute({
	getParentRoute: () => adminRoute,
	path: "/storage",
	component: () => (
		<RoutedAhademyShell initialTab="admin" initialAdminSection="storage" />
	)
})

const adminModerationRoute = createRoute({
	getParentRoute: () => adminRoute,
	path: "/moderation",
	component: () => (
		<RoutedAhademyShell initialTab="admin" initialAdminSection="moderation" />
	)
})

const settingsRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/settings",
	component: () => <RoutedAhademyShell initialTab="settings" />
})

const loginRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/login",
	validateSearch: validateLoginRouteSearch,
	beforeLoad: ({ location, search }): void => {
		const rawRedirect = (location.search as Record<string, unknown>)["redirect"]
		if (
			typeof rawRedirect === "string" &&
			rawRedirect.trim().length > 0 &&
			rawRedirect !== search.redirect
		) {
			throw redirect({
				to: "/login",
				search: {
					redirect: search.redirect ?? sanitizeInternalRedirectPath("/"),
					...(search.error !== undefined ? { error: search.error } : {})
				},
				replace: true
			})
		}
	},
	component: (): ReactElement => {
		const loginRedirect = loginRoute.useSearch({
			select: (search) => search.redirect
		})
		return (
			<RoutedAhademyShell
				initialTab="login"
				loginRedirectTarget={loginRedirect}
			/>
		)
	}
})

const onboardingRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/onboarding",
	validateSearch: validateLoginRouteSearch,
	beforeLoad: async ({
		context,
		search
	}): Promise<{
		readonly resolvedOnboardingAuth: AdminGuardActor | undefined
	}> => {
		if (context.auth !== undefined) {
			return { resolvedOnboardingAuth: context.auth }
		}
		if (context.resolveAuth !== undefined) {
			const resolved = await context.resolveAuth()
			if (resolved === undefined) {
				throw redirect({
					to: "/login",
					search: {
						redirect: buildOnboardingRedirectPath(search.redirect)
					}
				})
			}
			return { resolvedOnboardingAuth: resolved }
		}
		return { resolvedOnboardingAuth: undefined }
	},
	component: (): ReactElement => {
		const onboardingRedirect = onboardingRoute.useSearch({
			select: (search) => search.redirect
		})
		return (
			<RoutedAhademyShell
				initialTab="onboarding"
				loginRedirectTarget={onboardingRedirect}
			/>
		)
	}
})

export const ahademyRouteTree = rootRoute.addChildren([
	learnRoute,
	learnConceptRoute,
	applicationsRoute,
	applicationArticleRoute,
	examRoute,
	progressRoute,
	communityRoute,
	studioRoute.addChildren([studioIndexRoute, studioToolRoute]),
	scheduleRoute,
	tutorRoute,
	adminRoute.addChildren([
		adminIndexRoute,
		adminLessonsRoute,
		adminExamsRoute,
		adminStorageRoute,
		adminModerationRoute
	]),
	settingsRoute,
	loginRoute,
	onboardingRoute
])

function resolveRouterContext(
	locale: AhademyLocale,
	options?: AhademyRouterOptions,
	getActiveLocale?: () => AhademyLocale,
	onLocaleChange?: (next: AhademyLocale) => void
): AhademyRouterContext {
	const auth = options?.auth ?? options?.adminGuardActor
	return {
		locale,
		auth,
		resolveAuth: options?.resolveAuth,
		getActiveLocale,
		onLocaleChange
	}
}

interface SafeViewTransitionLocation {
	readonly href: string
	readonly publicHref: string
}

interface SafeViewTransitionRouter {
	isServer?: boolean | undefined
	shouldViewTransition?: unknown
	readonly latestLocation: SafeViewTransitionLocation
	readonly state: {
		readonly resolvedLocation?: SafeViewTransitionLocation | undefined
	}
	readonly options: {
		readonly defaultViewTransition?: unknown
	}
	startViewTransition: (fn: () => Promise<void>) => Promise<void>
}

interface DocumentViewTransitionHandle {
	readonly updateCallbackDone: Promise<void>
	readonly ready?: Promise<void> | undefined
	readonly finished?: Promise<void> | undefined
}

function isIgnorableViewTransitionAbort(cause: Error | DOMException): boolean {
	return cause.name === "InvalidStateError" || cause.name === "AbortError"
}

function attachSafeViewTransition(router: SafeViewTransitionRouter): void {
	const baseStartViewTransition = router.startViewTransition.bind(router)
	router.startViewTransition = (fn: () => Promise<void>): Promise<void> => {
		const shouldViewTransition =
			router.shouldViewTransition ?? router.options.defaultViewTransition
		const resolvedLocation = router.state.resolvedLocation
		const isSameCommittedLocation =
			resolvedLocation !== undefined &&
			isSameRouterHref(resolvedLocation.href, router.latestLocation.href) &&
			isSameRouterHref(
				resolvedLocation.publicHref,
				router.latestLocation.publicHref
			)
		const doc = globalThis.document
		if (
			router.isServer === true ||
			!shouldViewTransition ||
			isSameCommittedLocation ||
			doc === undefined ||
			doc.visibilityState !== "visible" ||
			doc.hidden ||
			doc.startViewTransition === undefined
		) {
			router.shouldViewTransition = undefined
			return fn()
		}

		const ignoreAbortError = (cause: unknown) => {
			if (
				(cause instanceof Error ||
					(globalThis.DOMException !== undefined &&
						cause instanceof globalThis.DOMException)) &&
				isIgnorableViewTransitionAbort(cause)
			) {
				return undefined
			}
			throw cause
		}

		const originalDocStart = doc.startViewTransition
		doc.startViewTransition = ((arg: unknown) => {
			const transition = (
				originalDocStart as (
					this: Document,
					input: unknown
				) => DocumentViewTransitionHandle
			).call(doc, arg)
			void transition.ready?.catch(ignoreAbortError)
			void transition.finished?.catch(ignoreAbortError)
			return transition
		}) as typeof doc.startViewTransition

		try {
			return baseStartViewTransition(fn).catch(ignoreAbortError)
		} catch (cause) {
			ignoreAbortError(cause)
			return fn()
		} finally {
			doc.startViewTransition = originalDocStart
		}
	}
}

export const createAhademyBrowserRouter = (
	locale?: AhademyLocale,
	options?: AhademyRouterOptions
) => {
	let activeRouterLocale: AhademyLocale | undefined = locale
	const router = createRouter({
		routeTree: ahademyRouteTree,
		context: resolveRouterContext(
			locale ?? DEFAULT_LOCALE,
			options,
			() => activeRouterLocale ?? DEFAULT_LOCALE,
			(nextLocale) => {
				activeRouterLocale = nextLocale
			}
		),
		defaultViewTransition: true,
		rewrite: {
			input: ({ url }) => deLocalizeUrl(url),
			output: ({ url }) =>
				localizeUrl(
					url,
					activeRouterLocale !== undefined
						? { locale: activeRouterLocale }
						: undefined
				)
		}
	})
	attachSafeViewTransition(router)
	return router
}

export const createAhademyMemoryRouter = (
	initialPath = "/",
	locale: AhademyLocale = extractLocaleFromPathname(initialPath) ??
		DEFAULT_LOCALE,
	options?: AhademyRouterOptions
) => {
	let activeRouterLocale: AhademyLocale = locale
	const router = createRouter({
		routeTree: ahademyRouteTree,
		context: resolveRouterContext(
			locale,
			options,
			() => activeRouterLocale,
			(nextLocale) => {
				activeRouterLocale = nextLocale
			}
		),
		isServer: false,
		origin: "http://localhost",
		defaultViewTransition: true,
		history: createMemoryHistory({
			initialEntries: [initialPath]
		}),
		rewrite: {
			input: ({ url }) => deLocalizeUrl(url),
			output: ({ url }) => localizeUrl(url, { locale: activeRouterLocale })
		}
	})
	attachSafeViewTransition(router)
	return router
}

export type AhademyRouter = ReturnType<typeof createAhademyBrowserRouter>

declare module "@tanstack/react-router" {
	interface Register {
		router: AhademyRouter
	}
}
