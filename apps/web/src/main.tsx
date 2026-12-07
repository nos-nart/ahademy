import { RouterProvider } from "@tanstack/react-router"
import { Effect, Option } from "effect"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { mapAuthSessionUserToGuardActor } from "./domains/identity/atoms"
import { createAhademyBrowserRouter } from "./router"
import { AuthApiClient } from "./shared/auth-client"
import { installVitePreloadErrorHandler } from "./shared/lazy-with-retry"

installVitePreloadErrorHandler()

const router = createAhademyBrowserRouter(undefined, {
	resolveAuth: async () => {
		const outerOpt = await Effect.runPromise(
			AuthApiClient.getSession().pipe(Effect.option)
		)
		const sessionOpt = Option.flatten(outerOpt)
		if (Option.isNone(sessionOpt)) {
			return undefined
		}
		return mapAuthSessionUserToGuardActor(sessionOpt.value.user)
	}
})
const rootElement = document.getElementById("root")

if (rootElement) {
	createRoot(rootElement).render(
		<StrictMode>
			<RouterProvider router={router} />
		</StrictMode>
	)
}
