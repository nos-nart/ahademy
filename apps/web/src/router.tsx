import {
	createMemoryHistory,
	createRootRoute,
	createRoute,
	createRouter,
	Outlet
} from "@tanstack/react-router"
import { AhademyAppShell } from "./AhademyAppShell"

const rootRoute = createRootRoute({
	component: () => <Outlet />
})

const learnRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/",
	component: () => <AhademyAppShell initialTab="learn" />
})

const examRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/exam",
	component: () => <AhademyAppShell initialTab="exam" />
})

const progressRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/progress",
	component: () => <AhademyAppShell initialTab="progress" />
})

const communityRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/community",
	component: () => <AhademyAppShell initialTab="community" />
})

const adminRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/admin",
	component: () => <AhademyAppShell initialTab="admin" />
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
