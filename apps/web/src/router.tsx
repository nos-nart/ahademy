import {
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
	Outlet,
	useLocation,
	useNavigate
} from "@tanstack/react-router"
import { AhademyAppShell, type AhademyNavTab } from "./AhademyAppShell"
import {
	type AhademyLocale,
	DEFAULT_LOCALE,
	extractLocaleFromPathname
} from "./i18n"
import { deLocalizeUrl, localizeUrl } from "./paraglide/runtime"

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

function RoutedAhademyShell({
	initialTab,
	defaultLocale
}: {
	readonly initialTab: AhademyNavTab
	readonly defaultLocale: AhademyLocale
}) {
	const navigate = useNavigate()
	const location = useLocation()
	const urlLocale =
		extractLocaleFromPathname(location.publicHref) ?? defaultLocale

	return (
		<AhademyAppShell
			initialTab={initialTab}
			initialLocale={urlLocale}
			onNavigateTab={(tab) => {
				void navigate({ to: TAB_TO_PATH[tab], viewTransition: true })
			}}
		/>
	)
}

const rootRoute = createRootRoute({
	component: () => <Outlet />
})

const learnRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/",
	component: () => (
		<RoutedAhademyShell initialTab="learn" defaultLocale={DEFAULT_LOCALE} />
	)
})

const applicationsRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/applications",
	component: () => (
		<RoutedAhademyShell
			initialTab="applications"
			defaultLocale={DEFAULT_LOCALE}
		/>
	)
})

const examRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/exam",
	component: () => (
		<RoutedAhademyShell initialTab="exam" defaultLocale={DEFAULT_LOCALE} />
	)
})

const progressRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/progress",
	component: () => (
		<RoutedAhademyShell initialTab="progress" defaultLocale={DEFAULT_LOCALE} />
	)
})

const communityRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/community",
	component: () => (
		<RoutedAhademyShell initialTab="community" defaultLocale={DEFAULT_LOCALE} />
	)
})

const adminRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/admin",
	component: () => (
		<RoutedAhademyShell initialTab="admin" defaultLocale={DEFAULT_LOCALE} />
	)
})

const settingsRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/settings",
	component: () => (
		<RoutedAhademyShell initialTab="settings" defaultLocale={DEFAULT_LOCALE} />
	)
})

export const ahademyRouteTree = rootRoute.addChildren([
	learnRoute,
	applicationsRoute,
	examRoute,
	progressRoute,
	communityRoute,
	adminRoute,
	settingsRoute
])

export const createAhademyBrowserRouter = (locale?: AhademyLocale) =>
	createRouter({
		routeTree: ahademyRouteTree,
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
		DEFAULT_LOCALE
) =>
	createRouter({
		routeTree: ahademyRouteTree,
		defaultViewTransition: true,
		history: createMemoryHistory({
			initialEntries: [initialPath]
		}),
		rewrite: {
			input: ({ url }) => deLocalizeUrl(url),
			output: ({ url }) => localizeUrl(url, { locale })
		}
	})
