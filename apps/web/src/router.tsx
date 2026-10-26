import {
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
	Outlet,
	useNavigate
} from "@tanstack/react-router"
import { AhademyAppShell, type AhademyNavTab } from "./AhademyAppShell"

const TAB_TO_PATH: Record<AhademyNavTab, "/" | "/exam" | "/progress" | "/community" | "/admin"> = {
	learn: "/",
	exam: "/exam",
	progress: "/progress",
	community: "/community",
	admin: "/admin"
}

function RoutedAhademyShell({ initialTab }: { readonly initialTab: AhademyNavTab }) {
	const navigate = useNavigate()
	return (
		<AhademyAppShell
			initialTab={initialTab}
			onNavigateTab={(tab) => {
				void navigate({ to: TAB_TO_PATH[tab] })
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
	component: () => <RoutedAhademyShell initialTab="learn" />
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

const adminRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/admin",
	component: () => <RoutedAhademyShell initialTab="admin" />
})

export const ahademyRouteTree = rootRoute.addChildren([
	learnRoute,
	examRoute,
	progressRoute,
	communityRoute,
	adminRoute
])

export const createAhademyMemoryRouter = (initialPath = "/") =>
	createRouter({
		routeTree: ahademyRouteTree,
		history: createMemoryHistory({
			initialEntries: [initialPath]
		})
	})
