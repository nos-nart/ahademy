export const DESKTOP_SCHEMES = {
	prod: "ahademy",
	dev: "ahademy-dev"
} as const

export const DESKTOP_APP_ORIGIN = `${DESKTOP_SCHEMES.prod}://app`
export const DESKTOP_DEV_ORIGIN = `${DESKTOP_SCHEMES.dev}://app`
export const DESKTOP_ALLOWED_ORIGINS: ReadonlyArray<string> = [
	DESKTOP_APP_ORIGIN,
	DESKTOP_DEV_ORIGIN
]

export const isDesktopCustomSchemeProtocol = (protocol?: string): boolean =>
	protocol === `${DESKTOP_SCHEMES.prod}:` ||
	protocol === `${DESKTOP_SCHEMES.dev}:`

export const DESKTOP_IPC_CHANNELS = {
	daemonBootstrap: "ahademy:daemon:bootstrap",
	daemonToken: "ahademy:daemon:token",
	secretsGet: "ahademy:secrets:get",
	secretsSet: "ahademy:secrets:set",
	secretsDelete: "ahademy:secrets:delete",
	secretsClearAll: "ahademy:secrets:clearAll",
	shellOpenExternal: "ahademy:shell:openExternal",
	updatesStatus: "ahademy:updates:status",
	updatesCheck: "ahademy:updates:check",
	updatesInstall: "ahademy:updates:install",
	updatesChanged: "ahademy:updates:changed",
	deepLink: "ahademy:deep-link"
} as const
