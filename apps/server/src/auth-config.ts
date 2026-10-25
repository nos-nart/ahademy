import { emailHarmony } from "better-auth-harmony"

export const createAhademyAuthPlugins = () => [
	emailHarmony({
		allowNormalizedSignin: true
	})
]
