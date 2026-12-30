import {
	type AdminGuardActor,
	evaluateAdminRouteGuard,
	SELECTABLE_STEM_SUBJECTS,
	StudyStudioTabSchema,
	type Subject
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
	useRouter,
	useRouterState
} from "@tanstack/react-router"
import { Schema } from "effect"
import { Atom } from "effect/reactivity"
import { type ReactElement, useCallback, useLayoutEffect, useMemo, useRef } from "react"
import type { AdminWorkspaceSection, AhademyNavTab } from "./AhademyAppShellCore"
import { type AdminRouteTarget, areAdminRouteTargetsEqual } from "./domains/admin/admin-route-state"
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
import { AhademyAtomRegistryProvider } from "./shared/atom-registry"

export { sanitizeInternalRedirectPath }

export interface AhademyRouterContext {
	readonly auth?: AdminGuardActor | undefined
	readonly resolveAuth?: (() => Promise<AdminGuardActor | undefined>) | undefined
	readonly locale: AhademyLocale
	readonly getActiveLocale?: (() => AhademyLocale) | undefined
	readonly onLocaleChange?: ((next: AhademyLocale) => void) | undefined
}

export interface AhademyRouterOptions {
	readonly auth?: AdminGuardActor | undefined
	readonly adminGuardActor?: AdminGuardActor | undefined
	readonly resolveAuth?: (() => Promise<AdminGuardActor | undefined>) | undefined
}

export interface LearnRouteSearch {
	readonly adminDenied?: "unauthenticated" | "forbidden_role" | "banned" | undefined
	readonly redirect?: InternalRedirectPath | undefined
}

export interface LoginRouteSearch {
	readonly redirect?: InternalRedirectPath | undefined
	readonly error?: string | undefined
}

export interface AdminLessonNewRouteSearch {
	readonly subject?: Subject | undefined
}

export interface AdminExamsRouteSearch {
	readonly view?: "library" | "editor" | undefined
}

function parseOptionalSubject(raw: unknown): Subject | undefined {
	if (typeof raw !== "string") {
		return undefined
	}
	return SELECTABLE_STEM_SUBJECTS.find((candidate) => candidate === raw)
}

export function validateAdminLessonNewRouteSearch(
	search: Record<string, unknown>
): AdminLessonNewRouteSearch {
	const subject = parseOptionalSubject(search["subject"])
	return subject !== undefined ? { subject } : {}
}

export function validateAdminExamsRouteSearch(
	search: Record<string, unknown>
): AdminExamsRouteSearch {
	const rawView = search["view"]
	return rawView === "library" || rawView === "editor" ? { view: rawView } : {}
}

export function validateLoginRouteSearch(search: Record<string, unknown>): LoginRouteSearch {
	const rawRedirect = search["redirect"]
	const redirectTarget =
		rawRedirect !== undefined &&
		!(typeof rawRedirect === "string" && rawRedirect.trim().length === 0)
			? sanitizeInternalRedirectPath(rawRedirect)
			: undefined
	const rawError = search["error"]
	const errorCode =
		typeof rawError === "string" && rawError.trim().length > 0 ? rawError.trim() : undefined
	return {
		...(redirectTarget !== undefined ? { redirect: redirectTarget } : {}),
		...(errorCode !== undefined ? { error: errorCode } : {})
	}
}

export function validateLearnRouteSearch(search: Record<string, unknown>): LearnRouteSearch {
	const rawDenied = search["adminDenied"]
	const adminDenied =
		rawDenied === "unauthenticated" || rawDenied === "forbidden_role" || rawDenied === "banned"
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
	const effectiveLocale = urlLocale ?? context.getActiveLocale?.() ?? context.locale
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

export function normalizeStudioToolRouteParam(rawTool: string | undefined): StudyStudioTab {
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

function isAdminPathname(pathname: string): boolean {
	return pathname === "/admin" || pathname.startsWith("/admin/")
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
		queryIndex === -1 ? hashIndex : hashIndex === -1 ? queryIndex : Math.min(queryIndex, hashIndex)
	if (splitIndex === -1) {
		return trimTrailingSlashes(href)
	}
	const pathname = trimTrailingSlashes(href.slice(0, splitIndex))
	return `${pathname}${href.slice(splitIndex)}`
}

function isSameRouterHref(currentHref: string, nextHref: string): boolean {
	return normalizeComparableHref(currentHref) === normalizeComparableHref(nextHref)
}

function navigateIfLocationChanged<const TTo extends string>(
	router: AhademyRouter,
	target: ToOptions<AhademyRouter, string, TTo>,
	viewTransition: boolean
): void {
	const nextLocation = router.buildLocation<AhademyRouter, TTo, string, string, ".">(
		Object.assign({}, target, { _includeValidateSearch: true })
	)
	if (isSameRouterHref(router.latestLocation.href, nextLocation.href)) {
		return
	}
	void router.navigate<AhademyRouter, TTo, string, string, ".">(
		Object.assign({}, target, { viewTransition })
	)
}

function navigateInternalPathIfChanged(router: AhademyRouter, targetPath: string): void {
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

function normalizeGuardActorForSelector(actor: AdminGuardActor | undefined):
	| {
			readonly role: AdminGuardActor["role"]
			readonly banned?: boolean | undefined
			readonly banExpires?: string | null | undefined
			readonly banReason?: string | undefined
	  }
	| undefined {
	if (actor === undefined) {
		return undefined
	}
	const normalizedBanExpires =
		actor.banExpires instanceof Date ? actor.banExpires.toISOString() : actor.banExpires
	return {
		role: actor.role,
		...(actor.banned !== undefined ? { banned: actor.banned } : {}),
		...(normalizedBanExpires !== undefined ? { banExpires: normalizedBanExpires } : {}),
		...(actor.banReason !== undefined ? { banReason: actor.banReason } : {})
	}
}

function selectActiveTab(state: AhademyRouter["state"]): AhademyNavTab {
	for (let i = state.matches.length - 1; i >= 0; i -= 1) {
		const routeId = state.matches[i]?.routeId
		if (routeId === adminRoute.id) {
			return "admin"
		}
		if (routeId === studioRoute.id) {
			return "studio"
		}
		if (routeId === learnRoute.id || routeId === learnConceptRoute.id) {
			return "learn"
		}
		if (routeId === applicationsRoute.id || routeId === applicationArticleRoute.id) {
			return "applications"
		}
		if (routeId === examRoute.id || routeId === examContributeRoute.id) {
			return "exam"
		}
		if (routeId === progressRoute.id) {
			return "progress"
		}
		if (routeId === communityRoute.id) {
			return "community"
		}
		if (routeId === scheduleRoute.id) {
			return "schedule"
		}
		if (routeId === tutorRoute.id) {
			return "tutor"
		}
		if (routeId === settingsRoute.id) {
			return "settings"
		}
		if (routeId === loginRoute.id) {
			return "login"
		}
		if (routeId === onboardingRoute.id) {
			return "onboarding"
		}
	}
	return "learn"
}

function selectAdminRouteTarget(state: AhademyRouter["state"]): AdminRouteTarget {
	for (let i = state.matches.length - 1; i >= 0; i -= 1) {
		const match = state.matches[i]
		if (match === undefined) {
			continue
		}
		if (match.routeId === adminLessonNewRoute.id) {
			const subject = match.search.subject
			return subject !== undefined
				? { section: "lessons", mode: "create", defaultSubject: subject }
				: { section: "lessons", mode: "create" }
		}
		if (match.routeId === adminLessonEditRoute.id) {
			return {
				section: "lessons",
				mode: "edit",
				conceptId: match.params.conceptId
			}
		}
		if (match.routeId === adminLessonsIndexRoute.id || match.routeId === adminLessonsRoute.id) {
			return { section: "lessons", mode: "catalog" }
		}
		if (match.routeId === adminStorageRoute.id) {
			return { section: "exams", view: "library" }
		}
		if (match.routeId === adminExamsRoute.id) {
			return {
				section: "exams",
				view: match.search.view === "editor" ? "editor" : "library"
			}
		}
		if (match.routeId === adminModerationRoute.id) {
			return { section: "moderation" }
		}
		if (match.routeId === adminIndexRoute.id) {
			return { section: "lessons", mode: "catalog" }
		}
	}
	return { section: "lessons", mode: "catalog" }
}

function subscribeRouterStore(
	router: AhademyRouter,
	onChange: () => void
): () => void {
	const rawStore: unknown = router.stores.__store
	if (
		typeof rawStore === "object" &&
		rawStore !== null &&
		"subscribe" in rawStore &&
		typeof rawStore.subscribe === "function"
	) {
		const subscription: unknown = rawStore.subscribe(onChange)
		return () => {
			if (typeof subscription === "function") {
				subscription()
			} else if (
				typeof subscription === "object" &&
				subscription !== null &&
				"unsubscribe" in subscription &&
				typeof subscription.unsubscribe === "function"
			) {
				subscription.unsubscribe()
			}
		}
	}
	const unsubLoad = router.subscribe("onLoad", onChange)
	const unsubResolved = router.subscribe("onResolved", onChange)
	return () => {
		unsubLoad()
		unsubResolved()
	}
}

function createRouterAdminRouteAtom(
	router: AhademyRouter
): Atom.Atom<AdminRouteTarget> {
	return Atom.make<AdminRouteTarget>((get) => {
		let current = selectAdminRouteTarget(router.state)
		const unsubscribe = subscribeRouterStore(router, () => {
			const next = selectAdminRouteTarget(router.state)
			if (!areAdminRouteTargetsEqual(current, next)) {
				current = next
				get.setSelf(next)
			}
		})
		get.addFinalizer(unsubscribe)
		return current
	})
}

function RootRouteComponent(): ReactElement {
	const router = useRouter()
	const contextLocale = rootRoute.useRouteContext({
		select: (context) => context.locale
	})
	const onLocaleChange = rootRoute.useRouteContext({
		select: (context) => context.onLocaleChange
	})
	const initialPublicHrefRef = useRef<string>(router.state.location.publicHref)
	const localeManuallyChangedRef = useRef<boolean>(false)

	const resolvedUrlLocale = useLocation({
		select: (location): AhademyLocale => {
			const explicitUrlLocale = extractLocaleFromPathname(location.publicHref)
			if (explicitUrlLocale !== undefined) {
				return explicitUrlLocale
			}
			const urlChangedFromInitial = location.publicHref !== initialPublicHrefRef.current
			return localeManuallyChangedRef.current || urlChangedFromInitial
				? DEFAULT_LOCALE
				: contextLocale
		}
	})

	const prevResolvedLocaleRef = useRef<AhademyLocale>(resolvedUrlLocale)
	useLayoutEffect(() => {
		if (prevResolvedLocaleRef.current !== resolvedUrlLocale) {
			prevResolvedLocaleRef.current = resolvedUrlLocale
			onLocaleChange?.(resolvedUrlLocale)
		}
	}, [onLocaleChange, resolvedUrlLocale])

	const handleLocaleChange = useCallback(
		(nextLocale: AhademyLocale) => {
			localeManuallyChangedRef.current = true
			prevResolvedLocaleRef.current = nextLocale
			onLocaleChange?.(nextLocale)
			const localized = localizeUrl(new URL(router.latestLocation.href, "http://localhost"), {
				locale: nextLocale
			})
			const nextPublicHref = `${localized.pathname}${localized.search}${localized.hash}`
			if (nextPublicHref !== router.latestLocation.publicHref) {
				router.history.replace(nextPublicHref)
			}
		},
		[onLocaleChange, router]
	)

	return (
		<AhademyAtomRegistryProvider>
			<AhademyI18nProvider initialLocale={resolvedUrlLocale} onLocaleChange={handleLocaleChange}>
				<RoutedAhademyShell />
				<Outlet />
			</AhademyI18nProvider>
		</AhademyAtomRegistryProvider>
	)
}

const rootRoute = createRootRouteWithContext<AhademyRouterContext>()({
	component: RootRouteComponent
})

function RoutedAhademyShell(): ReactElement {
	const router = useRouter()
	const activeTab = useRouterState({
		select: selectActiveTab
	})
	const isExamContributeRoute =
		useMatch({
			from: examContributeRoute.id,
			shouldThrow: false,
			select: () => true
		}) === true
	const learnConceptId = useMatch({
		from: learnConceptRoute.id,
		shouldThrow: false,
		select: (match) => match.params.conceptId
	})
	const applicationArticleId = useMatch({
		from: applicationArticleRoute.id,
		shouldThrow: false,
		select: (match) => match.params.articleId
	})
	const selectedConceptId = learnConceptId ?? applicationArticleId
	const rawStudioTool = useMatch({
		from: studioToolRoute.id,
		shouldThrow: false,
		select: (match) => match.params.tool
	})
	const activeStudioTool = normalizeStudioToolRouteParam(rawStudioTool)
	const adminDeniedReason = useMatch({
		from: learnRoute.id,
		shouldThrow: false,
		select: (match) => match.search.adminDenied
	})
	const loginRedirect = useMatch({
		from: loginRoute.id,
		shouldThrow: false,
		select: (match) => match.search.redirect
	})
	const onboardingRedirect = useMatch({
		from: onboardingRoute.id,
		shouldThrow: false,
		select: (match) => match.search.redirect
	})
	const loginRedirectTarget = loginRedirect ?? onboardingRedirect

	const auth = rootRoute.useRouteContext({
		select: (context) => context.auth
	})
	const adminResolvedAuth = useMatch({
		from: adminRoute.id,
		shouldThrow: false,
		select: (match) => normalizeGuardActorForSelector(match.context.resolvedAuth),
		structuralSharing: true
	})
	const onboardingResolvedAuth = useMatch({
		from: onboardingRoute.id,
		shouldThrow: false,
		select: (match) => normalizeGuardActorForSelector(match.context.resolvedOnboardingAuth),
		structuralSharing: true
	})
	const effectiveAdminGuardActor: AdminGuardActor | undefined =
		adminResolvedAuth ?? onboardingResolvedAuth ?? auth
	const verifiedOnboardingAuth = onboardingResolvedAuth !== undefined

	const adminRouteAtom = useMemo(
		() => createRouterAdminRouteAtom(router),
		[router]
	)

	const handleDismissAdminDenied = useCallback(() => {
		void router.navigate({ to: "/", search: {}, replace: true })
	}, [router])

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
			if (section === "storage" || section === "exams") {
				navigateIfLocationChanged(router, { to: "/admin/exams", search: {} }, false)
				return
			}
			navigateIfLocationChanged(router, { to: ADMIN_SECTION_TO_PATH[section] }, false)
		},
		[router]
	)
	const handleNavigateAdminLessonNew = useCallback(
		(defaultSubject?: Subject) => {
			navigateIfLocationChanged(
				router,
				{
					to: "/admin/lessons/new",
					search: defaultSubject !== undefined ? { subject: defaultSubject } : {}
				},
				false
			)
		},
		[router]
	)
	const handleNavigateAdminLessonEdit = useCallback(
		(conceptId: string) => {
			navigateIfLocationChanged(
				router,
				{
					to: "/admin/lessons/$conceptId/edit",
					params: { conceptId }
				},
				false
			)
		},
		[router]
	)
	const handleNavigateAdminLessonsCatalog = useCallback(() => {
		navigateIfLocationChanged(router, { to: "/admin/lessons" }, false)
	}, [router])
	const handleNavigateAdminExamsView = useCallback(
		(view: "library" | "editor") => {
			navigateIfLocationChanged(
				router,
				{
					to: "/admin/exams",
					search: view === "editor" ? { view: "editor" } : {}
				},
				false
			)
		},
		[router]
	)

	return (
		<LazyAhademyAppShell
				initialTab={activeTab}
				examView={isExamContributeRoute ? "contribute" : "simulator"}
				adminRouteAtom={adminRouteAtom}
				initialStudioTool={activeStudioTool}
				initialSelectedConceptId={selectedConceptId}
				loginRedirectTarget={loginRedirectTarget}
				adminDeniedReason={adminDeniedReason}
				onDismissAdminDenied={
					adminDeniedReason !== undefined ? handleDismissAdminDenied : undefined
				}
				adminGuardActor={effectiveAdminGuardActor}
				verifiedOnboardingAuth={verifiedOnboardingAuth}
				onNavigateTab={handleNavigateTab}
				onNavigateInternalPath={handleNavigateInternalPath}
				onNavigateStudioTool={handleNavigateStudioTool}
				onNavigateConcept={handleNavigateConcept}
				onNavigateArticle={handleNavigateArticle}
				onNavigateAdminSection={handleNavigateAdminSection}
				onNavigateAdminLessonNew={handleNavigateAdminLessonNew}
				onNavigateAdminLessonEdit={handleNavigateAdminLessonEdit}
				onNavigateAdminLessonsCatalog={handleNavigateAdminLessonsCatalog}
				onNavigateAdminExamsView={handleNavigateAdminExamsView}
			/>
	)
}

const learnRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/",
	validateSearch: validateLearnRouteSearch,
	component: () => null
})

const learnConceptRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/learn/$conceptId",
	component: () => null
})

const applicationsRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/applications",
	component: () => null
})

const applicationArticleRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/applications/$articleId",
	component: () => null
})

const examRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/exam",
	component: () => null
})

const examContributeRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/exam/contribute",
	component: () => null
})

const progressRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/progress",
	component: () => null
})

const communityRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/community",
	component: () => null
})

const studioRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/studio",
	component: () => <Outlet />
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
	component: () => null
})

const tutorRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/tutor",
	component: () => null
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
	component: () => null
})

const adminLessonsRoute = createRoute({
	getParentRoute: () => adminRoute,
	path: "/lessons",
	component: () => <Outlet />
})

const adminLessonsIndexRoute = createRoute({
	getParentRoute: () => adminLessonsRoute,
	path: "/",
	component: () => null
})

const adminLessonNewRoute = createRoute({
	getParentRoute: () => adminLessonsRoute,
	path: "/new",
	validateSearch: validateAdminLessonNewRouteSearch,
	component: () => null
})

const adminLessonEditRoute = createRoute({
	getParentRoute: () => adminLessonsRoute,
	path: "/$conceptId/edit",
	component: () => null
})

const adminExamsRoute = createRoute({
	getParentRoute: () => adminRoute,
	path: "/exams",
	validateSearch: validateAdminExamsRouteSearch,
	component: () => null
})

const adminStorageRoute = createRoute({
	getParentRoute: () => adminRoute,
	path: "/storage",
	component: () => null
})

const adminModerationRoute = createRoute({
	getParentRoute: () => adminRoute,
	path: "/moderation",
	component: () => null
})

const settingsRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/settings",
	component: () => null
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
	component: () => null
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
	component: () => null
})

export const ahademyRouteTree = rootRoute.addChildren([
	learnRoute,
	learnConceptRoute,
	applicationsRoute,
	applicationArticleRoute,
	examRoute,
	examContributeRoute,
	progressRoute,
	communityRoute,
	studioRoute.addChildren([studioIndexRoute, studioToolRoute]),
	scheduleRoute,
	tutorRoute,
	adminRoute.addChildren([
		adminIndexRoute,
		adminLessonsRoute.addChildren([
			adminLessonsIndexRoute,
			adminLessonNewRoute,
			adminLessonEditRoute
		]),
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
	readonly pathname: string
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
		const shouldViewTransition = router.shouldViewTransition ?? router.options.defaultViewTransition
		const resolvedLocation = router.state.resolvedLocation
		const isSameCommittedLocation =
			resolvedLocation !== undefined &&
			isSameRouterHref(resolvedLocation.href, router.latestLocation.href) &&
			isSameRouterHref(resolvedLocation.publicHref, router.latestLocation.publicHref)
		const isIntraAdminDefaultTransition =
			router.shouldViewTransition === undefined &&
			resolvedLocation !== undefined &&
			isAdminPathname(resolvedLocation.pathname) &&
			isAdminPathname(router.latestLocation.pathname)
		const doc = globalThis.document
		if (
			router.isServer === true ||
			!shouldViewTransition ||
			isSameCommittedLocation ||
			isIntraAdminDefaultTransition ||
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
					(globalThis.DOMException !== undefined && cause instanceof globalThis.DOMException)) &&
				isIgnorableViewTransitionAbort(cause)
			) {
				return undefined
			}
			throw cause
		}

		const originalDocStart = doc.startViewTransition
		doc.startViewTransition = ((arg: unknown) => {
			const transition = (
				originalDocStart as (this: Document, input: unknown) => DocumentViewTransitionHandle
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
					activeRouterLocale !== undefined ? { locale: activeRouterLocale } : undefined
				)
		}
	})
	attachSafeViewTransition(router)
	return router
}

export const createAhademyMemoryRouter = (
	initialPath = "/",
	locale: AhademyLocale = extractLocaleFromPathname(initialPath) ?? DEFAULT_LOCALE,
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
