import type { DesktopBridge } from "@ahademy/domain/desktop"

export const getDesktopBridge = (): DesktopBridge | undefined =>
	typeof window !== "undefined" ? window.ahademyDesktop : undefined

export const isDesktopRuntime = (): boolean => getDesktopBridge() !== undefined
