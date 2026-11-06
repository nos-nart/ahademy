import type { AdminGuardActor } from "@ahademy/domain"
import {
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
	Outlet,
	useLocation,
	useNavigate
} from "@tanstack/react-router"
import {
	type AdminWorkspaceSection,
	AhademyAppShell,
	type AhademyNavTab
} from "./AhademyAppShell"
import {
	type AhademyLocale,
	DEFAULT_LOCALE,
	extractLocaleFromPathname
} from "./i18n"
import { deLocalizeUrl, localizeUrl } from "./paraglide/runtime"

export interface AhademyRouterOptions {
	readonly adminGuardActor?: AdminGuardActor | undefined
}

const TAB_TO_PATH: Record<
	AhademyNavTab,
	| "/"
	| "/applications"
	| "/exam"
	| "/progress"
	| "/community"
	| "/admin"
	| "/settings"
> = {
	learn: "/",
	applications: "/applications",
	exam: "/exam",
	progress: "/progress",
	community: "/community",
	admin: "/admin",
	settings: "/settings"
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

function RoutedAhademyShell({
	initialTab,
	initialAdminSection = "exams",
	defaultLocale,
	adminGuardActor
}: {
	readonly initialTab: AhademyNavTab
	readonly initialAdminSection?: AdminWorkspaceSection | undefined
	readonly defaultLocale: AhademyLocale
	readonly adminGuardActor?: AdminGuardActor | undefined
}) {
	const navigate = useNavigate()
	const location = useLocation()
	const urlLocale =
		extractLocaleFromPathname(location.publicHref) ?? defaultLocale

	return (
		<AhademyAppShell
			initialTab={initialTab}
			initialAdminSection={initialAdminSection}
			initialLocale={urlLocale}
			adminGuardActor={adminGuardActor}
			onNavigateTab={(tab) => {
				void navigate({ to: TAB_TO_PATH[tab], viewTransition: true })
			}}
			onNavigateAdminSection={(section) => {
				void navigate({
					to: ADMIN_SECTION_TO_PATH[section],
					viewTransition: true
				})
			}}
		/>
	)
}

export function createAhademyRouteTree(options?: AhademyRouterOptions) {
	const adminGuardActor = options?.adminGuardActor

	const rootRoute = createRootRoute({
		component: () => <Outlet />
	})

	const learnRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: "/",
		component: () => (
			<RoutedAhademyShell
				initialTab="learn"
				defaultLocale={DEFAULT_LOCALE}
				adminGuardActor={adminGuardActor}
			/>
		)
	})

	const applicationsRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: "/applications",
		component: () => (
			<RoutedAhademyShell
				initialTab="applications"
				defaultLocale={DEFAULT_LOCALE}
				adminGuardActor={adminGuardActor}
			/>
		)
	})

	const examRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: "/exam",
		component: () => (
			<RoutedAhademyShell
				initialTab="exam"
				defaultLocale={DEFAULT_LOCALE}
				adminGuardActor={adminGuardActor}
			/>
		)
	})

	const progressRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: "/progress",
		component: () => (
			<RoutedAhademyShell
				initialTab="progress"
				defaultLocale={DEFAULT_LOCALE}
				adminGuardActor={adminGuardActor}
			/>
		)
	})

	const communityRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: "/community",
		component: () => (
			<RoutedAhademyShell
				initialTab="community"
				defaultLocale={DEFAULT_LOCALE}
				adminGuardActor={adminGuardActor}
			/>
		)
	})

	const adminRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: "/admin",
		component: () => <Outlet />
	})

	const adminIndexRoute = createRoute({
		getParentRoute: () => adminRoute,
		path: "/",
		component: () => (
			<RoutedAhademyShell
				initialTab="admin"
				initialAdminSection="exams"
				defaultLocale={DEFAULT_LOCALE}
				adminGuardActor={adminGuardActor}
			/>
		)
	})

	const adminLessonsRoute = createRoute({
		getParentRoute: () => adminRoute,
		path: "/lessons",
		component: () => (
			<RoutedAhademyShell
				initialTab="admin"
				initialAdminSection="lessons"
				defaultLocale={DEFAULT_LOCALE}
				adminGuardActor={adminGuardActor}
			/>
		)
	})

	const adminExamsRoute = createRoute({
		getParentRoute: () => adminRoute,
		path: "/exams",
		component: () => (
			<RoutedAhademyShell
				initialTab="admin"
				initialAdminSection="exams"
				defaultLocale={DEFAULT_LOCALE}
				adminGuardActor={adminGuardActor}
			/>
		)
	})

	const adminStorageRoute = createRoute({
		getParentRoute: () => adminRoute,
		path: "/storage",
		component: () => (
			<RoutedAhademyShell
				initialTab="admin"
				initialAdminSection="storage"
				defaultLocale={DEFAULT_LOCALE}
				adminGuardActor={adminGuardActor}
			/>
		)
	})

	const adminModerationRoute = createRoute({
		getParentRoute: () => adminRoute,
		path: "/moderation",
		component: () => (
			<RoutedAhademyShell
				initialTab="admin"
				initialAdminSection="moderation"
				defaultLocale={DEFAULT_LOCALE}
				adminGuardActor={adminGuardActor}
			/>
		)
	})

	const settingsRoute = createRoute({
		getParentRoute: () => rootRoute,
		path: "/settings",
		component: () => (
			<RoutedAhademyShell
				initialTab="settings"
				defaultLocale={DEFAULT_LOCALE}
				adminGuardActor={adminGuardActor}
			/>
		)
	})

	return rootRoute.addChildren([
		learnRoute,
		applicationsRoute,
		examRoute,
		progressRoute,
		communityRoute,
		adminRoute.addChildren([
			adminIndexRoute,
			adminLessonsRoute,
			adminExamsRoute,
			adminStorageRoute,
			adminModerationRoute
		]),
		settingsRoute
	])
}

export const ahademyRouteTree = createAhademyRouteTree()

export const createAhademyBrowserRouter = (
	locale?: AhademyLocale,
	options?: AhademyRouterOptions
) =>
	createRouter({
		routeTree:
			options !== undefined ? createAhademyRouteTree(options) : ahademyRouteTree,
		defaultViewTransition: true,
		rewrite: {
			input: ({ url }) => deLocalizeUrl(url),
			output: ({ url }) =>
				localizeUrl(url, locale !== undefined ? { locale } : undefined)
		}
	})

export const createAhademyMemoryRouter = (
	initialPath = "/",
	locale: AhademyLocale = extractLocaleFromPathname(initialPath) ??
		DEFAULT_LOCALE,
	options?: AhademyRouterOptions
) =>
	createRouter({
		routeTree:
			options !== undefined ? createAhademyRouteTree(options) : ahademyRouteTree,
		defaultViewTransition: true,
		history: createMemoryHistory({
			initialEntries: [initialPath]
		}),
		rewrite: {
			input: ({ url }) => deLocalizeUrl(url),
			output: ({ url }) => localizeUrl(url, { locale })
		}
	})
